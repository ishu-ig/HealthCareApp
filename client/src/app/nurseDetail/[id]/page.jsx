"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
    UserRound,
    UserX,
    Mail,
    Phone,
    Users,
    GraduationCap,
    History,
    IndianRupee,
    Building2,
    Briefcase,
    Clock,
    CalendarCheck,
    CreditCard,
    ShieldCheck,
    Lock,
    AlertCircle,
    Info,
    LogIn,
    User,
    X,
    Loader2,
} from "lucide-react";

import NurseCard from "@/Components/NurseCard";
import { getNurse } from "@/Redux/ActionCreators/NurseActionCreators";
import {
    getNurseAppointment,
} from "@/Redux/ActionCreators/NurseAppointmentActionCreators";

const dmSans = { className: "" };
const playfair = { className: "" };

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_SERVER || "http://localhost:8000";
const REVIEW_ENABLED = false;
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const card =
    "rounded-[20px] border border-sky-500/10 bg-white shadow-[0_2px_24px_rgba(11,29,58,0.07)]";
const tag =
    "mb-2.5 inline-block rounded-full border border-sky-500/20 bg-sky-500/10 px-4 py-1 text-[0.7rem] font-bold uppercase tracking-[0.1em] text-sky-500";
const labelCls =
    "mb-1.5 block text-[0.78rem] font-semibold uppercase tracking-wide text-slate-500";
const inputCls =
    "w-full rounded-[10px] border-[1.5px] bg-white px-3.5 py-[11px] text-[0.88rem] text-[#0B1D3A] outline-none transition focus:border-sky-500";
const primaryBtn =
    "flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-sky-500 to-[#0880A0] font-bold text-white shadow-[0_4px_20px_rgba(14,165,201,0.35)] transition hover:-translate-y-px hover:from-[#F96B4B] hover:to-[#d8502e] hover:shadow-[0_4px_20px_rgba(249,107,75,0.35)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0";
const ghostBtn =
    "flex items-center justify-center rounded-full border-[1.5px] border-sky-500/20 bg-white font-semibold text-slate-500 transition hover:border-sky-500 hover:text-sky-500 disabled:opacity-60";

/* ───────────── helpers ───────────── */

// Local (not UTC) YYYY-MM-DD – avoids the off-by-one day for IST users
const toLocalISO = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
};

const longDate = (iso, opts) =>
    new Date(iso + "T00:00:00").toLocaleDateString("en-IN", opts);

/* ───────────── small UI pieces ───────────── */

function InfoCell({ Icon, label, value, highlight, fullWidth }) {
    if (!value) return null;
    return (
        <div
            className={`flex items-start gap-2.5 rounded-xl border border-sky-500/20 bg-[#F0F8FC] px-3.5 py-3 ${fullWidth ? "sm:col-span-2" : ""
                }`}
        >
            <div className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-full border border-sky-500/20 bg-sky-500/10 text-sky-500">
                <Icon className="h-3 w-3" />
            </div>
            <div className="min-w-0 flex-1">
                <p className="mb-0.5 text-[0.67rem] font-bold uppercase tracking-wider text-slate-500">
                    {label}
                </p>
                <p
                    className={`truncate text-[0.85rem] font-semibold ${highlight ? "text-[#F96B4B]" : "text-[#0B1D3A]"
                        }`}
                >
                    {value}
                </p>
            </div>
        </div>
    );
}

function Modal({ children, onClose, maxW = "max-w-[460px]" }) {
    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-[9999] grid place-items-center bg-[rgba(9,20,38,0.6)] p-5"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className={`max-h-[92vh] w-full ${maxW} overflow-y-auto rounded-3xl bg-white shadow-[0_24px_60px_rgba(9,20,38,0.25)]`}
            >
                {children}
            </div>
        </div>
    );
}

function ModalHeader({ eyebrow, title, onClose }) {
    return (
        <div className="relative bg-gradient-to-br from-[#0B1D3A] to-[#1a3a5c] px-7 pb-5 pt-6">
            <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="absolute right-[18px] top-4 grid h-[30px] w-[30px] place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            >
                <X className="h-3.5 w-3.5" />
            </button>
            <p className="mb-1 text-[0.7rem] font-bold uppercase tracking-[0.08em] text-white/50">
                {eyebrow}
            </p>
            <h3 className={`${playfair.className} text-[1.3rem] text-white`}>{title}</h3>
        </div>
    );
}

function ConfirmModal({ open, onConfirm, onCancel, booking, loading }) {
    if (!open) return null;
    const { nurseName, nursePic, departments, hospital, date, payment, fees } = booking;
    const formattedDate = date
        ? longDate(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })
        : "—";

    const rows = [
        { Icon: CalendarCheck, label: "Date", value: formattedDate, full: true },
        { Icon: CreditCard, label: "Payment", value: payment === "Cash" ? "Cash" : "Online" },
        { Icon: Building2, label: "Hospital", value: hospital || "As assigned" },
    ];

    return (
        <Modal onClose={() => !loading && onCancel()}>
            <ModalHeader eyebrow="Confirm Booking" title="Review your booking" onClose={() => !loading && onCancel()} />

            <div className="flex items-center gap-3.5 border-b border-sky-500/20 px-7 py-5">
                <div className="grid h-[52px] w-[52px] flex-shrink-0 place-items-center overflow-hidden rounded-[14px] border-2 border-sky-500/20 bg-[#F0F8FC] text-sky-500">
                    {nursePic ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={nursePic} alt={nurseName} className="h-full w-full object-cover" />
                    ) : (
                        <UserRound className="h-[22px] w-[22px]" />
                    )}
                </div>
                <div className="min-w-0">
                    <p className="truncate font-bold text-[#0B1D3A]">{nurseName}</p>
                    <p className="truncate text-[0.8rem] text-slate-500">
                        {departments}
                        {hospital ? ` · ${hospital}` : ""}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 px-7 py-[18px]">
                {rows.map(({ Icon, label, value, full }) => (
                    <div
                        key={label}
                        className={`flex items-center gap-2.5 rounded-[10px] border border-sky-500/20 bg-[#F0F8FC] px-3.5 py-2.5 ${full ? "col-span-2" : ""
                            }`}
                    >
                        <div className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-full border border-sky-500/20 bg-sky-500/10 text-sky-500">
                            <Icon className="h-3 w-3" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-[0.65rem] font-bold uppercase tracking-wider text-slate-500">{label}</p>
                            <p className="truncate text-[0.85rem] font-semibold text-[#0B1D3A]">{value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {fees && (
                <div className="mx-7 mb-[18px] flex items-center justify-between rounded-xl border border-[#F96B4B]/20 bg-gradient-to-br from-[#F96B4B]/[0.07] to-sky-500/[0.07] px-[18px] py-3.5">
                    <div>
                        <p className="mb-0.5 text-[0.67rem] font-bold uppercase tracking-wider text-slate-500">
                            Amount to Pay
                        </p>
                        <p className={`${playfair.className} text-[1.8rem] leading-none text-[#F96B4B]`}>₹{fees}</p>
                    </div>
                    <span className="rounded-full border border-[#F96B4B]/20 bg-[#F96B4B]/10 px-3.5 py-1 text-[0.75rem] font-bold text-[#F96B4B]">
                        {payment === "Cash" ? "Pay at clinic" : "Pay online"}
                    </span>
                </div>
            )}

            <div className="flex gap-3 px-7 pb-6">
                <button type="button" onClick={onCancel} disabled={loading} className={`${ghostBtn} flex-1 py-[13px] text-[0.92rem]`}>
                    Cancel
                </button>
                <button type="button" onClick={onConfirm} disabled={loading} className={`${primaryBtn} flex-1 py-[13px] text-[0.92rem]`}>
                    {loading ? (
                        <><Loader2 className="h-4 w-4 animate-spin" /> Booking…</>
                    ) : (
                        <><CalendarCheck className="h-4 w-4" /> Confirm Booking</>
                    )}
                </button>
            </div>
        </Modal>
    );
}

function AlertModal({ open, message, onClose }) {
    if (!open) return null;
    return (
        <Modal onClose={onClose} maxW="max-w-[380px]">
            <div className="px-7 pb-6 pt-7 text-center">
                <div className="mx-auto mb-3.5 grid h-[52px] w-[52px] place-items-center rounded-full border-2 border-red-500/20 bg-red-500/[0.08] text-red-500">
                    <AlertCircle className="h-5 w-5" />
                </div>
                <p className="mb-5 text-[0.95rem] font-semibold leading-normal text-[#0B1D3A]">{message}</p>
                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full bg-red-500 px-8 py-2.5 text-[0.88rem] font-bold text-white transition hover:opacity-90"
                >
                    OK
                </button>
            </div>
        </Modal>
    );
}

const LOGIN_COUNTDOWN = 50;

function LoginPromptModal({ open, onClose, onLogin }) {
    if (!open) return null;
    return <LoginPromptModalInner onClose={onClose} onLogin={onLogin} />;
}

function LoginPromptModalInner({ onClose, onLogin }) {
    const [countdown, setCountdown] = useState(LOGIN_COUNTDOWN);
    const onLoginRef = useRef(onLogin);

    useEffect(() => {
        onLoginRef.current = onLogin;
    }, [onLogin]);

    useEffect(() => {
        const id = setInterval(() => setCountdown((c) => Math.max(c - 1, 0)), 1000);
        return () => clearInterval(id);
    }, []);

    // Redirect once the timer hits zero
    useEffect(() => {
        if (countdown === 0 && onLoginRef.current) onLoginRef.current();
    }, [countdown]);

    const radius = 20;
    const circ = 2 * Math.PI * radius;
    const offset = circ - (countdown / LOGIN_COUNTDOWN) * circ;

    return (
        <Modal onClose={onClose} maxW="max-w-[420px]">
            <ModalHeader eyebrow="Authentication Required" title="Please log in first" onClose={onClose} />

            <div className="px-7 pb-2.5 pt-7 text-center">
                <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full border-2 border-sky-500/20 bg-sky-500/10 text-sky-500">
                    <Lock className="h-6 w-6" />
                </div>
                <p className="mb-1.5 font-bold text-[#0B1D3A]">You&apos;re not logged in</p>
                <p className="mb-6 text-[0.85rem] leading-relaxed text-slate-500">
                    You need an account to book a nurse.
                    <br />
                    Log in to continue with your booking.
                </p>

                <div className="mb-6 flex flex-col items-center gap-1.5">
                    <svg width="52" height="52" viewBox="0 0 52 52">
                        <circle cx="26" cy="26" r={radius} fill="none" stroke="rgba(14,165,201,0.18)" strokeWidth="3" />
                        <circle
                            cx="26" cy="26" r={radius} fill="none" stroke="#0EA5C9" strokeWidth="3"
                            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
                            transform="rotate(-90 26 26)" style={{ transition: "stroke-dashoffset 1s linear" }}
                        />
                        <text x="26" y="31" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B1D3A">
                            {countdown}
                        </text>
                    </svg>
                    <p className="text-[0.75rem] text-slate-500">
                        Redirecting to login in <strong className="text-sky-500">{countdown}s</strong>
                    </p>
                </div>
            </div>

            <div className="flex gap-3 px-7 pb-6">
                <button type="button" onClick={onClose} className={`${ghostBtn} flex-1 py-[13px] text-[0.92rem]`}>
                    Stay here
                </button>
                <button type="button" onClick={onLogin} className={`${primaryBtn} flex-1 py-[13px] text-[0.92rem]`}>
                    <LogIn className="h-4 w-4" /> Go to Login
                </button>
            </div>
        </Modal>
    );
}

function ReviewSection() {
    if (REVIEW_ENABLED) return null;
    return (
        <div className="mx-auto max-w-[1040px] px-5 pb-20">
            <div className="mb-7 text-center">
                <div className={tag}>Reviews</div>
                <h2 className="text-[1.7rem] font-bold text-[#0B1D3A]">Patient Reviews</h2>
            </div>

            <div className="relative overflow-hidden rounded-[20px] border border-sky-500/10">
                <div className="pointer-events-none flex gap-4 overflow-hidden bg-white p-7 blur-[3px]">
                    {[5, 4, 3].map((s) => (
                        <div key={s} className="min-w-[180px] flex-1 rounded-2xl bg-[#F0F8FC] p-5">
                            <div className="mb-3 flex items-center gap-2.5">
                                <div className="h-[38px] w-[38px] rounded-full bg-sky-500/10" />
                                <div>
                                    <div className="mb-1.5 h-[9px] w-20 rounded-md bg-sky-500/20" />
                                    <div className="flex gap-0.5 text-[13px]">
                                        {[1, 2, 3, 4, 5].map((i) => (
                                            <span key={i} className={i <= s ? "text-amber-500" : "text-gray-300"}>★</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="mb-2 h-[9px] rounded-md bg-sky-500/20" />
                            <div className="h-[9px] w-[70%] rounded-md bg-sky-500/[0.07]" />
                        </div>
                    ))}
                </div>

                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[rgba(240,248,252,0.88)] backdrop-blur-[2px]">
                    <div className="grid h-[52px] w-[52px] place-items-center rounded-full border-2 border-sky-500/20 bg-sky-500/10 text-sky-500">
                        <Lock className="h-5 w-5" />
                    </div>
                    <p className="text-[1.05rem] font-bold text-[#0B1D3A]">Reviews Coming Soon</p>
                    <p className="max-w-[260px] text-center text-[0.82rem] text-slate-500">
                        We&apos;re building the review system. Check back later.
                    </p>
                </div>
            </div>
        </div>
    );
}

/* ───────────── page ───────────── */

export default function NurseDetailPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const _id = params?.id || params?._id || searchParams?.get("id") || searchParams?.get("_id");
    const router = useRouter();
    const dispatch = useDispatch();

    const NurseStateData = useSelector((s) => s.NurseStateData) || [];
    const NurseAppointmentStateData =
        useSelector((s) => s.NurseAppointmentStateData) || [];

    const [fetchedNurse, setFetchedNurse] = useState(null);
    const [fetchDone, setFetchDone] = useState(false);

    const [reservationDate, setDate] = useState("");
    const [dateError, setDateError] = useState("");
    const [paymentMode, setPaymentMode] = useState("Cash");
    const [userdata, setUserData] = useState({ name: "", email: "" });
    const [showConfirm, setShowConfirm] = useState(false);
    const [booking, setBooking] = useState(false);
    const [showLoginPrompt, setShowLoginPrompt] = useState(false);
    const [alertModal, setAlertModal] = useState({ open: false, message: "" });

    const showAlert = (message) => setAlertModal({ open: true, message });

    // Booking window: today … today + 7 days (local dates)
    const { today, maxDate } = useMemo(() => {
        const t = new Date();
        const m = new Date();
        m.setDate(m.getDate() + 7);
        return { today: toLocalISO(t), maxDate: toLocalISO(m) };
    }, []);

    /* ── data ── */
    useEffect(() => {
        dispatch(getNurse());
        dispatch(getNurseAppointment());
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

    // Direct fetch by ID so cold page-loads work before Redux populates
    useEffect(() => {
        if (!_id) return;
        let alive = true;
        (async () => {
            try {
                const res = await fetch(`${BACKEND}/api/nurse/${_id}`);
                const json = await res.json();
                if (alive && json.result === "Done" && json.data) {
                    setFetchedNurse(json.data);
                }
            } catch {
                /* fall back to Redux */
            } finally {
                if (alive) setFetchDone(true);
            }
        })();
        return () => { alive = false; };
    }, [_id]);

    const data = useMemo(
        () => fetchedNurse || NurseStateData.find((x) => x._id === _id) || null,
        [fetchedNurse, NurseStateData, _id]
    );

    const relatedNurses = useMemo(() => {
        if (!data?.departments?.length) return [];
        return NurseStateData.filter(
            (x) =>
                x._id !== _id &&
                x.active &&
                x.departments?.some((d) => data.departments.includes(d))
        );
    }, [NurseStateData, data, _id]);

    const loading = !data && !fetchDone && NurseStateData.length === 0;
    const notFound = !data && fetchDone;

    /* ── handlers ── */
    function handleDateChange(e) {
        const d = e.target.value;
        if (!d) {
            setDate("");
            return;
        }
        if (d < today || d > maxDate) {
            showAlert("Please select a date within the next 7 days.");
            setDate("");
            return;
        }
        setDate(d);
        setDateError("");
    }

    function handleSubmit(e) {
        e.preventDefault();
        if (!reservationDate) {
            setDateError("Reservation date is required");
            return;
        }
        if (!localStorage.getItem("login")) {
            setShowLoginPrompt(true);
            return;
        }
        const userId = localStorage.getItem("userid");
        const sameDay = (x) => (x.date ? toLocalISO(new Date(x.date)) : "") === reservationDate;
        const sameNurse = (x) => (x.nurse?._id || x.nurse) === _id;

        if (NurseAppointmentStateData.some((x) => (x.user?._id || x.user) === userId && sameNurse(x) && sameDay(x))) {
            showAlert("You have already booked this nurse on the selected date.");
            return;
        }
        if (NurseAppointmentStateData.some((x) => sameNurse(x) && sameDay(x))) {
            showAlert(
                `This nurse is fully booked on ${longDate(reservationDate, {
                    weekday: "long", day: "numeric", month: "long",
                })}. Please choose another date.`
            );
            return;
        }
        setShowConfirm(true);
    }

    async function handleConfirmBooking() {
        setBooking(true);
        try {
            const res = await fetch(`${BACKEND}/api/nurseAppointment`, {
                method: "POST",
                headers: {
                    "content-type": "application/json",
                    authorization: localStorage.getItem("token") || "",
                },
                body: JSON.stringify({
                    user: localStorage.getItem("userid"),
                    nurse: _id,
                    hospital: data.hospital?._id || data.hospital || undefined,
                    date: reservationDate,
                    fees: data.fees,
                    appointmentStatus: true,
                    paymentStatus: "Pending",
                    paymentMode,
                }),
            });
            const json = await res.json();
            if (!res.ok || json.result === "Fail") {
                throw new Error(
                    typeof json.reason === "object"
                        ? Object.values(json.reason).join(", ")
                        : json.reason || json.message || "Booking failed"
                );
            }
            const newId = json?.data?._id || json?._id;
            await dispatch(getNurseAppointment());
            router.push(`/confirmation/nurse/${newId}`);
        } catch (err) {
            setShowConfirm(false);
            showAlert(err?.message && err.message !== "Failed to fetch" ? err.message : "Something went wrong. Please try again.");
        } finally {
            setBooking(false);
        }
    }

    /* ── loading / not found ── */
    const shell = `${dmSans.className} min-h-screen w-full overflow-x-hidden bg-[#F0F8FC]`;

    if (loading) {
        return (
            <div className={shell}>
                <div className="grid min-h-[80vh] place-items-center p-10 text-center">
                    <div>
                        <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-sky-500" />
                        <h5 className="text-lg font-bold text-[#0B1D3A]">Loading Nurse Profile...</h5>
                    </div>
                </div>
            </div>
        );
    }

    if (notFound) {
        return (
            <div className={shell}>
                <div className="grid min-h-[80vh] place-items-center px-5 py-10">
                    <div className={`${card} max-w-[460px] p-10 text-center`}>
                        <div className="mx-auto mb-5 grid h-[70px] w-[70px] place-items-center rounded-full bg-red-100 text-red-500">
                            <UserX className="h-8 w-8" />
                        </div>
                        <h4 className="mb-2 text-xl font-bold text-[#0B1D3A]">Nurse Profile Not Available</h4>
                        <p className="mb-6 text-sm text-slate-500">
                            The profile may have been updated or the link is invalid.
                        </p>
                        <Link href="/nurses" className={`${primaryBtn} inline-flex px-6 py-2.5 text-sm`}>
                            Browse All Nurses
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    /* ── main render ── */
    const deptLabel = data.departments?.length > 0 ? data.departments.join(", ") : "";
    const cleanPic = typeof data.pic === "string" ? data.pic.trim().replace(/\\/g, "/").replace(/^\/+/, "") : "";
    const picUrl = cleanPic
        ? (/^(https?:|data:|blob:)/i.test(cleanPic) ? cleanPic : `${BACKEND.replace(/\/+$/, "")}/${cleanPic}`)
        : "";
    const pill =
        "inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[0.7rem] font-semibold text-white/90 sm:px-[13px] sm:py-[5px] sm:text-[0.76rem]";
    const crumb = "text-[0.78rem] text-white/45 hover:text-white/80";

    return (
        <div className={shell}>
            {/* ══ HERO ══ */}
            <div className="bg-gradient-to-br from-[#0B1D3A] to-[#1a3a5c] pt-8 sm:pt-12">
                <div className="mx-auto max-w-[1200px] px-6">
                    <nav className="mb-7 flex flex-wrap items-center gap-1.5">
                        <Link href="/" className={crumb}>Home</Link>
                        <span className="text-[0.78rem] text-white/30">/</span>
                        <Link href="/nurses" className={crumb}>Nurses</Link>
                        <span className="text-[0.78rem] text-white/30">/</span>
                        <span className="text-[0.78rem] font-semibold text-sky-500">{data.name || "Profile"}</span>
                    </nav>

                    <div className="flex flex-col items-start gap-3.5 sm:flex-row sm:items-end sm:gap-6">
                        <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl border-[3px] border-sky-500/40 shadow-[0_8px_32px_rgba(0,0,0,0.3)] sm:h-[120px] sm:w-[120px] sm:rounded-[20px]">
                            {picUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={picUrl}
                                    alt={data.name}
                                    className="h-full w-full object-cover"
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=500&auto=format&fit=crop&q=80";
                                    }}
                                />
                            ) : (
                                <div className="grid h-full w-full place-items-center bg-sky-500/10 text-sky-500">
                                    <UserRound className="h-10 w-10" />
                                </div>
                            )}
                        </div>

                        <div className="min-w-0 flex-1 pb-5 sm:pb-7">
                            {deptLabel && (
                                <div className="mb-2.5 inline-flex items-center rounded-full border border-sky-500/30 bg-sky-500/15 px-3.5 py-[3px]">
                                    <span className="text-[0.72rem] font-bold uppercase tracking-[0.08em] text-sky-500">
                                        {deptLabel}
                                    </span>
                                </div>
                            )}
                            <h1 className={`${playfair.className} mb-3.5 text-[1.5rem] leading-tight text-white sm:text-[2.2rem]`}>
                                {data.name}
                            </h1>
                            <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                {data.experience && (
                                    <span className={pill}>
                                        <Briefcase className="h-3 w-3 text-sky-500" /> {data.experience} yrs experience
                                    </span>
                                )}
                                {data.fees && (
                                    <span className={`${pill} !border-[#F96B4B]/25 !bg-[#F96B4B]/15 !text-[#f9a98e]`}>
                                        <IndianRupee className="h-3 w-3 text-[#F96B4B]" /> ₹{data.fees} per visit
                                    </span>
                                )}
                                {data.gender && (
                                    <span className={pill}>
                                        <Users className="h-3 w-3 text-sky-500" /> {data.gender}
                                    </span>
                                )}
                                {data.availableTime && (
                                    <span className={pill}>
                                        <Clock className="h-3 w-3 text-sky-500" /> {data.availableTime}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <svg viewBox="0 0 1440 40" fill="none" className="-mt-px block h-auto w-full">
                    <path d="M0 40 C360 0 1080 0 1440 40 L1440 40 L0 40 Z" fill="#F0F8FC" />
                </svg>
            </div>

            {/* ══ BODY ══ */}
            <div className="px-3.5 pb-16 pt-6 sm:px-6 sm:pb-20 sm:pt-10">
                <div className="mx-auto max-w-[1200px]">
                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 items-start gap-4 md:gap-5 lg:grid-cols-2 lg:gap-7">
                            {/* LEFT: profile */}
                            <div className="flex min-w-0 flex-col gap-5">
                                {picUrl && (
                                    <div className={`${card} overflow-hidden`}>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={picUrl}
                                            alt={data.name}
                                            className="block h-[280px] w-full object-cover"
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=500&auto=format&fit=crop&q=80";
                                            }}
                                        />
                                        {data.availableDays?.length > 0 && (
                                            <div className="border-t border-sky-500/20 px-5 py-4">
                                                <p className="mb-2.5 text-[0.7rem] font-bold uppercase tracking-[0.07em] text-slate-500">
                                                    Available Days
                                                </p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {WEEK.map((day) => {
                                                        const active = data.availableDays.some((d) =>
                                                            d.toLowerCase().startsWith(day.toLowerCase())
                                                        );
                                                        return (
                                                            <span
                                                                key={day}
                                                                className={`rounded-lg border px-2.5 py-[5px] text-[0.72rem] font-bold ${active
                                                                    ? "border-sky-500 bg-sky-500 text-white"
                                                                    : "border-transparent bg-[#0B1D3A]/5 text-[#0B1D3A]/25"
                                                                    }`}
                                                            >
                                                                {day}
                                                            </span>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div className={`${card} p-5 sm:p-6`}>
                                    <h6 className="mb-1 text-[0.95rem] font-bold text-[#0B1D3A]">About the Nurse</h6>
                                    <p className="mb-3.5 text-[0.75rem] text-slate-500">Credentials &amp; professional details</p>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                        <InfoCell Icon={Mail} label="Email" value={data.email} fullWidth />
                                        <InfoCell Icon={Phone} label="Phone" value={data.phone} />
                                        <InfoCell Icon={Users} label="Gender" value={data.gender} />
                                        <InfoCell Icon={GraduationCap} label="Qualification" value={data.qualification} fullWidth />
                                        <InfoCell Icon={History} label="Experience" value={data.experience ? `${data.experience} yrs` : null} />
                                        <InfoCell Icon={IndianRupee} label="Fees" value={data.fees ? `₹${data.fees}` : null} highlight />
                                        <InfoCell Icon={Building2} label="Hospital" value={data.hospital?.name} fullWidth />
                                    </div>
                                </div>
                            </div>

                            {/* RIGHT: booking */}
                            <div className={`${card} min-w-0 p-5 sm:p-8`}>
                                <div className="mb-5 sm:mb-7">
                                    <div className={tag}>Book Nurse</div>
                                    <h2 className="mt-1 text-[1.2rem] font-bold text-[#0B1D3A] sm:text-[1.5rem]">
                                        Schedule a Visit
                                    </h2>
                                    <p className="mt-1.5 text-[0.85rem] text-slate-500">
                                        Fill in the details below to confirm your booking with {data.name}.
                                    </p>
                                </div>

                                {/* patient */}
                                <div className="mb-7 rounded-[14px] border border-sky-500/20 bg-[#F0F8FC] px-5 py-4">
                                    <p className="mb-3 text-[0.7rem] font-bold uppercase tracking-[0.07em] text-slate-500">
                                        Patient Details
                                    </p>
                                    <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                                        {[
                                            [User, "Name", userdata.name],
                                            [Mail, "Email", userdata.email],
                                        ].map(([Icon, label, value]) => (
                                            <div key={label} className="flex min-w-0 items-center gap-2.5 py-2">
                                                <div className="grid h-[34px] w-[34px] flex-shrink-0 place-items-center rounded-full border border-sky-500/20 bg-sky-500/10 text-sky-500">
                                                    <Icon className="h-3 w-3" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[0.67rem] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                                                    <p className="truncate text-[0.88rem] font-semibold text-[#0B1D3A]">{value || "—"}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* date + payment */}
                                <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
                                    <div className="mb-4">
                                        <label className={labelCls}>
                                            Appointment Date <span className="text-[#F96B4B]">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            min={today}
                                            max={maxDate}
                                            value={reservationDate}
                                            onChange={handleDateChange}
                                            className={`${inputCls} ${dateError ? "border-red-500" : "border-sky-500/20"}`}
                                        />
                                        {dateError && (
                                            <p className="mt-1.5 flex items-center gap-1.5 text-[0.76rem] text-red-500">
                                                <AlertCircle className="h-3.5 w-3.5" />
                                                {dateError}
                                            </p>
                                        )}
                                        {reservationDate && (
                                            <p className="mt-1.5 flex items-center gap-1.5 text-[0.8rem] font-semibold text-sky-500">
                                                <CalendarCheck className="h-3.5 w-3.5" />
                                                {longDate(reservationDate, { weekday: "long", month: "long", day: "numeric" })}
                                            </p>
                                        )}
                                    </div>

                                    <div className="mb-4">
                                        <label className={labelCls}>Payment Mode</label>
                                        <select
                                            value={paymentMode}
                                            onChange={(e) => setPaymentMode(e.target.value)}
                                            className={`${inputCls} border-sky-500/20`}
                                        >
                                            <option value="Cash">Cash</option>
                                            <option value="Net Banking">UPI / Net Banking / Card</option>
                                        </select>
                                    </div>
                                </div>

                                {/* summary */}
                                {data.fees && (
                                    <div className="mb-6 overflow-hidden rounded-[14px] border border-sky-500/20">
                                        <div className="border-b border-sky-500/20 bg-sky-500/5 px-4 py-2">
                                            <p className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-slate-500">
                                                Booking Summary
                                            </p>
                                        </div>
                                        <div className="grid grid-cols-1 bg-white sm:grid-cols-2">
                                            {[
                                                { label: "Visit Fee", value: `₹${data.fees}`, Icon: IndianRupee, accent: "text-[#F96B4B]" },
                                                { label: "Payment", value: paymentMode === "Cash" ? "Cash" : "Online", Icon: CreditCard, accent: "text-sky-500" },
                                            ].map(({ label, value, Icon, accent }, i) => (
                                                <div
                                                    key={label}
                                                    className={`flex flex-col gap-1.5 px-4 py-3.5 ${i === 0
                                                        ? "border-b border-sky-500/20 sm:border-b-0 sm:border-r"
                                                        : ""
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-1.5">
                                                        <Icon className={`h-3 w-3 ${accent}`} />
                                                        <p className="text-[0.67rem] font-bold uppercase tracking-wider text-slate-500">{label}</p>
                                                    </div>
                                                    <p className="text-[0.95rem] font-bold text-[#0B1D3A]">{value}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <button type="submit" className={`${primaryBtn} w-full py-[13px] text-[0.88rem] sm:py-3.5 sm:text-[0.95rem]`}>
                                    <CalendarCheck className="h-4 w-4" />
                                    Confirm Booking
                                </button>

                                <p className="mt-3.5 flex items-center justify-center gap-1.5 text-[0.75rem] text-slate-500">
                                    <ShieldCheck className="h-3.5 w-3.5 text-sky-500" />
                                    Your booking is secure and confirmed instantly
                                </p>
                            </div>
                        </div>
                    </form>
                </div>
            </div>

            {/* ══ REVIEWS ══ */}
            <div className="pt-5">
                <ReviewSection />
            </div>

            {/* ══ RELATED NURSES ══ */}
            {relatedNurses.length > 0 && (
                <div className="border-t border-sky-500/10 bg-white pb-16 pt-8">
                    <div className="mx-auto max-w-[1200px] px-6">
                        <h4 className="mb-4 text-xl font-bold text-[#0B1D3A]">Other Related Nurses</h4>
                        <div className="-mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-3 sm:gap-4 [-webkit-overflow-scrolling:touch] [scrollbar-width:thin]">
                            {relatedNurses.slice(0, 10).map((item) => (
                                <div
                                    key={item._id}
                                    className="w-[170px] flex-none snap-start sm:w-[230px] lg:w-[250px]"
                                >
                                    <NurseCard item={item} href={`/nurse/${item._id}`} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ══ MODALS ══ */}
            <LoginPromptModal
                open={showLoginPrompt}
                onClose={() => setShowLoginPrompt(false)}
                onLogin={() => {
                    setShowLoginPrompt(false);
                    router.push("/login");
                }}
            />

            <ConfirmModal
                open={showConfirm}
                loading={booking}
                onCancel={() => setShowConfirm(false)}
                onConfirm={handleConfirmBooking}
                booking={{
                    nurseName: data.name,
                    nursePic: picUrl,
                    departments: deptLabel,
                    hospital: data.hospital?.name || "",
                    date: reservationDate,
                    payment: paymentMode,
                    fees: data.fees,
                }}
            />

            <AlertModal
                open={alertModal.open}
                message={alertModal.message}
                onClose={() => setAlertModal({ open: false, message: "" })}
            />
        </div>
    );
}