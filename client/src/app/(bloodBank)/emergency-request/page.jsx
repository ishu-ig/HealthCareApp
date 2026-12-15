"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    AlertTriangle,
    Ambulance,
    Building2,
    CheckCircle2,
    Clock,
    Droplet,
    LocateFixed,
    MapPin,
    Phone,
    Radio,
    Send,
    ShieldAlert,
    Trash2,
} from "lucide-react";
import {
    BLOOD_GROUPS,
    BLOOD_COMPONENTS,
    BLOOD_CENTERS,
    getSavedBloodRequests,
    saveBloodRequest,
} from "@/lib/bloodBankData";

const EMERGENCY_TYPES = [
    "Critical Accident / Trauma",
    "Emergency Surgery",
    "ICU / Maternal Hemorrhage",
    "Dengue / Low Platelets",
    "Thalassemia / Oncology",
];

const URGENCY_LEVELS = [
    { label: "Life-Threatening (<30 min)", badge: "bg-red-600 text-white" },
    { label: "Urgent (Within 2 hrs)", badge: "bg-amber-500 text-white" },
    { label: "Same Day Priority", badge: "bg-sky-600 text-white" },
];

export default function EmergencyRequestPage() {
    const [form, setForm] = useState({
        patientName: "",
        age: "",
        bloodGroup: "O+",
        component: BLOOD_COMPONENTS[0],
        units: 2,
        emergencyType: EMERGENCY_TYPES[0],
        urgency: URGENCY_LEVELS[0].label,
        hospitalName: "",
        location: "",
        phone: "",
    });

    const [locating, setLocating] = useState(false);
    const [submittedEntry, setSubmittedEntry] = useState(null);
    const [requests, setRequests] = useState([]);

    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            setRequests(getSavedBloodRequests());
        });
        return () => cancelAnimationFrame(frame);
    }, []);

    const matchingCenters = useMemo(() => {
        return BLOOD_CENTERS.map((center) => ({
            ...center,
            available: center.stock[form.bloodGroup] || 0,
        }))
            .filter((c) => c.available > 0)
            .sort((a, b) => b.available - a.available);
    }, [form.bloodGroup]);

    const detectLocation = () => {
        if (typeof navigator === "undefined" || !navigator.geolocation) return;
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const coords = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
                setForm((prev) => ({ ...prev, location: `GPS (${coords})` }));
                setLocating(false);
            },
            () => setLocating(false),
            { timeout: 8000 }
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const reqId = `EMG-${Date.now().toString().slice(-5)}`;
        const entry = {
            id: reqId,
            ...form,
            status: "Emergency Broadcast Active",
            createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setRequests(saveBloodRequest(entry));
        setSubmittedEntry(entry);
        setForm((prev) => ({
            ...prev,
            patientName: "",
            age: "",
            hospitalName: "",
            location: "",
            phone: "",
        }));
    };

    const handleDeleteRequest = (id) => {
        const next = requests.filter((r) => r.id !== id);
        setRequests(next);
        if (typeof window !== "undefined") {
            localStorage.setItem("hc_blood_requests", JSON.stringify(next));
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-16">
            {/* Hero Alert Banner */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#7f1d1d] via-[#b91c1c] to-[#991b1b] px-4 py-10 text-white sm:py-12">
                <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
                <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 lg:flex-row">
                    <div className="max-w-2xl text-center lg:text-left">
                        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-100 backdrop-blur-sm">
                            <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-300" />
                            24/7 Rapid Response Blood &amp; Trauma Desk
                        </span>
                        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                            Emergency Blood &amp; SOS Request
                        </h1>
                        <p className="mt-2 text-sm text-rose-100/90 sm:text-base">
                            Broadcast an immediate alert to all nearby NABH blood banks, trauma centers, and verified voluntary donors.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <button
                            type="button"
                            onClick={() => window.dispatchEvent(new CustomEvent("open-sos-modal"))}
                            className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-xs sm:text-sm font-extrabold text-red-700 shadow-lg hover:bg-rose-50 transition cursor-pointer"
                        >
                            <Ambulance className="h-4 w-4" />
                            <span>Dispatch Ambulance SOS</span>
                        </button>
                        <a
                            href="tel:108"
                            className="inline-flex items-center gap-2 rounded-2xl border border-white/35 bg-red-950/50 px-5 py-3 text-xs sm:text-sm font-extrabold text-white hover:bg-red-950/70 transition no-underline"
                        >
                            <Phone className="h-4 w-4" />
                            <span>Call 108 Emergency</span>
                        </a>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 pt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Left: Emergency Request Form */}
                <div className="lg:col-span-7 space-y-6">
                    <div className="rounded-3xl border border-rose-200/80 bg-white p-5 sm:p-8 shadow-xs">
                        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                                <ShieldAlert className="h-6 w-6" />
                            </div>
                            <div>
                                <h2 className="m-0 text-lg sm:text-xl font-extrabold text-slate-900">
                                    Raise Critical Alert
                                </h2>
                                <p className="m-0 text-xs text-slate-500">
                                    Alerts are prioritized for ICU, trauma, and emergency transfusion cases.
                                </p>
                            </div>
                        </div>

                        {submittedEntry && (
                            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 space-y-2">
                                <div className="flex items-center gap-2 font-extrabold text-sm">
                                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                                    <span>Emergency Broadcast Sent — ID: {submittedEntry.id}</span>
                                </div>
                                <p className="m-0 text-emerald-800">
                                    Notified <strong>{matchingCenters.length}</strong> blood banks and active{" "}
                                    <strong>{submittedEntry.bloodGroup}</strong> donors for{" "}
                                    <strong>{submittedEntry.units} unit(s)</strong> of {submittedEntry.component}.
                                </p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            {/* Blood Group Quick Pills */}
                            <div>
                                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
                                    Required Blood Group *
                                </label>
                                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                                    {BLOOD_GROUPS.map((g) => (
                                        <button
                                            key={g}
                                            type="button"
                                            onClick={() => setForm({ ...form, bloodGroup: g })}
                                            className={`rounded-xl py-2.5 text-xs font-black transition cursor-pointer border ${
                                                form.bloodGroup === g
                                                    ? "border-red-600 bg-red-600 text-white shadow-md shadow-red-600/25"
                                                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-red-300"
                                            }`}
                                        >
                                            {g}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                        Patient Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={form.patientName}
                                        onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                                        placeholder="Enter patient name"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                        Patient Age *
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="120"
                                        required
                                        value={form.age}
                                        onChange={(e) => setForm({ ...form, age: e.target.value })}
                                        placeholder="e.g. 42"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                        Emergency Category *
                                    </label>
                                    <select
                                        value={form.emergencyType}
                                        onChange={(e) => setForm({ ...form, emergencyType: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-red-500 focus:bg-white"
                                    >
                                        {EMERGENCY_TYPES.map((t) => (
                                            <option key={t} value={t}>{t}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                        Urgency Level *
                                    </label>
                                    <select
                                        value={form.urgency}
                                        onChange={(e) => setForm({ ...form, urgency: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-red-500 focus:bg-white"
                                    >
                                        {URGENCY_LEVELS.map((u) => (
                                            <option key={u.label} value={u.label}>{u.label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                        Blood Component *
                                    </label>
                                    <select
                                        value={form.component}
                                        onChange={(e) => setForm({ ...form, component: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-red-500 focus:bg-white"
                                    >
                                        {BLOOD_COMPONENTS.map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                        Units Needed *
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="12"
                                        required
                                        value={form.units}
                                        onChange={(e) => setForm({ ...form, units: Number(e.target.value) })}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                        Admitted Hospital *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={form.hospitalName}
                                        onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
                                        placeholder="Hospital / ICU Ward"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                        Attendant Mobile Number *
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        value={form.phone}
                                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                        placeholder="+91 98XXXXXXXX"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs font-bold text-slate-700">
                                        City / GPS Location *
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            required
                                            value={form.location}
                                            onChange={(e) => setForm({ ...form, location: e.target.value })}
                                            placeholder="Area, City or click GPS"
                                            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white"
                                        />
                                        <button
                                            type="button"
                                            onClick={detectLocation}
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer shrink-0"
                                        >
                                            <LocateFixed className={`h-4 w-4 ${locating ? "animate-spin" : ""}`} />
                                            <span>{locating ? "Locating..." : "Use GPS"}</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-rose-700 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-red-600/30 hover:opacity-95 transition cursor-pointer"
                            >
                                <Send className="h-4 w-4" />
                                <span>Broadcast Emergency Request Now</span>
                            </button>
                        </form>
                    </div>
                </div>

                {/* Right: Live Matching Stock + Active Requests */}
                <div className="lg:col-span-5 space-y-6">
                    {/* Instant Matching Blood Banks */}
                    <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="m-0 flex items-center gap-2 text-base font-extrabold text-slate-900">
                                    <Droplet className="h-5 w-5 text-red-600" />
                                    Live {form.bloodGroup} Stock Nearby
                                </h3>
                                <p className="m-0 mt-0.5 text-xs text-slate-500">
                                    Immediate pickup available at verified centers
                                </p>
                            </div>
                            <Link
                                href="/find-blood"
                                className="text-xs font-bold text-red-600 hover:underline no-underline"
                            >
                                View All
                            </Link>
                        </div>

                        <div className="space-y-2.5">
                            {matchingCenters.slice(0, 4).map((center) => (
                                <div
                                    key={center._id}
                                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3.5"
                                >
                                    <div className="min-w-0">
                                        <h4 className="m-0 flex items-center gap-1.5 text-xs font-extrabold text-slate-900 truncate">
                                            <Building2 className="h-3.5 w-3.5 text-red-600 shrink-0" />
                                            <span className="truncate">{center.name}</span>
                                        </h4>
                                        <p className="m-0 mt-0.5 flex items-center gap-1 text-[11px] text-slate-500 truncate">
                                            <MapPin className="h-3 w-3 shrink-0" />
                                            <span className="truncate">{center.city}</span>
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
                                            {center.available}U
                                        </span>
                                        <a
                                            href={`tel:${center.phone}`}
                                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-red-600 text-white hover:bg-red-700 no-underline"
                                            aria-label={`Call ${center.name}`}
                                        >
                                            <Phone className="h-3.5 w-3.5" />
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Active Broadcasted Requests */}
                    <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-3">
                        <h3 className="m-0 flex items-center gap-2 text-base font-extrabold text-slate-900">
                            <AlertTriangle className="h-5 w-5 text-amber-500" />
                            Active Emergency Broadcasts
                        </h3>

                        {requests.length === 0 ? (
                            <p className="text-xs text-slate-500 m-0">
                                No emergency broadcasts submitted yet.
                            </p>
                        ) : (
                            <div className="space-y-2.5">
                                {requests.slice(0, 5).map((r) => (
                                    <div
                                        key={r.id}
                                        className="rounded-2xl border border-red-100 bg-rose-50/40 p-3.5 text-xs space-y-1.5"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <strong className="text-slate-900">
                                                {r.patientName} ({r.id})
                                            </strong>
                                            <div className="flex items-center gap-1.5">
                                                <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                                                    {r.bloodGroup} • {r.units}U
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteRequest(r.id)}
                                                    aria-label="Remove request"
                                                    className="rounded-lg p-1 text-slate-400 hover:bg-red-100 hover:text-red-600 cursor-pointer"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                        <p className="m-0 text-[11px] text-slate-600">
                                            {r.hospitalName} {r.location ? `• ${r.location}` : ""}
                                        </p>
                                        <p className="m-0 flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                                            <Clock className="h-3 w-3" /> {r.status} • {r.createdAt}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
