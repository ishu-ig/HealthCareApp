"use client";

import React, { useEffect, useState } from "react";
import {
    HeartPulse,
    CheckCircle2,
    Calendar,
    MapPin,
    Clock,
    ShieldCheck,
    Droplet,
    Award,
} from "lucide-react";
import {
    BLOOD_GROUPS,
    UPCOMING_CAMPS,
    getSavedDonors,
    saveDonorRegistration,
} from "@/lib/bloodBankData";

export default function DonateBloodPage() {
    const [form, setForm] = useState({
        donorName: "",
        bloodGroup: "O+",
        age: "",
        weight: "",
        city: "",
        phone: "",
        preferredCamp: UPCOMING_CAMPS[0].title,
    });
    const [submitted, setSubmitted] = useState(false);
    const [myRegistrations, setMyRegistrations] = useState([]);

    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            setMyRegistrations(getSavedDonors());
        });
        return () => cancelAnimationFrame(frame);
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        const entry = {
            id: `DON-${Date.now().toString().slice(-5)}`,
            ...form,
            registeredAt: new Date().toLocaleDateString(),
        };
        setMyRegistrations(saveDonorRegistration(entry));
        setSubmitted(true);
        setForm({
            donorName: "",
            bloodGroup: "O+",
            age: "",
            weight: "",
            city: "",
            phone: "",
            preferredCamp: UPCOMING_CAMPS[0].title,
        });
        setTimeout(() => setSubmitted(false), 4000);
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-16">
            {/* Hero */}
            <div className="bg-gradient-to-br from-rose-800 via-red-700 to-rose-900 px-4 py-10 text-white sm:py-12">
                <div className="mx-auto max-w-7xl text-center">
                    <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-100">
                        <HeartPulse className="h-3.5 w-3.5" />
                        Be Someone&apos;s Lifeline
                    </span>
                    <h1 className="text-3xl font-black sm:text-4xl">Donate Blood, Save Up to 3 Lives</h1>
                    <p className="mx-auto mt-2 max-w-2xl text-sm text-rose-100">
                        Register as a voluntary donor or book a slot at an upcoming NABH-certified blood donation camp.
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 pt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Left: Registration Form */}
                <div className="lg:col-span-7">
                    <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
                        <h2 className="text-xl font-extrabold text-slate-900">Voluntary Donor Registration</h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Healthy adults aged 18–65 weighing 50kg+ can donate every 3 months.
                        </p>

                        {submitted && (
                            <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold text-emerald-800">
                                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                                <span>Thank you! Your donor registration is saved and verified for upcoming drives.</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="mb-1 block text-xs font-bold text-slate-700">Full Name *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.donorName}
                                    onChange={(e) => setForm({ ...form, donorName: e.target.value })}
                                    placeholder="Enter your full name"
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
                                <label className="mb-1 block text-xs font-bold text-slate-700">Phone Number *</label>
                                <input
                                    type="tel"
                                    required
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                    placeholder="+91 98XXXXXXXX"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-rose-500 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-bold text-slate-700">Age (18–65) *</label>
                                <input
                                    type="number"
                                    min="18"
                                    max="65"
                                    required
                                    value={form.age}
                                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                                    placeholder="26"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-rose-500 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-bold text-slate-700">Weight (kg, min 50) *</label>
                                <input
                                    type="number"
                                    min="50"
                                    required
                                    value={form.weight}
                                    onChange={(e) => setForm({ ...form, weight: e.target.value })}
                                    placeholder="62"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-rose-500 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-bold text-slate-700">City *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.city}
                                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                                    placeholder="Noida, Delhi..."
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-rose-500 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-bold text-slate-700">Preferred Camp / Center</label>
                                <select
                                    value={form.preferredCamp}
                                    onChange={(e) => setForm({ ...form, preferredCamp: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-rose-500 focus:bg-white"
                                >
                                    {UPCOMING_CAMPS.map((c) => (
                                        <option key={c.id} value={c.title}>{c.title}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="sm:col-span-2 pt-2">
                                <button
                                    type="submit"
                                    className="w-full rounded-xl bg-gradient-to-r from-rose-600 to-red-700 py-3 text-sm font-bold text-white shadow-md hover:opacity-95 transition cursor-pointer"
                                >
                                    Register as Voluntary Donor
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Right: Eligibility + Upcoming Camps */}
                <div className="lg:col-span-5 space-y-5">
                    <div className="rounded-3xl border border-emerald-200/80 bg-white p-6 shadow-xs">
                        <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                            <ShieldCheck className="h-5 w-5 text-emerald-600" />
                            Basic Eligibility Checklist
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs text-slate-600 p-0 list-none">
                            <li className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                                Age between 18 and 65 years, weight at least 50 kg
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                                Hemoglobin ≥ 12.5 g/dL with normal blood pressure
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                                Minimum 90 days gap since last whole-blood donation
                            </li>
                        </ul>
                    </div>

                    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
                        <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                            <Calendar className="h-5 w-5 text-rose-600" />
                            Upcoming Donation Camps
                        </h3>
                        {UPCOMING_CAMPS.map((camp) => (
                            <div key={camp.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5 space-y-1">
                                <h4 className="m-0 text-xs font-extrabold text-slate-900">{camp.title}</h4>
                                <p className="m-0 flex items-center gap-1.5 text-[11px] text-rose-700 font-semibold">
                                    <Clock className="h-3 w-3" /> {camp.date} • {camp.time}
                                </p>
                                <p className="m-0 flex items-center gap-1.5 text-[11px] text-slate-500">
                                    <MapPin className="h-3 w-3" /> {camp.location}
                                </p>
                            </div>
                        ))}
                    </div>

                    {myRegistrations.length > 0 && (
                        <div className="rounded-3xl border border-rose-200 bg-rose-50/60 p-5 space-y-2.5">
                            <h3 className="flex items-center gap-2 text-sm font-extrabold text-rose-900">
                                <Award className="h-4 w-4 text-rose-600" />
                                Your Donor Passes ({myRegistrations.length})
                            </h3>
                            {myRegistrations.slice(0, 3).map((d) => (
                                <div key={d.id} className="flex items-center justify-between rounded-xl bg-white p-3 text-xs shadow-xs">
                                    <div>
                                        <strong className="text-slate-900">{d.donorName}</strong>
                                        <span className="block text-[10px] text-slate-500">{d.city} • {d.id}</span>
                                    </div>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 font-extrabold text-rose-700">
                                        <Droplet className="h-3 w-3" /> {d.bloodGroup}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
