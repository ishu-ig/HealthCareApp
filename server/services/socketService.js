const { Server } = require("socket.io");
const mongoose = require("mongoose");
const { verifyToken } = require("../middleware/authorization");
const DoctorAppointment = require("../models/doctorModel/DoctorAppointment");
const Doctor = require("../models/doctorModel/Doctor");
const User = require("../models/User");

let ioInstance = null;

// Presence & Call state maps (in-memory for single-node; use Redis adapter for multi-node)
const onlineDoctors = new Map(); // doctorId -> Set<socketId>
const onlinePatients = new Map(); // userId -> Set<socketId>
const busyDoctors = new Map(); // doctorId -> appointmentId
const activeCalls = new Map(); // appointmentId -> { status, callerId, doctorId, patientId, startedAt, timeoutTimer }
const consultationRooms = new Map(); // appointmentId -> Map<socketId, { id, role, name, pic, joinedAt }>
const callRateLimits = new Map(); // userId -> number[] timestamps

const CALL_TIMEOUT_MS = 45000;
const RATE_LIMIT_WINDOW_MS = 30000;
const RATE_LIMIT_MAX_CALLS = 5;

function roomName(appointmentId) {
    return `consultation_${appointmentId}`;
}

function isValidObjectId(id) {
    return typeof id === "string" && mongoose.Types.ObjectId.isValid(id);
}

function getDoctorStatus(doctorId) {
    if (!doctorId) return "offline";
    const id = String(doctorId);
    if (busyDoctors.has(id)) return "busy";
    const sockets = onlineDoctors.get(id);
    if (sockets && sockets.size > 0) return "available";
    return "offline";
}

function getPatientOnline(patientId) {
    if (!patientId) return false;
    const sockets = onlinePatients.get(String(patientId));
    return Boolean(sockets && sockets.size > 0);
}

function checkRateLimit(userId) {
    const now = Date.now();
    const key = String(userId);
    const prev = (callRateLimits.get(key) || []).filter(
        (ts) => now - ts < RATE_LIMIT_WINDOW_MS
    );
    if (prev.length >= RATE_LIMIT_MAX_CALLS) {
        callRateLimits.set(key, prev);
        return false;
    }
    prev.push(now);
    callRateLimits.set(key, prev);
    return true;
}

async function resolveVerifiedUser(tokenData) {
    if (!tokenData || !tokenData._id) return null;
    const id = String(tokenData._id);

    // Determine whether this token belongs to a User (Buyer/Admin) or a Doctor
    if (tokenData.role === "Buyer") {
        const user = await User.findById(id).select("name pic role active").lean();
        if (!user || user.active === false) return null;
        return { id, role: "patient", name: user.name, pic: user.pic || "", isAdmin: false };
    }

    if (tokenData.role === "Admin" || tokenData.role === "Super Admin") {
        const user = await User.findById(id).select("name pic role active").lean();
        if (!user || user.active === false) return null;
        return { id, role: "admin", name: user.name, pic: user.pic || "", isAdmin: true };
    }

    // Check Doctor collection
    const doctor = await Doctor.findById(id).select("name pic active").lean();
    if (doctor) {
        if (doctor.active === false) return null;
        return { id, role: "doctor", name: doctor.name, pic: doctor.pic || "", isAdmin: false };
    }

    // Fallback check User collection
    const user = await User.findById(id).select("name pic role active").lean();
    if (user && user.active !== false) {
        const isAdmin = user.role === "Admin" || user.role === "Super Admin";
        return {
            id,
            role: isAdmin ? "admin" : "patient",
            name: user.name,
            pic: user.pic || "",
            isAdmin,
        };
    }

    return null;
}

async function authorizeAppointment(appointmentId, socketUser) {
    if (!isValidObjectId(appointmentId)) {
        return { ok: false, code: "INVALID_APPOINTMENT", message: "Invalid appointment ID." };
    }

    const appointment = await DoctorAppointment.findById(appointmentId)
        .populate("user", "name pic")
        .populate("doctor", "name pic")
        .lean();

    if (!appointment) {
        return { ok: false, code: "APPOINTMENT_NOT_FOUND", message: "Appointment not found." };
    }

    const patientId = String(appointment.user?._id || appointment.user || "");
    const doctorId = String(appointment.doctor?._id || appointment.doctor || "");

    const isPatient = socketUser.id === patientId;
    const isDoctor = socketUser.id === doctorId;
    const isAuthorized = isPatient || isDoctor || socketUser.isAdmin;

    if (!isAuthorized) {
        return {
            ok: false,
            code: "UNAUTHORIZED_ROOM",
            message: "You are not authorized to access this consultation.",
        };
    }

    if (appointment.status === "Cancelled" || appointment.appointmentStatus === false) {
        return {
            ok: false,
            code: "APPOINTMENT_CANCELLED",
            message: "This appointment has been cancelled.",
        };
    }

    return {
        ok: true,
        appointment,
        patientId,
        doctorId,
        participantRole: isDoctor ? "doctor" : isPatient ? "patient" : "admin",
    };
}

function clearActiveCall(appointmentId) {
    const call = activeCalls.get(appointmentId);
    if (call) {
        if (call.timeoutTimer) clearTimeout(call.timeoutTimer);
        if (call.doctorId && busyDoctors.get(call.doctorId) === appointmentId) {
            busyDoctors.delete(call.doctorId);
            if (ioInstance) {
                ioInstance.emit("doctor-status-changed", {
                    doctorId: call.doctorId,
                    status: getDoctorStatus(call.doctorId),
                });
            }
        }
        activeCalls.delete(appointmentId);
    }
}

function initSocketServer(httpServer, corsOptions) {
    if (ioInstance) return ioInstance;

    const io = new Server(httpServer, {
        cors: {
            origin: corsOptions.origin,
            credentials: true,
            methods: ["GET", "POST"],
        },
        pingTimeout: 20000,
        pingInterval: 25000,
    });

    ioInstance = io;

    // ─── Socket Authentication Middleware ───────────────────────────────────
    io.use(async (socket, next) => {
        try {
            const rawToken =
                socket.handshake.auth?.token ||
                socket.handshake.headers?.authorization;

            if (!rawToken) {
                return next(new Error("Authentication required. Please log in."));
            }

            const verified = verifyToken(rawToken, ["user", "doctor", "admin"]);
            if (!verified.valid) {
                return next(
                    new Error(
                        verified.expired
                            ? "Session expired. Please log in again."
                            : "Invalid authentication token."
                    )
                );
            }

            const socketUser = await resolveVerifiedUser(verified.data);
            if (!socketUser) {
                return next(new Error("User account not found or inactive."));
            }

            socket.user = socketUser;
            next();
        } catch (err) {
            console.error("[Socket Auth Error]", err.message);
            next(new Error("Authentication failed."));
        }
    });

    // ─── Connection Handler ─────────────────────────────────────────────────
    io.on("connection", (socket) => {
        const { id: userId, role, name, pic } = socket.user;

        // Join personal notification channel
        socket.join(`user:${userId}`);
        if (role === "doctor") {
            socket.join(`doctor:${userId}`);
            if (!onlineDoctors.has(userId)) onlineDoctors.set(userId, new Set());
            onlineDoctors.get(userId).add(socket.id);
            io.emit("doctor-status-changed", {
                doctorId: userId,
                status: getDoctorStatus(userId),
            });
        } else if (role === "patient") {
            if (!onlinePatients.has(userId)) onlinePatients.set(userId, new Set());
            onlinePatients.get(userId).add(socket.id);
        }

        // Track rooms joined by this socket for clean disconnect handling
        socket.joinedConsultations = new Set();

        // ─── Presence Query ─────────────────────────────────────────────────
        socket.on("get-doctor-status", ({ doctorId } = {}, cb) => {
            if (typeof cb === "function") {
                cb({
                    doctorId,
                    status: getDoctorStatus(doctorId),
                });
            }
        });

        // ─── Join Consultation Room ─────────────────────────────────────────
        socket.on("join-consultation", async ({ appointmentId } = {}, cb) => {
            try {
                const authz = await authorizeAppointment(appointmentId, socket.user);
                if (!authz.ok) {
                    if (typeof cb === "function") cb(authz);
                    return socket.emit("consultation-error", authz);
                }

                const { appointment, patientId, doctorId, participantRole } = authz;
                const room = roomName(appointmentId);

                socket.join(room);
                socket.joinedConsultations.add(appointmentId);

                if (!consultationRooms.has(appointmentId)) {
                    consultationRooms.set(appointmentId, new Map());
                }
                const roomParticipants = consultationRooms.get(appointmentId);
                const wasReconnecting = Array.from(roomParticipants.values()).some(
                    (p) => p.id === userId
                );

                roomParticipants.set(socket.id, {
                    id: userId,
                    role: participantRole,
                    name,
                    pic,
                    joinedAt: Date.now(),
                });

                // Update appointment callStatus to Waiting if patient joins before call starts
                if (
                    participantRole === "patient" &&
                    (!appointment.callStatus || appointment.callStatus === "Scheduled")
                ) {
                    await DoctorAppointment.findByIdAndUpdate(appointmentId, {
                        callStatus: "Waiting",
                    });
                }

                const peers = Array.from(roomParticipants.values()).filter(
                    (p) => p.id !== userId
                );

                const eventName = wasReconnecting
                    ? "participant-reconnected"
                    : "participant-joined";

                socket.to(room).emit(eventName, {
                    appointmentId,
                    roomId: room,
                    participant: { id: userId, role: participantRole, name, pic },
                });

                // Notify doctor that patient is waiting in the waiting room
                if (participantRole === "patient") {
                    io.to(`doctor:${doctorId}`).emit("patient-waiting", {
                        appointmentId,
                        roomId: room,
                        patient: {
                            id: patientId,
                            name: appointment.user?.name || name,
                            pic: appointment.user?.pic || pic,
                        },
                        appointmentTime: appointment.appointmentTime,
                        date: appointment.date,
                    });
                }

                const response = {
                    ok: true,
                    roomId: room,
                    appointmentId,
                    participantRole,
                    doctorStatus: getDoctorStatus(doctorId),
                    patientOnline: getPatientOnline(patientId),
                    callStatus: appointment.callStatus,
                    peers,
                };

                if (typeof cb === "function") cb(response);
                socket.emit("connection-status", {
                    appointmentId,
                    status: peers.length > 0 ? "peer-present" : "waiting",
                    doctorStatus: getDoctorStatus(doctorId),
                });
            } catch (err) {
                console.error("[join-consultation error]", err);
                const errPayload = {
                    ok: false,
                    code: "SERVER_ERROR",
                    message: "Failed to join consultation room.",
                };
                if (typeof cb === "function") cb(errPayload);
                socket.emit("consultation-error", errPayload);
            }
        });

        // ─── Leave Consultation Room ────────────────────────────────────────
        socket.on("leave-consultation", ({ appointmentId } = {}) => {
            if (!appointmentId) return;
            const room = roomName(appointmentId);
            socket.leave(room);
            socket.joinedConsultations.delete(appointmentId);

            const roomParticipants = consultationRooms.get(appointmentId);
            if (roomParticipants) {
                roomParticipants.delete(socket.id);
                if (roomParticipants.size === 0) {
                    consultationRooms.delete(appointmentId);
                }
            }

            socket.to(room).emit("participant-left", {
                appointmentId,
                participant: { id: userId, role, name },
            });
        });

        // ─── Call Request ───────────────────────────────────────────────────
        socket.on("call-request", async ({ appointmentId } = {}, cb) => {
            try {
                if (!checkRateLimit(userId)) {
                    const limited = {
                        ok: false,
                        code: "RATE_LIMITED",
                        message: "Too many call attempts. Please wait a few seconds.",
                    };
                    if (typeof cb === "function") cb(limited);
                    return socket.emit("consultation-error", limited);
                }

                const authz = await authorizeAppointment(appointmentId, socket.user);
                if (!authz.ok) {
                    if (typeof cb === "function") cb(authz);
                    return socket.emit("consultation-error", authz);
                }

                const { appointment, patientId, doctorId, participantRole } = authz;

                if (appointment.status === "Completed") {
                    const completedErr = {
                        ok: false,
                        code: "APPOINTMENT_COMPLETED",
                        message: "This consultation has already been completed.",
                    };
                    if (typeof cb === "function") cb(completedErr);
                    return;
                }

                // Prevent duplicate active calls for the same appointment
                const existingCall = activeCalls.get(appointmentId);
                if (existingCall && existingCall.status === "ringing") {
                    const dupErr = {
                        ok: false,
                        code: "CALL_ALREADY_RINGING",
                        message: "A call request is already ringing for this appointment.",
                    };
                    if (typeof cb === "function") cb(dupErr);
                    return;
                }
                if (existingCall && existingCall.status === "in-progress") {
                    const inProgErr = {
                        ok: false,
                        code: "CALL_IN_PROGRESS",
                        message: "A call is already in progress for this appointment.",
                    };
                    if (typeof cb === "function") cb(inProgErr);
                    return;
                }

                const targetIsDoctor = participantRole === "patient";
                if (targetIsDoctor) {
                    const docStatus = getDoctorStatus(doctorId);
                    if (docStatus === "offline") {
                        const offlinePayload = {
                            ok: false,
                            code: "DOCTOR_OFFLINE",
                            message: "Doctor is currently offline. Please wait in the waiting room or try again shortly.",
                        };
                        if (typeof cb === "function") cb(offlinePayload);
                        return;
                    }
                    if (docStatus === "busy" && busyDoctors.get(doctorId) !== appointmentId) {
                        const busyPayload = {
                            ok: false,
                            code: "DOCTOR_BUSY",
                            message: "Doctor is currently in another consultation.",
                        };
                        socket.emit("call-busy", { appointmentId, ...busyPayload });
                        if (typeof cb === "function") cb(busyPayload);
                        return;
                    }
                } else if (!getPatientOnline(patientId)) {
                    const offlinePayload = {
                        ok: false,
                        code: "PATIENT_OFFLINE",
                        message: "Patient is currently offline.",
                    };
                    if (typeof cb === "function") cb(offlinePayload);
                    return;
                }

                // Update DB callStatus -> Ringing
                await DoctorAppointment.findByIdAndUpdate(appointmentId, {
                    callStatus: "Ringing",
                });

                const timeoutTimer = setTimeout(async () => {
                    const current = activeCalls.get(appointmentId);
                    if (current && current.status === "ringing") {
                        clearActiveCall(appointmentId);
                        await DoctorAppointment.findByIdAndUpdate(appointmentId, {
                            callStatus: "Missed",
                        }).catch(() => {});
                        io.to(roomName(appointmentId)).emit("call-timeout", {
                            appointmentId,
                            message: "No response. The call timed out.",
                        });
                        io.to(`doctor:${doctorId}`).emit("call-timeout", {
                            appointmentId,
                            message: "Missed incoming consultation call.",
                        });
                        io.to(`user:${patientId}`).emit("call-timeout", {
                            appointmentId,
                            message: "Doctor did not answer in time.",
                        });
                    }
                }, CALL_TIMEOUT_MS);

                activeCalls.set(appointmentId, {
                    status: "ringing",
                    callerId: userId,
                    doctorId,
                    patientId,
                    startedAt: Date.now(),
                    timeoutTimer,
                });

                const incomingPayload = {
                    appointmentId,
                    roomId: roomName(appointmentId),
                    caller: {
                        id: userId,
                        name,
                        pic,
                        role: participantRole,
                    },
                    appointment: {
                        _id: appointment._id,
                        date: appointment.date,
                        appointmentTime: appointment.appointmentTime,
                        appointmentMode: appointment.appointmentMode,
                        serviceType: appointment.serviceType,
                        patientName: appointment.user?.name || "Patient",
                        patientPic: appointment.user?.pic || "",
                        doctorName: appointment.doctor?.name || "Doctor",
                    },
                };

                if (targetIsDoctor) {
                    io.to(`doctor:${doctorId}`).emit("incoming-call", incomingPayload);
                } else {
                    io.to(`user:${patientId}`).emit("incoming-call", incomingPayload);
                }

                if (typeof cb === "function") {
                    cb({ ok: true, status: "ringing", appointmentId });
                }
            } catch (err) {
                console.error("[call-request error]", err);
                if (typeof cb === "function") {
                    cb({ ok: false, code: "SERVER_ERROR", message: "Could not initiate call." });
                }
            }
        });

        // ─── Call Accepted ──────────────────────────────────────────────────
        socket.on("call-accepted", async ({ appointmentId } = {}, cb) => {
            try {
                const authz = await authorizeAppointment(appointmentId, socket.user);
                if (!authz.ok) {
                    if (typeof cb === "function") cb(authz);
                    return;
                }

                const { patientId, doctorId } = authz;
                const existing = activeCalls.get(appointmentId);
                if (existing?.timeoutTimer) clearTimeout(existing.timeoutTimer);

                activeCalls.set(appointmentId, {
                    status: "in-progress",
                    callerId: existing?.callerId || userId,
                    doctorId,
                    patientId,
                    startedAt: Date.now(),
                    timeoutTimer: null,
                });

                busyDoctors.set(doctorId, appointmentId);
                io.emit("doctor-status-changed", {
                    doctorId,
                    status: "busy",
                });

                await DoctorAppointment.findByIdAndUpdate(appointmentId, {
                    callStatus: "In Progress",
                    status: "In Progress",
                    connectionStatus: "Connected",
                    callStartedAt: new Date(),
                });

                const payload = {
                    appointmentId,
                    roomId: roomName(appointmentId),
                    acceptedBy: { id: userId, role, name },
                };

                io.to(roomName(appointmentId)).emit("call-accepted", payload);
                io.to(`user:${patientId}`).emit("call-accepted", payload);
                io.to(`doctor:${doctorId}`).emit("call-accepted", payload);

                if (typeof cb === "function") cb({ ok: true });
            } catch (err) {
                console.error("[call-accepted error]", err);
                if (typeof cb === "function") cb({ ok: false, message: "Failed to accept call." });
            }
        });

        // ─── Call Rejected ──────────────────────────────────────────────────
        socket.on("call-rejected", async ({ appointmentId, reason } = {}, cb) => {
            try {
                const authz = await authorizeAppointment(appointmentId, socket.user);
                if (!authz.ok) {
                    if (typeof cb === "function") cb(authz);
                    return;
                }

                const { patientId, doctorId } = authz;
                clearActiveCall(appointmentId);

                const safeReason = typeof reason === "string" && reason.trim()
                    ? reason.trim().slice(0, 200)
                    : "Call declined by doctor";

                await DoctorAppointment.findByIdAndUpdate(appointmentId, {
                    callStatus: "Rejected",
                    rejectionReason: safeReason,
                    connectionStatus: "Disconnected",
                });

                const payload = {
                    appointmentId,
                    reason: safeReason,
                    rejectedBy: { id: userId, role, name },
                };

                io.to(roomName(appointmentId)).emit("call-rejected", payload);
                io.to(`user:${patientId}`).emit("call-rejected", payload);
                io.to(`doctor:${doctorId}`).emit("call-rejected", payload);

                if (typeof cb === "function") cb({ ok: true });
            } catch (err) {
                console.error("[call-rejected error]", err);
            }
        });

        // ─── Call Cancelled ─────────────────────────────────────────────────
        socket.on("call-cancelled", async ({ appointmentId } = {}) => {
            try {
                const authz = await authorizeAppointment(appointmentId, socket.user);
                if (!authz.ok) return;

                const { patientId, doctorId } = authz;
                clearActiveCall(appointmentId);

                await DoctorAppointment.findByIdAndUpdate(appointmentId, {
                    callStatus: "Scheduled",
                    connectionStatus: "Disconnected",
                });

                const payload = { appointmentId, cancelledBy: { id: userId, role, name } };
                io.to(roomName(appointmentId)).emit("call-cancelled", payload);
                io.to(`doctor:${doctorId}`).emit("call-cancelled", payload);
                io.to(`user:${patientId}`).emit("call-cancelled", payload);
            } catch (err) {
                console.error("[call-cancelled error]", err);
            }
        });

        // ─── Call Ended ─────────────────────────────────────────────────────
        socket.on("call-ended", async ({ appointmentId, duration } = {}, cb) => {
            try {
                const authz = await authorizeAppointment(appointmentId, socket.user);
                if (!authz.ok) {
                    if (typeof cb === "function") cb(authz);
                    return;
                }

                const { patientId, doctorId, appointment } = authz;
                clearActiveCall(appointmentId);

                const endedAt = new Date();
                const computedDuration =
                    typeof duration === "number" && duration >= 0
                        ? Math.round(duration)
                        : appointment.callStartedAt
                            ? Math.max(0, Math.round((endedAt.getTime() - new Date(appointment.callStartedAt).getTime()) / 1000))
                            : 0;

                await DoctorAppointment.findByIdAndUpdate(appointmentId, {
                    callStatus: "Completed",
                    status: "Completed",
                    connectionStatus: "Disconnected",
                    callEndedAt: endedAt,
                    callDuration: computedDuration,
                });

                const payload = {
                    appointmentId,
                    duration: computedDuration,
                    endedBy: { id: userId, role, name },
                };

                io.to(roomName(appointmentId)).emit("call-ended", payload);
                io.to(`user:${patientId}`).emit("call-ended", payload);
                io.to(`doctor:${doctorId}`).emit("call-ended", payload);

                if (typeof cb === "function") cb({ ok: true, duration: computedDuration });
            } catch (err) {
                console.error("[call-ended error]", err);
            }
        });

        // ─── WebRTC Signaling (Relayed ONLY within authorized room) ─────────
        socket.on("webrtc-offer", ({ appointmentId, offer } = {}) => {
            if (!appointmentId || !offer) return;
            const room = roomName(appointmentId);
            if (!socket.rooms.has(room)) return;
            socket.to(room).emit("webrtc-offer", {
                appointmentId,
                offer,
                from: { id: userId, role },
            });
        });

        socket.on("webrtc-answer", ({ appointmentId, answer } = {}) => {
            if (!appointmentId || !answer) return;
            const room = roomName(appointmentId);
            if (!socket.rooms.has(room)) return;
            socket.to(room).emit("webrtc-answer", {
                appointmentId,
                answer,
                from: { id: userId, role },
            });
        });

        socket.on("ice-candidate", ({ appointmentId, candidate } = {}) => {
            if (!appointmentId || !candidate) return;
            const room = roomName(appointmentId);
            if (!socket.rooms.has(room)) return;
            socket.to(room).emit("ice-candidate", {
                appointmentId,
                candidate,
                from: { id: userId, role },
            });
        });

        socket.on("connection-status", ({ appointmentId, status, quality } = {}) => {
            if (!appointmentId) return;
            const room = roomName(appointmentId);
            if (!socket.rooms.has(room)) return;
            socket.to(room).emit("connection-status", {
                appointmentId,
                status,
                quality,
                from: { id: userId, role },
            });
        });

        // ─── Disconnect Cleanup ─────────────────────────────────────────────
        socket.on("disconnect", (reason) => {
            if (role === "doctor") {
                const set = onlineDoctors.get(userId);
                if (set) {
                    set.delete(socket.id);
                    if (set.size === 0) {
                        onlineDoctors.delete(userId);
                    }
                }
                io.emit("doctor-status-changed", {
                    doctorId: userId,
                    status: getDoctorStatus(userId),
                });
            } else if (role === "patient") {
                const set = onlinePatients.get(userId);
                if (set) {
                    set.delete(socket.id);
                    if (set.size === 0) onlinePatients.delete(userId);
                }
            }

            // Notify any consultation rooms this socket was in
            for (const appointmentId of socket.joinedConsultations) {
                const room = roomName(appointmentId);
                const roomParticipants = consultationRooms.get(appointmentId);
                if (roomParticipants) {
                    roomParticipants.delete(socket.id);
                    if (roomParticipants.size === 0) {
                        consultationRooms.delete(appointmentId);
                    }
                }
                socket.to(room).emit("participant-disconnected", {
                    appointmentId,
                    reason,
                    participant: { id: userId, role, name },
                });
            }
        });
    });

    return io;
}

module.exports = {
    initSocketServer,
    getDoctorStatus,
    getPatientOnline,
    getIO: () => ioInstance,
};
