"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Activity,
    HeartPulse,
    Thermometer,
    Droplets,
    Wind,
    Scale,
    Plus,
    Trash2,
    LogIn,
    ShieldCheck,
    Clock,
    Stethoscope,
    Radio,
    X,
    CheckCircle2,
} from "lucide-react";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_SERVER;

const DEFAULT_READINGS = [
    {
        id: "seed-1",
        recordedAt: "Today, 09:15 AM",
        heartRate: 74,
        systolic: 118,
        diastolic: 78,
        spo2: 99,
        temperature: 98.4,
        glucose: 96,
        weight: 68,
        heightCm: 172,
        note: "Morning resting check",
    },
    {
        id: "seed-2",
        recordedAt: "Yesterday, 08:30 PM",
        heartRate: 78,
        systolic: 120,
        diastolic: 80,
        spo2: 98,
        temperature: 98.6,
        glucose: 108,
        weight: 68.2,
        heightCm: 172,
        note: "Post-dinner reading",
    },
];

function getStatus(metric, value) {
    if (metric === "hr") {
        if (value >= 60 && value <= 100) return { label: "Normal", cls: "bg-emerald-50 text-emerald-700" };
        return { label: value > 100 ? "Elevated" : "Low", cls: "bg-amber-50 text-amber-700" };
    }
    if (metric === "bp") {
        if (value.systolic < 120 && value.diastolic < 80) return { label: "Optimal", cls: "bg-emerald-50 text-emerald-700" };
        if (value.systolic <= 139 && value.diastolic <= 89) return { label: "Elevated", cls: "bg-amber-50 text-amber-700" };
        return { label: "High", cls: "bg-red-50 text-red-700" };
    }
    if (metric === "spo2") {
        if (value >= 95) return { label: "Normal", cls: "bg-emerald-50 text-emerald-700" };
        return { label: "Low", cls: "bg-red-50 text-red-700" };
    }
    if (metric === "temp") {
        if (value >= 97 && value <= 99.5) return { label: "Normal", cls: "bg-emerald-50 text-emerald-700" };
        return { label: "Fever", cls: "bg-amber-50 text-amber-700" };
    }
    if (metric === "glucose") {
        if (value >= 70 && value <= 140) return { label: "Normal", cls: "bg-emerald-50 text-emerald-700" };
        return { label: "Monitor", cls: "bg-amber-50 text-amber-700" };
    }
    return { label: "Recorded", cls: "bg-sky-50 text-sky-700" };
}

export default function VitalsPage() {
    const [userId, setUserId] = useState(null);
    const [user, setUser] = useState(null);
    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [toast, setToast] = useState("");

    const [form, setForm] = useState({
        heartRate: 74,
        systolic: 118,
        diastolic: 78,
        spo2: 99,
        temperature: 98.4,
        glucose: 96,
        weight: 68,
        heightCm: 172,
        note: "",
    });

    const loadForUser = () => {
        if (typeof window === "undefined") return;
        const uid = localStorage.getItem("userid");
        setUserId(uid || null);

        if (!uid) {
            setUser(null);
            setReadings([]);
            setLoading(false);
            return;
        }

        const storageKey = `hc_user_vitals_${uid}`;
        try {
            const raw = localStorage.getItem(storageKey);
            if (raw) {
                const parsed = JSON.parse(raw);
                setReadings(Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_READINGS);
            } else {
                localStorage.setItem(storageKey, JSON.stringify(DEFAULT_READINGS));
                setReadings(DEFAULT_READINGS);
            }
        } catch {
            setReadings(DEFAULT_READINGS);
        }

        if (BACKEND) {
            fetch(`${BACKEND}/api/user/${uid}`, {
                headers: {
                    "Content-Type": "application/json",
                    authorization: localStorage.getItem("token") || "",
                },
            })
                .then((r) => r.json())
                .then((res) => setUser(res?.data || res))
                .catch(() => {})
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadForUser();
        const onStorage = () => loadForUser();
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    const latest = readings[0] || DEFAULT_READINGS[0];

    const bmi = useMemo(() => {
        const w = Number(latest.weight) || 0;
        const h = (Number(latest.heightCm) || 170) / 100;
        if (!w || !h) return "—";
        return (w / (h * h)).toFixed(1);
    }, [latest]);

    const saveReadings = (next) => {
        setReadings(next);
        if (userId && typeof window !== "undefined") {
            localStorage.setItem(`hc_user_vitals_${userId}`, JSON.stringify(next));
        }
    };

    const handleAddReading = (e) => {
        e.preventDefault();
        const entry = {
            id: `vital-${Date.now()}`,
            recordedAt: new Date().toLocaleString([], {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            }),
            heartRate: Number(form.heartRate) || 72,
            systolic: Number(form.systolic) || 120,
            diastolic: Number(form.diastolic) || 80,
            spo2: Number(form.spo2) || 98,
            temperature: Number(form.temperature) || 98.6,
            glucose: Number(form.glucose) || 95,
            weight: Number(form.weight) || 68,
            heightCm: Number(form.heightCm) || 170,
            note: form.note.trim() || "Manual check-in",
        };
        saveReadings([entry, ...readings]);
        setModalOpen(false);
        setForm((prev) => ({ ...prev, note: "" }));
        setToast("Vitals reading saved");
        setTimeout(() => setToast(""), 3000);
    };

    const handleDelete = (id) => {
        saveReadings(readings.filter((r) => r.id !== id));
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-8">
                <div className="mx-auto max-w-6xl space-y-4">
                    <div className="h-32 animate-pulse rounded-3xl bg-white" />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="h-36 animate-pulse rounded-2xl bg-white" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (!userId) {
        return (
            <div className="min-h-[80vh] bg-slate-50 px-4 py-16">
                <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sky-50 text-[#06A3DA]">
                        <Activity className="h-8 w-8" />
                    </div>
                    <h1 className="text-xl font-extrabold text-[#0B1F3F]">
                        Sign In to View Your Vitals
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Your personal health vitals, blood pressure, SpO₂, and check-in history are private to your account.
                    </p>
                    <button
                        type="button"
                        onClick={() => window.dispatchEvent(new CustomEvent("open-login-modal"))}
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#06A3DA] to-[#0484B8] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#06A3DA]/25 transition hover:opacity-95"
                    >
                        <LogIn className="h-4 w-4" />
                        <span>Sign In / Register</span>
                    </button>
                </div>
            </div>
        );
    }

    const displayName = user?.name || (typeof window !== "undefined" ? localStorage.getItem("name") : "") || "Patient";

    const vitalCards = [
        {
            title: "Heart Rate",
            value: `${latest.heartRate}`,
            unit: "BPM",
            icon: HeartPulse,
            color: "text-rose-600",
            bg: "bg-rose-50",
            status: getStatus("hr", latest.heartRate),
        },
        {
            title: "Blood Pressure",
            value: `${latest.systolic}/${latest.diastolic}`,
            unit: "mmHg",
            icon: Activity,
            color: "text-[#06A3DA]",
            bg: "bg-sky-50",
            status: getStatus("bp", latest),
        },
        {
            title: "Oxygen (SpO₂)",
            value: `${latest.spo2}%`,
            unit: "Saturation",
            icon: Wind,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
            status: getStatus("spo2", latest.spo2),
        },
        {
            title: "Body Temperature",
            value: `${latest.temperature}°F`,
            unit: "Oral",
            icon: Thermometer,
            color: "text-amber-600",
            bg: "bg-amber-50",
            status: getStatus("temp", latest.temperature),
        },
        {
            title: "Blood Glucose",
            value: `${latest.glucose}`,
            unit: "mg/dL",
            icon: Droplets,
            color: "text-violet-600",
            bg: "bg-violet-50",
            status: getStatus("glucose", latest.glucose),
        },
        {
            title: "BMI & Weight",
            value: `${bmi}`,
            unit: `${latest.weight} kg • ${latest.heightCm} cm`,
            icon: Scale,
            color: "text-teal-600",
            bg: "bg-teal-50",
            status: getStatus("bmi", bmi),
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50 pb-16">
            {toast && (
                <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#0B1F3F] px-4 py-3 text-sm font-semibold text-white shadow-xl">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>{toast}</span>
                </div>
            )}

            {/* Header */}
            <div className="bg-gradient-to-r from-[#091e3e] via-[#0c2b5c] to-[#091e3e] px-4 py-8 text-white sm:px-8">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
                            <ShieldCheck className="h-4 w-4" />
                            Personal Health Record
                        </p>
                        <h1 className="text-2xl font-extrabold sm:text-3xl">
                            {displayName}&apos;s Vitals
                        </h1>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300 sm:text-sm">
                            <Clock className="h-3.5 w-3.5 text-cyan-300" />
                            Last recorded: {latest.recordedAt}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href="/my-health"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20 no-underline"
                        >
                            <Radio className="h-4 w-4 text-emerald-300" />
                            <span>Live IoT Telemetry</span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => setModalOpen(true)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#06A3DA] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#06A3DA]/30 transition hover:bg-[#0484B8] cursor-pointer"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Log Vitals</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Vital Cards Grid */}
            <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {vitalCards.map((card) => {
                        const Icon = card.icon;
                        return (
                            <div
                                key={card.title}
                                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-[#06A3DA]/40 hover:shadow-md"
                            >
                                <div className="flex items-center justify-between">
                                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.bg} ${card.color}`}>
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${card.status.cls}`}>
                                        {card.status.label}
                                    </span>
                                </div>
                                <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                                    {card.title}
                                </p>
                                <div className="mt-1 flex items-baseline gap-2">
                                    <span className="text-2xl font-black text-[#0B1F3F]">{card.value}</span>
                                    <span className="text-xs font-medium text-slate-500">{card.unit}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* History Table */}
                <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                        <div>
                            <h2 className="text-base font-extrabold text-[#0B1F3F]">Vitals History</h2>
                            <p className="text-xs text-slate-500">Your recent logged readings</p>
                        </div>
                        <Link
                            href="/doctors"
                            className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3.5 py-1.5 text-xs font-bold text-[#0484B8] hover:bg-sky-100 no-underline"
                        >
                            <Stethoscope className="h-3.5 w-3.5" />
                            <span>Share with Doctor</span>
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[680px] text-left text-xs">
                            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-5 py-3">Date &amp; Time</th>
                                    <th className="px-4 py-3">Heart Rate</th>
                                    <th className="px-4 py-3">BP (mmHg)</th>
                                    <th className="px-4 py-3">SpO₂</th>
                                    <th className="px-4 py-3">Temp</th>
                                    <th className="px-4 py-3">Glucose</th>
                                    <th className="px-4 py-3">Notes</th>
                                    <th className="px-4 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-700">
                                {readings.map((r) => (
                                    <tr key={r.id} className="hover:bg-slate-50/60">
                                        <td className="px-5 py-3.5 font-semibold text-[#0B1F3F]">{r.recordedAt}</td>
                                        <td className="px-4 py-3.5">{r.heartRate} bpm</td>
                                        <td className="px-4 py-3.5">{r.systolic}/{r.diastolic}</td>
                                        <td className="px-4 py-3.5">{r.spo2}%</td>
                                        <td className="px-4 py-3.5">{r.temperature}°F</td>
                                        <td className="px-4 py-3.5">{r.glucose} mg/dL</td>
                                        <td className="px-4 py-3.5 text-slate-500">{r.note}</td>
                                        <td className="px-4 py-3.5 text-right">
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(r.id)}
                                                aria-label="Delete reading"
                                                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Log Vitals Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between bg-[#091e3e] px-6 py-4 text-white">
                            <h3 className="text-base font-bold">Log New Vitals Reading</h3>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="rounded-full p-1 text-white/80 hover:bg-white/10 hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAddReading} className="grid grid-cols-2 gap-3.5 p-6 text-xs">
                            <div>
                                <label className="mb-1 block font-bold text-slate-600">Heart Rate (BPM)</label>
                                <input
                                    type="number"
                                    value={form.heartRate}
                                    onChange={(e) => setForm({ ...form, heartRate: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#06A3DA]"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-600">SpO₂ (%)</label>
                                <input
                                    type="number"
                                    value={form.spo2}
                                    onChange={(e) => setForm({ ...form, spo2: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#06A3DA]"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-600">Systolic BP</label>
                                <input
                                    type="number"
                                    value={form.systolic}
                                    onChange={(e) => setForm({ ...form, systolic: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#06A3DA]"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-600">Diastolic BP</label>
                                <input
                                    type="number"
                                    value={form.diastolic}
                                    onChange={(e) => setForm({ ...form, diastolic: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#06A3DA]"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-600">Temperature (°F)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    value={form.temperature}
                                    onChange={(e) => setForm({ ...form, temperature: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#06A3DA]"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-600">Glucose (mg/dL)</label>
                                <input
                                    type="number"
                                    value={form.glucose}
                                    onChange={(e) => setForm({ ...form, glucose: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#06A3DA]"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-600">Weight (kg)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    value={form.weight}
                                    onChange={(e) => setForm({ ...form, weight: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#06A3DA]"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-bold text-slate-600">Height (cm)</label>
                                <input
                                    type="number"
                                    value={form.heightCm}
                                    onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#06A3DA]"
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="mb-1 block font-bold text-slate-600">Note (Optional)</label>
                                <input
                                    type="text"
                                    value={form.note}
                                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                                    placeholder="E.g., Fasting morning check"
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#06A3DA]"
                                />
                            </div>
                            <div className="col-span-2 pt-2">
                                <button
                                    type="submit"
                                    className="w-full rounded-xl bg-[#06A3DA] py-3 text-sm font-bold text-white shadow-md hover:bg-[#0484B8]"
                                >
                                    Save Vitals Reading
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
