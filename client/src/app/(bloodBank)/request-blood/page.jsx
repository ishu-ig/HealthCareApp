"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
    Droplet,
    AlertTriangle,
    CheckCircle2,
    Phone,
    Clock,
    Send,
} from "lucide-react";
import {
    BLOOD_GROUPS,
    BLOOD_COMPONENTS,
    getSavedBloodRequests,
    saveBloodRequest,
} from "@/lib/bloodBankData";

function RequestBloodInner() {
    const searchParams = useSearchParams();
    const initialGroup = searchParams.get("group") || "O+";
    const initialBank = searchParams.get("bank") || "";

    const [form, setForm] = useState({
        patientName: "",
        bloodGroup: BLOOD_GROUPS.includes(initialGroup) ? initialGroup : "O+",
        component: BLOOD_COMPONENTS[0],
        units: 1,
        urgency: "Emergency (Within 2 hrs)",
        hospitalName: initialBank,
        city: "",
        phone: "",
    });
    const [submittedId, setSubmittedId] = useState("");
    const [requests, setRequests] = useState([]);

    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            setRequests(getSavedBloodRequests());
        });
        return () => cancelAnimationFrame(frame);
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        const reqId = `REQ-${Date.now().toString().slice(-5)}`;
        const entry = {
            id: reqId,
            ...form,
            status: "Dispatched to Blood Network",
            createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setRequests(saveBloodRequest(entry));
        setSubmittedId(reqId);
        setForm({
            patientName: "",
            bloodGroup: "O+",
            component: BLOOD_COMPONENTS[0],
            units: 1,
            urgency: "Emergency (Within 2 hrs)",
            hospitalName: "",
            city: "",
            phone: "",
        });
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-16">
            <div className="bg-gradient-to-br from-rose-800 via-red-700 to-rose-900 px-4 py-10 text-white sm:py-12">
                <div className="mx-auto max-w-7xl text-center">
                    <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-100">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        24/7 Priority Blood Dispatch
                    </span>
                    <h1 className="text-3xl font-black sm:text-4xl">Request Blood Units</h1>
                    <p className="mx-auto mt-2 max-w-2xl text-sm text-rose-100">
                        Submit an emergency or scheduled transfusion request to alert nearby NABH blood banks and verified donors.
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 pt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                    <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
                        <h2 className="text-xl font-extrabold text-slate-900">Patient &amp; Unit Details</h2>

                        {submittedId && (
                            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
                                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                                <div>
                                    <strong className="block">Request Broadcasted! Tracking ID: {submittedId}</strong>
                                    <span>Our blood bank coordinator will contact you shortly.</span>
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="mb-1 block text-xs font-bold text-slate-700">Patient Full Name *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.patientName}
                                    onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                                    placeholder="Enter patient name"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-rose-500 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-bold text-slate-700">Blood Group *</label>
                                <select
                                    value={form.bloodGroup}
                                    onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold outline-none focus:border-rose-500 focus:bg-white"
                                >
                                    {BLOOD_GROUPS.map((g) => (
                                        <option key={g} value={g}>{g}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-bold text-slate-700">Component Type *</label>
                                <select
                                    value={form.component}
                                    onChange={(e) => setForm({ ...form, component: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-rose-500 focus:bg-white"
                                >
                                    {BLOOD_COMPONENTS.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-bold text-slate-700">Units Required *</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="10"
                                    required
                                    value={form.units}
                                    onChange={(e) => setForm({ ...form, units: Number(e.target.value) })}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-rose-500 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-bold text-slate-700">Urgency *</label>
                                <select
                                    value={form.urgency}
                                    onChange={(e) => setForm({ ...form, urgency: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-rose-500 focus:bg-white"
                                >
                                    <option>Emergency (Within 2 hrs)</option>
                                    <option>Urgent (Same Day)</option>
                                    <option>Scheduled Surgery</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-bold text-slate-700">Hospital / Blood Bank *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.hospitalName}
                                    onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
                                    placeholder="Hospital name"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-rose-500 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-bold text-slate-700">Attendant Contact *</label>
                                <input
                                    type="tel"
                                    required
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                    placeholder="+91 98XXXXXXXX"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-rose-500 focus:bg-white"
                                />
                            </div>

                            <div className="sm:col-span-2 pt-2">
                                <button
                                    type="submit"
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-700 py-3 text-sm font-bold text-white shadow-md hover:opacity-95 cursor-pointer"
                                >
                                    <Send className="h-4 w-4" />
                                    <span>Broadcast Blood Request</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <div className="lg:col-span-5 space-y-5">
                    <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 space-y-3">
                        <h3 className="text-base font-extrabold text-rose-900">24/7 Blood Helpline</h3>
                        <p className="text-xs text-rose-800/80">
                            Need immediate cross-matching or ambulance transport for blood units? Call our emergency desk directly.
                        </p>
                        <a
                            href="tel:+919875643210"
                            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm no-underline hover:bg-rose-700"
                        >
                            <Phone className="h-4 w-4" />
                            Call +91-9875643210
                        </a>
                    </div>

                    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
                        <h3 className="text-base font-extrabold text-slate-900">Your Recent Requests</h3>
                        {requests.length === 0 ? (
                            <p className="text-xs text-slate-500">No active blood requests submitted yet.</p>
                        ) : (
                            <div className="space-y-2.5">
                                {requests.slice(0, 4).map((r) => (
                                    <div key={r.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-xs">
                                        <div className="flex items-center justify-between">
                                            <strong className="text-slate-900">{r.patientName}</strong>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 font-extrabold text-rose-700">
                                                <Droplet className="h-3 w-3" /> {r.bloodGroup} ({r.units}U)
                                            </span>
                                        </div>
                                        <p className="m-0 mt-1 text-[11px] text-slate-500">
                                            {r.hospitalName} • {r.component}
                                        </p>
                                        <p className="m-0 mt-1 flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                                            <Clock className="h-3 w-3" /> {r.status} ({r.id})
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

export default function RequestBloodPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50 p-8 text-center text-sm text-slate-500">Loading...</div>}>
            <RequestBloodInner />
        </Suspense>
    );
}
