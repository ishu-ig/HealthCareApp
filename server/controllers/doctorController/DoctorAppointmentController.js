const DoctorAppointment = require("../../models/doctorModel/DoctorAppointment")
const Razorpay = require("razorpay")
const mailer = require("../../mailer/index")

// ─── Razorpay Order ───────────────────────────────────────────────────────────
async function order(req, res) {
    try {
        const instance = new Razorpay({
            key_id: process.env.RPKEYID,
            key_secret: process.env.RPSECRETKEY,
        });

        const options = {
            amount: req.body.amount * 100,
            currency: "INR",
        };

        instance.orders.create(options, (error, order) => {
            if (error) return res.status(500).json({ message: "Something Went Wrong!" });
            res.json({ data: order });
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal Server Error!" });
    }
}

// ─── Verify Razorpay Payment ──────────────────────────────────────────────────
async function verifyOrder(req, res) {
    try {
        let check = await DoctorAppointment.findOne({ _id: req.body.checkid })
        check.rppid = req.body.razorpay_payment_id
        check.paymentStatus = "Done"
        check.paymentMode = "Net Banking"
        await check.save()
        res.send({ result: "Done", message: "Payment Successful" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal Server Error!" });
    }
}

// ─── Shared populate helper ───────────────────────────────────────────────────
// ✅ Fix: populate correct fields that exist in each schema
function populateAppointment(query) {
    return query
        .populate("user", ["name", "email", "phone", "address", "city", "state", "pincode"])
        .populate("doctor", ["name", "specialization", "fees", "phone", "email", "availableTime", "hospital"])
        .populate("hospital", ["name", "address", "phone"])
}

// ─── Create ───────────────────────────────────────────────────────────────────
async function createRecord(req, res) {
    try {
        let payload = { ...req.body };

        // Normalize doctor and user if passed as nested objects
        if (payload.doctor && typeof payload.doctor === "object") {
            payload.doctor = payload.doctor._id || payload.doctor.id || payload.doctor;
        }
        if (payload.user && typeof payload.user === "object") {
            payload.user = payload.user._id || payload.user.id || payload.user;
        }
        if (payload.hospital && typeof payload.hospital === "object") {
            payload.hospital = payload.hospital._id || payload.hospital.id || payload.hospital;
        }
        // Enforce Sitting Time Rule for In-Clinic Physical Visits
        if (payload.appointmentMode === "Offline") {
            const now = new Date();
            const apptDate = new Date(payload.date);
            const isToday = apptDate.toDateString() === now.toDateString();

            if (isToday) {
                const currentMinutes = now.getHours() * 60 + now.getMinutes();
                const sittingMinutes = 9 * 60 + 30; // 09:30 AM doctor sitting time
                if (currentMinutes >= sittingMinutes) {
                    return res.status(400).send({
                        result: "Fail",
                        reason: "In-clinic visit bookings for today must be made before the doctor's sitting time (09:30 AM). Today's clinic queue is closed. Please select tomorrow or book a Live Video Consultation."
                    });
                }
            }
        }

        // Auto-assign sequence number if not provided
        if (!payload.sequenceNo || isNaN(Number(payload.sequenceNo))) {
            const count = await DoctorAppointment.countDocuments({
                doctor: payload.doctor,
                date: payload.date
            });
            payload.sequenceNo = count + 1;
        }

        // Automatic Time Calculation for In-Clinic Visits / Unspecified Slots
        if (!payload.appointmentTime || payload.appointmentMode === "Offline" || payload.appointmentTime === "Auto" || payload.appointmentTime.includes("Auto")) {
            const seq = Number(payload.sequenceNo) || 1;
            const startMinutes = 9 * 60 + 30; // 09:30 AM clinic start
            const slotMinutes = startMinutes + (seq - 1) * 15;

            const hours24 = Math.floor(slotMinutes / 60);
            const mins = slotMinutes % 60;
            const period = hours24 >= 12 ? "PM" : "AM";
            const hours12 = hours24 > 12 ? hours24 - 12 : (hours24 === 0 ? 12 : hours24);
            const timeStr = `${hours12.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')} ${period}`;

            // Reporting time is 15 minutes before slot
            const repMinutes = Math.max(startMinutes - 15, slotMinutes - 15);
            const repHours24 = Math.floor(repMinutes / 60);
            const repMins = repMinutes % 60;
            const repPeriod = repHours24 >= 12 ? "PM" : "AM";
            const repHours12 = repHours24 > 12 ? repHours24 - 12 : (repHours24 === 0 ? 12 : repHours24);
            const repTimeStr = `${repHours12.toString().padStart(2, '0')}:${repMins.toString().padStart(2, '0')} ${repPeriod}`;

            payload.appointmentTime = `${timeStr} (Token #${seq})`;
            payload.reportingTime = repTimeStr;
        }

        // Auto-generate video consultation meeting room ID if appointment mode is online/video
        if (!payload.meetingRoomId) {
            const roomId = `telehealth-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
            payload.meetingRoomId = roomId;
            payload.meetingLink = `${process.env.CLIENT || "http://localhost:3000"}/video-consultation?roomId=${roomId}`;
        }

        let data = new DoctorAppointment(payload);
        await data.save();

        let finalData = await populateAppointment(
            DoctorAppointment.findOne({ _id: data._id })
        );

        if (finalData && finalData.appointmentStatus && finalData.user && finalData.user.email) {
            try {
                mailer.sendMail({
                    from: process.env.MAIL_SENDER,
                    to: finalData.user.email,
                    subject: `Appointment Confirmation - Team ${process.env.SITE_NAME}`,
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;
                                    background-color: #f9f9f9; padding: 20px; border-radius: 10px;
                                    box-shadow: 0px 0px 10px rgba(0,0,0,0.1);">
                            <h2 style="color: #28a745; text-align: center;">Appointment Confirmed 🎉</h2>
                            <p style="color: #555; font-size: 16px; text-align: center;">
                                Your appointment has been <strong>confirmed</strong>!
                            </p>
                            <div style="background-color: #fff; padding: 15px; border-radius: 8px;
                                        margin-top: 15px; box-shadow: 0px 0px 5px rgba(0,0,0,0.1);">
                                <p style="font-size: 16px; margin: 8px 0;">
                                    <strong>Doctor:</strong> ${finalData.doctor?.name || "N/A"}
                                </p>
                                <p style="font-size: 16px; margin: 8px 0;">
                                    <strong>Hospital:</strong> ${finalData.hospital?.name || "N/A"}
                                </p>
                                <p style="font-size: 16px; margin: 8px 0;">
                                    <strong>Fees:</strong> ₹${finalData.fees}
                                </p>
                                <p style="font-size: 16px; margin: 8px 0;">
                                    <strong>Date:</strong> ${new Date(finalData.date).toLocaleDateString()}
                                </p>
                                <p style="font-size: 16px; margin: 8px 0;">
                                    <strong>Mode:</strong> ${finalData.appointmentMode}
                                </p>
                                ${finalData.meetingLink ? `
                                <p style="font-size: 16px; margin: 12px 0; padding: 10px; background: #e0f2fe; border-radius: 6px;">
                                    <strong>Video Meeting Link:</strong> <a href="${finalData.meetingLink}" style="color: #0284c7; font-weight: bold;">Join Video Consultation</a>
                                </p>
                                ` : ''}
                            </div>
                            <p style="color: #555; font-size: 16px; text-align: center; margin-top: 20px;">
                                If you have any questions, please
                                <a href="${process.env.SERVER}/contact" style="color: #007bff;">contact us</a>.
                            </p>
                            <p style="color: #555; text-align: center; margin-top: 10px;">
                                Best Regards,<br><strong>Team ${process.env.SITE_NAME}</strong>
                            </p>
                        </div>
                    `,
                }, (err) => {
                    if (err) console.log("Email error:", err);
                    else console.log("Confirmation email sent.");
                });
            } catch (mailErr) {
                console.log("Mailer exception:", mailErr);
            }
        }

        res.send({ result: "Done", data: finalData || data });

    } catch (error) {
        console.log("Doctor appointment create error:", error);
        let errorMessage = {};
        if (error.errors) {
            for (let key in error.errors) {
                errorMessage[key] = error.errors[key].message;
            }
        } else if (error.message) {
            errorMessage.general = error.message;
        }

        res.status(400).send({
            result: "Fail",
            reason: Object.keys(errorMessage).length > 0 ? errorMessage : "Validation failed. Please check your details."
        });
    }
}

// ─── Get All (Admin) ──────────────────────────────────────────────────────────
async function getRecord(req, res) {
    try {
        let data = await populateAppointment(
            DoctorAppointment.find().sort({ _id: -1 })
        );
        res.send({ result: "Done", count: data.length, data });
    } catch (error) {
        console.log(error);
        res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
    }
}

// ─── Get by User ──────────────────────────────────────────────────────────────
async function getUserRecord(req, res) {
    try {
        let data = await populateAppointment(
            DoctorAppointment.find({ user: req.params.userid }).sort({ _id: -1 })
        );
        res.send({ result: "Done", count: data.length, data });
    } catch (error) {
        console.log(error);
        res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
    }
}

// ─── Get Single ───────────────────────────────────────────────────────────────
async function getSingleRecord(req, res) {
    try {
        let data = await populateAppointment(
            DoctorAppointment.findOne({ _id: req.params._id })
        );
        if (data)
            res.send({ result: "Done", data });
        else
            res.status(404).send({ result: "Fail", reason: "Record Not Found" });
    } catch (error) {
        res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
    }
}

// ─── Update (admin updates status/payment + video fields) ───────────────────────
async function updateRecord(req, res) {
    try {
        let data = await DoctorAppointment.findOne({ _id: req.params._id });
        if (!data) return res.status(404).send({ result: "Fail", reason: "Record Not Found" });

        // Update fields matching schema
        data.paymentMode = req.body.paymentMode ?? data.paymentMode;
        data.paymentStatus = req.body.paymentStatus ?? data.paymentStatus;
        data.appointmentStatus = req.body.appointmentStatus ?? data.appointmentStatus;
        data.status = req.body.status ?? data.status;
        data.appointmentTime = req.body.appointmentTime ?? data.appointmentTime;
        data.rppid = req.body.rppid ?? data.rppid;
        data.reportingTime = req.body.reportingTime ?? data.reportingTime;

        // Video Consultation fields
        data.meetingRoomId = req.body.meetingRoomId ?? data.meetingRoomId;
        data.meetingLink = req.body.meetingLink ?? data.meetingLink;
        data.callStatus = req.body.callStatus ?? data.callStatus;
        data.doctorNotes = req.body.doctorNotes ?? data.doctorNotes;
        data.prescriptionNotes = req.body.prescriptionNotes ?? data.prescriptionNotes;
        data.callStartedAt = req.body.callStartedAt ?? data.callStartedAt;
        data.callEndedAt = req.body.callEndedAt ?? data.callEndedAt;

        await data.save();

        let finalData = await populateAppointment(
            DoctorAppointment.findOne({ _id: data._id })
        );

        if (finalData.status === "Cancelled") {
            mailer.sendMail({
                from: process.env.MAIL_SENDER,
                to: finalData.user.email,
                subject: `Appointment Cancellation - Team ${process.env.SITE_NAME}`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;
                                background-color: #f9f9f9; padding: 20px; border-radius: 10px;
                                box-shadow: 0px 0px 10px rgba(0,0,0,0.1);">
                        <h2 style="color: #dc3545; text-align: center;">Appointment Cancelled 😞</h2>
                        <p style="color: #555; font-size: 16px; text-align: center;">
                            Your appointment has been <strong>cancelled</strong>.
                        </p>
                        <div style="background-color: #fff; padding: 15px; border-radius: 8px;
                                    margin-top: 15px; box-shadow: 0px 0px 5px rgba(0,0,0,0.1);">
                            <p style="font-size: 16px; margin: 8px 0;">
                                <strong>Doctor:</strong> ${finalData.doctor?.name || "N/A"}
                            </p>
                            <p style="font-size: 16px; margin: 8px 0;">
                                <strong>Hospital:</strong> ${finalData.hospital?.name || "N/A"}
                            </p>
                            <p style="font-size: 16px; margin: 8px 0;">
                                <strong>Date:</strong> ${new Date(finalData.date).toLocaleDateString()}
                            </p>
                            <p style="font-size: 16px; margin: 8px 0;">
                                <strong>Fees:</strong> ₹${finalData.fees}
                            </p>
                        </div>
                        <p style="color: #555; font-size: 16px; text-align: center; margin-top: 20px;">
                            To rebook, please visit
                            <a href="${process.env.SERVER}/doctor" style="color: #007bff;">our doctors page</a>.
                        </p>
                        <p style="color: #555; text-align: center; margin-top: 10px;">
                            Best Regards,<br><strong>Team ${process.env.SITE_NAME}</strong>
                        </p>
                    </div>
                `,
            }, (err) => {
                if (err) console.log("Email error:", err);
                else console.log("Cancellation email sent.");
            });
        }

        res.send({ result: "Done", data: finalData });

    } catch (error) {
        console.error(error);
        res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
    }
}

// ─── Start Video Call (Doctor/Admin starts consultation) ───────────────────────
async function startVideoCall(req, res) {
    try {
        let appointment = await DoctorAppointment.findOne({ _id: req.params._id });
        if (!appointment) return res.status(404).send({ result: "Fail", reason: "Appointment Not Found" });

        if (!appointment.meetingRoomId) {
            appointment.meetingRoomId = `telehealth-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
            appointment.meetingLink = `${process.env.CLIENT || "http://localhost:3000"}/video-consultation?roomId=${appointment.meetingRoomId}`;
        }
        appointment.callStatus = "Ongoing";
        appointment.status = "In Progress";
        appointment.callStartedAt = new Date();
        await appointment.save();

        let finalData = await populateAppointment(
            DoctorAppointment.findOne({ _id: appointment._id })
        );

        res.send({ result: "Done", message: "Video Consultation Started", data: finalData });
    } catch (error) {
        console.error(error);
        res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
    }
}

// ─── End Video Call (Doctor/Admin ends consultation & saves notes) ─────────────
async function endVideoCall(req, res) {
    try {
        let appointment = await DoctorAppointment.findOne({ _id: req.params._id });
        if (!appointment) return res.status(404).send({ result: "Fail", reason: "Appointment Not Found" });

        appointment.callStatus = "Completed";
        appointment.status = "Completed";
        appointment.callEndedAt = new Date();
        if (req.body.doctorNotes !== undefined) appointment.doctorNotes = req.body.doctorNotes;
        if (req.body.prescriptionNotes !== undefined) appointment.prescriptionNotes = req.body.prescriptionNotes;
        await appointment.save();

        let finalData = await populateAppointment(
            DoctorAppointment.findOne({ _id: appointment._id })
        );

        res.send({ result: "Done", message: "Video Consultation Completed", data: finalData });
    } catch (error) {
        console.error(error);
        res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
    }
}

// ─── Delete ───────────────────────────────────────────────────────────────────
async function deleteRecord(req, res) {
    try {
        let data = await DoctorAppointment.findOne({ _id: req.params._id })
        if (data) {
            await data.deleteOne()
            res.send({ result: "Done", data });
        } else {
            res.status(404).send({ result: "Fail", reason: "Record Not Found" });
        }
    } catch (error) {
        res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
    }
}

module.exports = {
    createRecord,
    getRecord,
    getSingleRecord,
    updateRecord,
    getUserRecord,
    deleteRecord,
    order,
    verifyOrder,
    startVideoCall,
    endVideoCall
}