"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
    Stethoscope,
    GraduationCap,
    History,
    IndianRupee,
    Building2,
    Mail,
    Video,
    Ticket,
    Clock,
    ListOrdered,
    Bell,
    Info,
    ArrowRight,
    ArrowLeft,
    Check,
    CalendarCheck,
    CheckCircle2,
    BadgeCheck,
    Briefcase,
    MessageCircle,
    UserRound,
    UserX,
    Lock,
    AlertTriangle,
    Search,
    X,
    Loader2,
} from "lucide-react";

import DoctorCard from "@/Components/DoctorCard";
import { getDoctor } from "@/Redux/ActionCreators/DoctorActionCreators";
import { getDoctorAppointment } from "@/Redux/ActionCreators/DoctorAppointmentActionCreators";

const jakarta = { className: "" };
const playfair = { className: "" };

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_SERVER || "http://localhost:8000";

const AVAILABLE_SLOTS = [
    "09:30 AM", "10:15 AM", "11:00 AM", "11:45 AM",
    "04:00 PM", "05:00 PM", "06:00 PM", "07:30 PM",
];
const TOKEN_SLOT = "Auto Assigned (Token Sequence)";
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const MODES = [
    {
        id: "Online",
        title: "Live Video Consultation",
        desc: "HD video room + live IoT bio-telemetry + e-prescription",
        Icon: Video,
        tint: "bg-sky-500/10 text-sky-500",
        tag: "Fastest",
    },
    {
        id: "Offline",
        title: "In-Clinic Visit",
        desc: "Physical consultation at doctor hospital / clinic",
        Icon: Building2,
        tint: "bg-violet-600/10 text-violet-600",
    },
    {
        id: "Chat",
        title: "Tele-Chat Consultation",
        desc: "Asynchronous messaging and prescription review",
        Icon: MessageCircle,
        tint: "bg-emerald-500/10 text-emerald-500",
    },
];

const labelCls =
    "mb-1.5 block text-[0.75rem] font-extrabold uppercase tracking-wider text-slate-700";
const inputCls =
    "w-full rounded-xl border-[1.5px] border-slate-200 bg-white px-3 py-2 text-[0.85rem] text-slate-900 outline-none transition focus:border-sky-500 focus:ring-[3px] focus:ring-sky-500/10";
const primaryBtn =
    "flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-br from-sky-500 to-[#0880a0] font-bold text-white shadow-lg transition hover:opacity-90 disabled:opacity-60";
const ghostBtn =
    "flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 font-bold text-slate-700 transition hover:bg-slate-200 disabled:opacity-60";

/* ───────────── helpers ───────────── */

// Local (not UTC) YYYY-MM-DD – toISOString() shifts the date back by a day
// for IST users between 00:00 and 05:30.
const toLocalISO = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
};

function parseSittingMinutes(str) {
    let minutes = 9 * 60 + 30;
    const match = str?.match(/(\d+):(\d+)\s*(AM|PM)?/i);
    if (match) {
        let h = parseInt(match[1], 10);
        const m = parseInt(match[2], 10);
        const period = match[3]?.toUpperCase();
        if (period === "PM" && h < 12) h += 12;
        if (period === "AM" && h === 12) h = 0;
        minutes = h * 60 + m;
    }
    return minutes;
}

/* ───────────── small UI pieces ───────────── */

function InfoItem({ Icon, label, value, highlight, fullWidth }) {
    if (!value) return null;
    return (
        <div
            className={`flex w-full min-w-0 items-start gap-3 rounded-[14px] border border-slate-200 bg-slate-50 px-3.5 py-3 ${fullWidth ? "sm:col-span-2" : ""
                }`}
        >
            <div className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-[10px] bg-sky-500/10 text-sky-500">
                <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
                <span className="mb-0.5 block text-[0.7rem] font-bold uppercase tracking-wide text-slate-500">
                    {label}
                </span>
                <div
                    className={`break-words text-[0.92rem] font-bold leading-snug [overflow-wrap:anywhere] ${highlight ? "text-[#f96b4b]" : "text-slate-900"
                        }`}
                >
                    {value}
                </div>
            </div>
        </div>
    );
}

function StepNode({ n, current }) {
    const done = current > n;
    const active = current === n;
    return (
        <div
            className={`relative z-[2] grid h-9 w-9 place-items-center rounded-full border-2 text-[0.85rem] font-bold transition ${done
                ? "border-emerald-500 bg-emerald-500 text-white"
                : active
                    ? "border-sky-500 bg-sky-500 text-white shadow-[0_0_0_4px_rgba(14,165,201,0.15)]"
                    : "border-slate-200 bg-white text-slate-500"
                }`}
        >
            {done ? <Check className="h-4 w-4" /> : n}
        </div>
    );
}

function StepHeading({ step, title, subtitle }) {
    return (
        <div className="mb-4">
            <span className="mb-1 inline-block rounded-full bg-sky-100 px-2.5 py-1 text-[0.75rem] font-bold text-sky-700">
                Step {step} of 3
            </span>
            <h4 className="mb-1 text-xl font-bold text-slate-900">{title}</h4>
            <p className="text-[0.85rem] text-slate-500">{subtitle}</p>
        </div>
    );
}

function Modal({ children, onClose, className = "" }) {
    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-[1100] grid place-items-center bg-[rgba(9,30,62,0.65)] p-4 backdrop-blur-[6px]"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className={`max-h-[92vh] w-full max-w-[440px] overflow-y-auto rounded-3xl bg-white shadow-2xl ${className}`}
            >
                {children}
            </div>
        </div>
    );
}

function SummaryRow({ label, children, className = "" }) {
    return (
        <div className={`flex justify-between gap-3 ${className}`}>
            <span className="text-slate-500">{label}</span>
            <strong className="text-right">{children}</strong>
        </div>
    );
}

function Shell({ children }) {
    return (
        <div
            className={`${jakarta.className} min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900`}
        >
            {children}
        </div>
    );
}

/* ───────────── page ───────────── */

export default function DoctorDetailPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const _id = params?.id || params?._id || searchParams?.get("id") || searchParams?.get("_id");
    const router = useRouter();
    const dispatch = useDispatch();

    console.log(_id)

    const DoctorStateData = useSelector((s) => s.DoctorStateData) || [];
    const DoctorAppointmentStateData =
        useSelector((s) => s.DoctorAppointmentStateData) || [];

    const [fetchedDoctor, setFetchedDoctor] = useState(null);
    const [fetchDone, setFetchDone] = useState(false);

    const [reservationDate, setReservationDate] = useState("");
    const [bookingStep, setBookingStep] = useState(1);
    const [appointmentMode, setAppointmentMode] = useState("Online");
    const [selectedSlot, setSelectedSlot] = useState(AVAILABLE_SLOTS[0]);
    const [symptoms, setSymptoms] = useState("");
    const [paymentMode, setPaymentMode] = useState("Cash");

    const [userdata, setUserData] = useState({ name: "", email: "" });
    const [showConfirm, setShowConfirm] = useState(false);
    const [booking, setBooking] = useState(false);
    const [showLoginPrompt, setShowLoginPrompt] = useState(false);
    const [alertModal, setAlertModal] = useState({ open: false, message: "" });

    const showAlert = (message) => setAlertModal({ open: true, message });
    const closeAlert = () => setAlertModal({ open: false, message: "" });

    /* ── data loading ── */
    useEffect(() => {
        dispatch(getDoctor());
        dispatch(getDoctorAppointment());
    }, [dispatch]);

    useEffect(() => {
        const uid = localStorage.getItem("userid");
        if (!uid) return;
        (async () => {
            try {
                const res = await fetch(`${BACKEND}/api/user/${uid}`, {
                    headers: {
                        "content-type": "application/json",
                        authorization: localStorage.getItem("token") || "",
                    },
                });
                const json = await res.json();
                if (json.result === "Done") setUserData(json.data);
            } catch (e) {
                console.log(e);
            }
        })();
    }, []);

    // Direct fetch so a cold refresh works before Redux has loaded
    useEffect(() => {
        if (!_id) return;
        let alive = true;
        (async () => {
            try {
                const res = await fetch(`${BACKEND}/api/doctor/${_id}`);
                const json = await res.json();
                if (alive && json.result === "Done" && json.data)
                    setFetchedDoctor(json.data);
            } catch (e) {
                /* fall back to Redux */
            } finally {
                if (alive) setFetchDone(true);
            }
        })();
        return () => {
            alive = false;
        };
    }, [_id]);

    // Direct result first, Redux store as fallback
    const data = useMemo(
        () => fetchedDoctor || DoctorStateData.find((x) => x._id === _id) || null,
        [fetchedDoctor, DoctorStateData, _id]
    );

    const loading = !data && !(fetchDone && DoctorStateData.length > 0);
    const notFound = !data && !loading;

    const relatedDoctors = useMemo(() => {
        if (!data?.specialization) return [];
        const specId = data.specialization?._id || data.specialization;
        return DoctorStateData.filter((x) => {
            const xId = x.specialization?._id || x.specialization;
            return x._id !== _id && x.active && String(xId) === String(specId);
        });
    }, [DoctorStateData, data, _id]);

    /* ── derived ── */
    const sittingTimeStr = data?.availableTime || "09:30 AM";
    const specName = data?.specialization?.name || "";
    const docImg = data?.pic ? `${BACKEND}/${data.pic}` : null;
    const feeAmount = Number(data?.fees) > 0 ? Number(data.fees) : 500;
    const hospitalName = data?.hospital?.name || data?.hospital || "";

    const nextDays = useMemo(
        () =>
            Array.from({ length: 14 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() + i);
                return d;
            }),
        []
    );

    const isPastSittingTimeToday = () => {
        const now = new Date();
        return now.getHours() * 60 + now.getMinutes() >= parseSittingMinutes(sittingTimeStr);
    };

    const closedMsg = `In-clinic visit bookings for today must be made before the doctor's sitting time (${sittingTimeStr}). Today's clinic queue is closed. Please select tomorrow or an upcoming date.`;

    /* ── handlers ── */
    function handleDateSelect(iso) {
        const todayIso = toLocalISO(new Date());
        if (appointmentMode === "Offline" && iso === todayIso && isPastSittingTimeToday()) {
            showAlert(closedMsg);
            return;
        }
        setReservationDate(iso);
    }

    function handleProceedToStep2() {
        const todayIso = toLocalISO(new Date());
        const t = new Date();
        t.setDate(t.getDate() + 1);
        const tomorrowIso = toLocalISO(t);

        if (appointmentMode === "Offline" && isPastSittingTimeToday()) {
            setReservationDate((d) => (d && d !== todayIso ? d : tomorrowIso));
        } else if (!reservationDate) {
            setReservationDate(todayIso);
        }
        setBookingStep(2);
    }

    function handleProceedToStep3() {
        if (!reservationDate) {
            showAlert("Please select an appointment date from the calendar.");
            return;
        }
        if (
            appointmentMode === "Offline" &&
            reservationDate === toLocalISO(new Date()) &&
            isPastSittingTimeToday()
        ) {
            showAlert(closedMsg);
            return;
        }
        if (appointmentMode === "Offline") setSelectedSlot(TOKEN_SLOT);
        else if (!AVAILABLE_SLOTS.includes(selectedSlot))
            setSelectedSlot(AVAILABLE_SLOTS[0]);
        setBookingStep(3);
    }

    function handleReview() {
        if (!localStorage.getItem("login")) {
            setShowLoginPrompt(true);
            return;
        }
        const userId = localStorage.getItem("userid");
        const dupe = DoctorAppointmentStateData.find((x) => {
            const xDate = x.date ? toLocalISO(new Date(x.date)) : "";
            return (
                (x.user?._id || x.user) === userId &&
                (x.doctor?._id || x.doctor) === _id &&
                xDate === reservationDate
            );
        });
        if (dupe) {
            showAlert("You already have an appointment booked with this doctor on the selected date.");
            return;
        }
        setShowConfirm(true);
    }

    async function handleConfirmBooking() {
        setBooking(true);
        try {
            const res = await fetch(`${BACKEND}/api/doctor-appointment`, {
                method: "POST",
                headers: {
                    "content-type": "application/json",
                    authorization: localStorage.getItem("token") || "",
                },
                body: JSON.stringify({
                    user: localStorage.getItem("userid"),
                    doctor: _id,
                    date: reservationDate,
                    appointmentTime: selectedSlot || data.availableTime || "10:00 AM",
                    fees: feeAmount,
                    appointmentStatus: true,
                    paymentStatus: "Pending",
                    paymentMode: paymentMode || "Cash",
                    appointmentMode: appointmentMode || "Online",
                    serviceType: symptoms
                        ? `Consultation: ${symptoms.slice(0, 40)}`
                        : "Consultation",
                }),
            });
            const json = await res.json();

            if (res.ok && json.result === "Done") {
                const newId = json?.data?._id || json?._id || json?.data?.id;
                await dispatch(getDoctorAppointment());
                setShowConfirm(false);
                router.push(`/confirmation/doctor/${newId}`);
                return;
            }

            const errMsg =
                typeof json.reason === "object"
                    ? Object.values(json.reason).join(", ")
                    : json.reason || json.message || "Unable to book appointment";
            setShowConfirm(false);
            showAlert(errMsg);
        } catch (err) {
            setShowConfirm(false);
            showAlert("Unable to connect to the medical booking server. Please try again.");
        } finally {
            setBooking(false);
        }
    }

    /* ── loading / not found ── */
    if (loading) {
        return (
            <Shell>
                <div className="grid min-h-[80vh] place-items-center p-10 text-center">
                    <div>
                        <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-sky-500" />
                        <h5 className="mb-1 text-lg font-bold">Loading Doctor Profile...</h5>
                        <p className="text-sm text-slate-500">
                            Fetching clinical credentials, availability, and consultation queue.
                        </p>
                    </div>
                </div>
            </Shell>
        );
    }

    if (notFound) {
        return (
            <Shell>
                <div className="grid min-h-[80vh] place-items-center px-5 py-10">
                    <div className="max-w-[500px] rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                        <div className="mx-auto mb-5 grid h-[70px] w-[70px] place-items-center rounded-full bg-red-100 text-red-500">
                            <UserX className="h-8 w-8" />
                        </div>
                        <h4 className="mb-2 text-xl font-bold">Doctor Profile Not Available</h4>
                        <p className="mb-6 text-sm leading-relaxed text-slate-500">
                            Could not load this doctor profile. The profile may have been
                            updated, relocated, or the link is invalid.
                        </p>
                        <div className="flex flex-wrap justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => router.push("/doctors")}
                                className={`${primaryBtn} px-6 py-2.5 text-sm`}
                            >
                                <Search className="h-4 w-4" /> Browse All Doctors
                            </button>
                            <button
                                type="button"
                                onClick={() => router.push("/")}
                                className={`${ghostBtn} px-6 py-2.5 text-sm`}
                            >
                                Go to Home
                            </button>
                        </div>
                    </div>
                </div>
            </Shell>
        );
    }

    /* ── main render ── */
    const crumb = "cursor-pointer text-[0.8rem] text-white/65 hover:text-white";

    return (
        <Shell>
            {/* ══ HERO ══ */}
            <div className="relative w-full overflow-x-hidden bg-gradient-to-br from-[#091e3e] via-[#0c2b5c] to-[#06a3da] pt-5 text-white sm:pt-9">
                <div className="mx-auto w-full max-w-[1200px] px-3 sm:px-6">
                    <nav className="mb-4 flex flex-wrap items-center gap-1.5">
                        <Link href="/" className={crumb}>Home</Link>
                        <span className="text-[0.8rem] text-white/30">/</span>
                        <Link href="/doctors" className={crumb}>Doctors</Link>
                        <span className="text-[0.8rem] text-white/30">/</span>
                        <span className="text-[0.8rem] font-bold text-sky-300">
                            Dr. {data.name || "Profile"}
                        </span>
                    </nav>

                    <div className="flex w-full flex-col items-center gap-4 pb-6 text-center md:flex-row md:gap-6 md:text-left">
                        <div className="h-[clamp(88px,15vw,130px)] w-[clamp(88px,15vw,130px)] flex-shrink-0 overflow-hidden rounded-[22px] border-[3px] border-white bg-white shadow-[0_10px_25px_rgba(0,0,0,0.25)]">
                            {docImg ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={docImg} alt={data.name} className="block h-full w-full object-cover" />
                            ) : (
                                <div className="grid h-full w-full place-items-center bg-sky-500/10">
                                    <UserRound className="h-12 w-12 text-sky-500" />
                                </div>
                            )}
                        </div>

                        <div className="min-w-0 flex-1">
                            <div className="mb-2 flex flex-wrap items-center justify-center gap-2 md:justify-start">
                                {specName && (
                                    <span className="rounded-full border border-white/30 bg-white/20 px-3 py-1 text-[0.75rem] font-bold uppercase tracking-wider">
                                        {specName}
                                    </span>
                                )}
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-[0.75rem] font-bold">
                                    <BadgeCheck className="h-3.5 w-3.5" /> Verified Specialist
                                </span>
                            </div>

                            <h1 className={`${playfair.className} mb-2 break-words text-[clamp(1.5rem,4vw,2.2rem)] leading-tight`}>
                                Dr. {data.name}
                            </h1>

                            <div className="flex flex-wrap justify-center gap-2 md:justify-start">
                                {data.experience && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[0.78rem] font-semibold">
                                        <Briefcase className="h-3.5 w-3.5 text-sky-300" />
                                        {data.experience} Yrs Experience
                                    </span>
                                )}
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(249,107,75,0.4)] bg-[rgba(249,107,75,0.25)] px-3 py-1.5 text-[0.78rem] font-bold text-orange-100">
                                    <IndianRupee className="h-3.5 w-3.5 text-orange-400" />
                                    ₹{feeAmount} Consultation
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <svg viewBox="0 0 1440 24" fill="none" className="-mt-px block h-auto w-full">
                    <path d="M0 24 C360 0 1080 0 1440 24 L1440 24 L0 24 Z" fill="#f8fafc" />
                </svg>
            </div>

            {/* ══ BODY ══ */}
            <div className="mx-auto w-full max-w-[1200px] px-3 pb-20 pt-4 sm:px-6 sm:pt-9">
                <div className="grid w-full min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-8">
                    {/* LEFT: details */}
                    <div className="min-w-0">
                        <div className="mb-5 w-full overflow-hidden rounded-[20px] border-[1.5px] border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.04)] sm:p-7">
                            <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2">
                                <h5 className="text-lg font-bold">Doctor Information</h5>
                                <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[0.75rem] font-bold text-sky-700">
                                    Verified
                                </span>
                            </div>

                            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
                                <InfoItem Icon={Stethoscope} label="Specialization" value={specName} />
                                <InfoItem Icon={GraduationCap} label="Qualification" value={data.qualification} />
                                <InfoItem Icon={History} label="Experience" value={data.experience ? `${data.experience} Years` : null} />
                                <InfoItem Icon={IndianRupee} label="Consultation Fee" value={`₹${feeAmount}`} highlight />
                                <InfoItem Icon={Building2} label="Hospital Affiliation" value={hospitalName || "Apollo Medical Center"} fullWidth />
                                <InfoItem Icon={Mail} label="Email Address" value={data.email} fullWidth />
                            </div>

                            {data.availableDays?.length > 0 && (
                                <div className="mt-6 border-t border-slate-200 pt-4">
                                    <div className="mb-2 flex items-center justify-between">
                                        <span className="text-[0.75rem] font-extrabold uppercase tracking-wider text-slate-500">
                                            Consultation Days
                                        </span>
                                        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[0.7rem] font-bold text-sky-700">
                                            {data.availableDays.length} Days / Week
                                        </span>
                                    </div>

                                    <div className="my-2.5 grid grid-cols-7 gap-2">
                                        {WEEK.map((day) => {
                                            const active = data.availableDays.some((d) =>
                                                d.toLowerCase().startsWith(day.toLowerCase())
                                            );
                                            return (
                                                <div
                                                    key={day}
                                                    className={`rounded-[10px] border-[1.5px] px-0.5 py-2 text-center text-[0.75rem] transition ${active
                                                        ? "border-sky-600 bg-gradient-to-br from-sky-500 to-sky-600 font-extrabold text-white shadow-[0_4px_12px_rgba(14,165,201,0.28)]"
                                                        : "border-slate-200 bg-slate-50 font-semibold text-slate-400"
                                                        }`}
                                                >
                                                    {day}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="flex items-center gap-4 pt-1 text-[0.72rem] text-slate-500">
                                        <span className="flex items-center gap-1">
                                            <span className="h-2 w-2 rounded-full bg-sky-500" /> Available
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <span className="h-2 w-2 rounded-full bg-slate-400/50" /> Off Duty
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-3 rounded-[20px] border-[1.5px] border-green-200 bg-gradient-to-br from-green-50 to-white px-5 py-[18px] shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
                            <div className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-xl bg-green-100 text-green-600">
                                <Video className="h-[18px] w-[18px]" />
                            </div>
                            <div>
                                <strong className="block text-sm">Live Video Consultancy Enabled</strong>
                                <small className="block text-[0.75rem] leading-snug text-slate-500">
                                    100% encrypted HD video call with live IoT vitals and instant
                                    e-prescription download.
                                </small>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: booking */}
                    <div className="min-w-0">
                        <div className="w-full overflow-hidden rounded-[20px] border-[1.5px] border-slate-200 bg-white p-[18px] shadow-[0_8px_30px_rgba(15,23,42,0.06)] sm:p-8">
                            {/* stepper */}
                            <div className="relative mb-6 flex items-center justify-between before:absolute before:inset-x-5 before:top-1/2 before:z-[1] before:h-0.5 before:-translate-y-1/2 before:bg-slate-200">
                                <StepNode n={1} current={bookingStep} />
                                <StepNode n={2} current={bookingStep} />
                                <StepNode n={3} current={bookingStep} />
                            </div>

                            {/* STEP 1 */}
                            {bookingStep === 1 && (
                                <div>
                                    <StepHeading
                                        step={1}
                                        title="Select Consultation Mode"
                                        subtitle={`Choose how you wish to consult Dr. ${data.name}:`}
                                    />

                                    {MODES.map(({ id, title, desc, Icon, tint, tag }) => (
                                        <button
                                            key={id}
                                            type="button"
                                            onClick={() => setAppointmentMode(id)}
                                            className={`mb-3 flex w-full items-center gap-3.5 rounded-2xl border-2 p-4 text-left transition ${appointmentMode === id
                                                ? "border-sky-500 bg-sky-500/[0.06] shadow-[0_4px_16px_rgba(14,165,201,0.12)]"
                                                : "border-slate-200 bg-white hover:border-sky-500 hover:bg-sky-500/[0.02]"
                                                }`}
                                        >
                                            <div className={`grid h-11 w-11 flex-shrink-0 place-items-center rounded-xl ${tint}`}>
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between">
                                                    <strong className="text-sm">{title}</strong>
                                                    {tag && (
                                                        <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[0.68rem] font-semibold text-white">
                                                            {tag}
                                                        </span>
                                                    )}
                                                </div>
                                                <small className="text-[0.74rem] text-slate-500">{desc}</small>
                                            </div>
                                        </button>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={handleProceedToStep2}
                                        className={`${primaryBtn} mt-3 w-full py-3`}
                                    >
                                        Continue to Date &amp; Time <ArrowRight className="h-4 w-4" />
                                    </button>
                                </div>
                            )}

                            {/* STEP 2 */}
                            {bookingStep === 2 && (
                                <div>
                                    <StepHeading
                                        step={2}
                                        title="Check Date & Available Slots"
                                        subtitle="Select your preferred date and consultation time:"
                                    />

                                    <div className="mb-4">
                                        <label className={labelCls}>
                                            Select Date (Next 14 Days) <span className="text-red-500">*</span>
                                        </label>
                                        <div className="flex w-full gap-2 overflow-x-auto px-0.5 pb-3 pt-1.5 [-webkit-overflow-scrolling:touch] [scrollbar-width:thin]">
                                            {nextDays.map((date, idx) => {
                                                const iso = toLocalISO(date);
                                                const isToday = idx === 0;
                                                const closed =
                                                    appointmentMode === "Offline" && isToday && isPastSittingTimeToday();
                                                const active = reservationDate === iso;
                                                return (
                                                    <button
                                                        key={iso}
                                                        type="button"
                                                        onClick={() => handleDateSelect(iso)}
                                                        title={
                                                            closed
                                                                ? `Booking closed for today (Doctor sitting time ${sittingTimeStr} has started)`
                                                                : ""
                                                        }
                                                        className={`relative flex min-w-[70px] flex-[0_0_70px] select-none flex-col items-center gap-0.5 rounded-2xl border-[1.5px] px-1.5 py-3 text-center transition duration-200 ${active
                                                            ? "-translate-y-0.5 scale-[1.02] border-slate-900 bg-slate-900 shadow-[0_6px_16px_rgba(15,23,42,0.25)]"
                                                            : "border-slate-200 bg-white"
                                                            } ${closed ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                                                    >
                                                        <span className={`text-[0.65rem] font-extrabold uppercase ${active ? "text-sky-300" : "text-sky-500"}`}>
                                                            {date.toLocaleDateString("en-IN", { month: "short" })}
                                                        </span>
                                                        <span className={`text-[0.72rem] font-semibold ${active ? "text-slate-400" : "text-slate-500"}`}>
                                                            {isToday ? "Today" : date.toLocaleDateString("en-IN", { weekday: "short" })}
                                                        </span>
                                                        <span className={`text-[1.15rem] font-extrabold ${active ? "text-white" : "text-slate-900"}`}>
                                                            {date.getDate()}
                                                        </span>
                                                        {closed && (
                                                            <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded bg-red-500 px-1 py-0.5 text-[0.55rem] text-white shadow-sm">
                                                                Closed
                                                            </span>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {appointmentMode === "Offline" ? (
                                        <div className="relative my-[18px] mb-6 overflow-hidden rounded-[20px] border-[1.5px] border-sky-200 bg-gradient-to-br from-sky-50 to-white p-[22px] shadow-[0_10px_30px_rgba(14,165,201,0.08)]">
                                            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-500 via-sky-600 to-sky-400" />

                                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-3">
                                                    <div className="grid h-[46px] w-[46px] flex-shrink-0 place-items-center rounded-[14px] bg-gradient-to-br from-sky-500 to-sky-600 text-white shadow-[0_4px_14px_rgba(14,165,201,0.3)]">
                                                        <Ticket className="h-5 w-5" />
                                                    </div>
                                                    <div>
                                                        <span className="block text-[0.68rem] font-extrabold uppercase tracking-wider text-sky-600">
                                                            Physical Clinic Queue
                                                        </span>
                                                        <h6 className="text-base font-bold">Smart Token &amp; Time Allocation</h6>
                                                    </div>
                                                </div>
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[0.74rem] font-bold text-emerald-700">
                                                    <span className="h-[7px] w-[7px] animate-pulse rounded-full bg-emerald-500" />
                                                    Auto Queue Assigned
                                                </span>
                                            </div>

                                            <div className="my-4 grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-3">
                                                {[
                                                    { Icon: Clock, color: "text-sky-600", label: "Clinic Starts", val: sittingTimeStr },
                                                    { Icon: ListOrdered, color: "text-cyan-500", label: "Allocation", val: "Token Sequence" },
                                                    { Icon: Bell, color: "text-amber-500", label: "Reporting", val: "15 Mins Prior" },
                                                ].map(({ Icon, color, label, val }) => (
                                                    <div key={label} className="flex flex-col gap-1 rounded-[14px] border border-sky-100 bg-white px-3.5 py-3">
                                                        <span className="flex items-center gap-1.5 text-[0.72rem] font-bold uppercase tracking-wide text-slate-500">
                                                            <Icon className={`h-3.5 w-3.5 ${color}`} /> {label}
                                                        </span>
                                                        <span className="text-[0.95rem] font-extrabold">{val}</span>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="flex items-start gap-2 rounded-xl border border-dashed border-sky-300 bg-sky-100/60 px-3.5 py-3 text-[0.78rem] leading-normal text-sky-800">
                                                <Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-sky-600" />
                                                <div>
                                                    <strong>No manual time slot selection required.</strong>{" "}
                                                    Your official Sequence Token number and estimated
                                                    consultation reporting time will be automatically
                                                    assigned sequentially upon booking confirmation.
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="mb-5">
                                            <label className={labelCls}>
                                                Select Video Call Slot <span className="text-red-500">*</span>
                                            </label>
                                            <div className="mt-2.5 grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-2">
                                                {AVAILABLE_SLOTS.map((slot) => (
                                                    <button
                                                        key={slot}
                                                        type="button"
                                                        onClick={() => setSelectedSlot(slot)}
                                                        className={`flex items-center justify-center gap-1 rounded-[10px] border-[1.5px] px-3 py-2 text-[0.8rem] font-bold transition ${selectedSlot === slot
                                                            ? "border-sky-500 bg-sky-500 text-white"
                                                            : "border-slate-200 bg-white hover:border-sky-500"
                                                            }`}
                                                    >
                                                        <Video className={`h-2.5 w-2.5 ${selectedSlot === slot ? "" : "text-slate-400"}`} />
                                                        {slot}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="mt-6 flex gap-2">
                                        <button type="button" onClick={() => setBookingStep(1)} className={`${ghostBtn} px-5 py-3 text-sm`}>
                                            <ArrowLeft className="h-4 w-4" /> Back
                                        </button>
                                        <button type="button" onClick={handleProceedToStep3} className={`${primaryBtn} flex-1 py-3`}>
                                            Continue to Details <ArrowRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* STEP 3 */}
                            {bookingStep === 3 && (
                                <div>
                                    <StepHeading
                                        step={3}
                                        title="Patient Symptoms & Payment"
                                        subtitle="Provide clinical context and review appointment details:"
                                    />

                                    <div className="mb-4 space-y-1 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[0.85rem]">
                                        <SummaryRow label="Patient:">{userdata.name || "Guest Patient"}</SummaryRow>
                                        <SummaryRow label="Contact Email:">{userdata.email || "—"}</SummaryRow>
                                        <SummaryRow label="Selected Mode:">
                                            <span className="text-sky-600">
                                                {appointmentMode === "Online" ? "Live Video Consult" : appointmentMode}
                                            </span>
                                        </SummaryRow>
                                    </div>

                                    <div className="mb-4">
                                        <label className={labelCls}>Primary Symptoms / Health Concern</label>
                                        <textarea
                                            rows={2}
                                            value={symptoms}
                                            onChange={(e) => setSymptoms(e.target.value)}
                                            placeholder="e.g. Mild fever, persistent cough for 2 days..."
                                            className={`${inputCls} resize-y`}
                                        />
                                    </div>

                                    <div className="mb-4">
                                        <label className={labelCls}>Payment Method</label>
                                        <select
                                            value={paymentMode}
                                            onChange={(e) => setPaymentMode(e.target.value)}
                                            className={inputCls}
                                        >
                                            <option value="Cash">Pay Later (Cash at clinic or post-consult)</option>
                                            <option value="Net Banking">Online / UPI / Credit &amp; Debit Card</option>
                                        </select>
                                    </div>

                                    <div className="mt-6 flex gap-2">
                                        <button type="button" onClick={() => setBookingStep(2)} className={`${ghostBtn} px-5 py-3 text-sm`}>
                                            <ArrowLeft className="h-4 w-4" /> Back
                                        </button>
                                        <button type="button" onClick={handleReview} className={`${primaryBtn} flex-1 py-3`}>
                                            <CalendarCheck className="h-4 w-4" /> Review &amp; Confirm Booking
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* ══ RELATED DOCTORS ══ */}
            {relatedDoctors.length > 0 && (
                <div className="border-t border-slate-200 bg-white pb-16 pt-8">
                    <div className="mx-auto max-w-[1200px] px-6">
                        <h4 className="mb-4 text-xl font-bold">Other Specialists in {specName}</h4>
                        <div className="-mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-3 sm:gap-4 [-webkit-overflow-scrolling:touch] [scrollbar-width:thin]">
                            {relatedDoctors.slice(0, 10).map((item) => (
                                <div
                                    key={item._id}
                                    className="w-[170px] flex-none snap-start sm:w-[230px] lg:w-[250px]"
                                >
                                    <DoctorCard item={item} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ══ CONFIRM MODAL ══ */}
            {showConfirm && (
                <Modal onClose={() => !booking && setShowConfirm(false)}>
                    <div className="flex items-center justify-between border-b bg-gradient-to-br from-[#091e3e] to-[#0c2b5c] p-4 text-white">
                        <div className="flex items-center gap-2.5">
                            <div className="grid h-10 w-10 place-items-center rounded-xl bg-sky-500/20 text-sky-300">
                                <CalendarCheck className="h-5 w-5" />
                            </div>
                            <div>
                                <h5 className="font-bold">Confirm Appointment Sequence</h5>
                                <small className="text-[0.75rem] text-white/50">Review final booking summary</small>
                            </div>
                        </div>
                        <button
                            type="button"
                            aria-label="Close"
                            onClick={() => !booking && setShowConfirm(false)}
                            className="rounded p-1 text-white/80 hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="p-4">
                        <div className="mb-3 flex items-center gap-3 rounded-2xl border bg-slate-50 p-3">
                            <div className="grid h-[54px] w-[54px] flex-shrink-0 place-items-center overflow-hidden rounded-[14px] bg-sky-500 text-white">
                                {docImg ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={docImg} alt={data.name} className="h-full w-full object-cover" />
                                ) : (
                                    <UserRound className="h-6 w-6" />
                                )}
                            </div>
                            <div className="min-w-0">
                                <span className="mb-1 inline-block rounded-full border border-sky-200 bg-sky-100 px-2 py-0.5 text-[0.75rem] text-sky-700">
                                    {specName || "Specialist"}
                                </span>
                                <h6 className="truncate font-bold">Dr. {data.name}</h6>
                                <small className="block truncate text-slate-500">{hospitalName || "Apollo Hospital"}</small>
                            </div>
                        </div>

                        <div className="mb-3 space-y-2 rounded-xl border bg-slate-50 p-3 text-[0.85rem]">
                            <SummaryRow label="Appointment Date:">
                                {new Date(reservationDate + "T00:00:00").toLocaleDateString("en-IN", {
                                    weekday: "short", day: "numeric", month: "short", year: "numeric",
                                })}
                            </SummaryRow>
                            <SummaryRow label="Slot Time:">
                                <span className="text-cyan-600">{selectedSlot}</span>
                            </SummaryRow>
                            <SummaryRow label="Visit Mode:">
                                <span className="text-sky-600">
                                    {appointmentMode === "Online" ? "Live Video Consultancy" : appointmentMode}
                                </span>
                            </SummaryRow>
                            <SummaryRow label="Payment:">
                                {paymentMode === "Cash" ? "Pay at Clinic / Post Consult" : "Online / UPI"}
                            </SummaryRow>
                            <div className="flex justify-between border-t pt-2">
                                <span className="font-bold text-slate-500">Consultation Fee:</span>
                                <strong className="text-base text-red-500">₹{feeAmount}</strong>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button type="button" onClick={() => setShowConfirm(false)} disabled={booking} className={`${ghostBtn} flex-1 py-2.5 text-sm`}>
                                Cancel
                            </button>
                            <button type="button" onClick={handleConfirmBooking} disabled={booking} className={`${primaryBtn} flex-1 py-2.5 text-sm`}>
                                {booking ? (
                                    <><Loader2 className="h-4 w-4 animate-spin" /> Booking...</>
                                ) : (
                                    <><CheckCircle2 className="h-4 w-4" /> Confirm &amp; Book</>
                                )}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* ══ LOGIN PROMPT ══ */}
            {showLoginPrompt && (
                <Modal onClose={() => setShowLoginPrompt(false)} className="p-6 text-center">
                    <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-sky-100 text-sky-600">
                        <Lock className="h-6 w-6" />
                    </div>
                    <h5 className="mb-2 text-lg font-bold">Login Required</h5>
                    <p className="mb-6 text-sm text-slate-500">
                        Please log in to your patient account to book an appointment with Dr. {data.name}.
                    </p>
                    <div className="flex gap-2">
                        <button type="button" onClick={() => setShowLoginPrompt(false)} className={`${ghostBtn} flex-1 py-2.5 text-sm`}>
                            Close
                        </button>
                        <button type="button" onClick={() => router.push("/login")} className={`${primaryBtn} flex-1 py-2.5 text-sm`}>
                            Sign In
                        </button>
                    </div>
                </Modal>
            )}

            {/* ══ ALERT ══ */}
            {alertModal.open && (
                <Modal onClose={closeAlert} className="p-6 text-center">
                    <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-red-100 text-red-500">
                        <AlertTriangle className="h-6 w-6" />
                    </div>
                    <h5 className="mb-2 text-lg font-bold">Notice</h5>
                    <p className="mb-6 text-sm text-slate-500">{alertModal.message}</p>
                    <button
                        type="button"
                        onClick={closeAlert}
                        className="w-full rounded-full bg-[#0b1d3a] py-2.5 text-sm font-bold text-white transition hover:opacity-90"
                    >
                        Okay
                    </button>
                </Modal>
            )}
        </Shell>
    );
}