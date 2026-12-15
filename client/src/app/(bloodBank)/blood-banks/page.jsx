"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
    Building2,
    MapPin,
    Phone,
    ShieldCheck,
    Search,
    Clock,
    Droplet,
} from "lucide-react";
import { BLOOD_CENTERS, BLOOD_GROUPS } from "@/lib/bloodBankData";

export default function BloodBanksDirectoryPage() {
    const [search, setSearch] = useState("");
    const [cityFilter, setCityFilter] = useState("All");
    const [only24x7, setOnly24x7] = useState(false);

    const cities = useMemo(
        () => ["All", ...Array.from(new Set(BLOOD_CENTERS.map((c) => c.city)))],
        []
    );

    const filtered = useMemo(() => {
        const q = search.toLowerCase().trim();
        return BLOOD_CENTERS.filter((c) => {
            const cityOk = cityFilter === "All" || c.city === cityFilter;
            const openOk = !only24x7 || c.open24x7;
            const searchOk =
                !q ||
                c.name.toLowerCase().includes(q) ||
                c.city.toLowerCase().includes(q) ||
                c.address.toLowerCase().includes(q);
            return cityOk && openOk && searchOk;
        });
    }, [search, cityFilter, only24x7]);

    return (
        <div className="min-h-screen bg-slate-50 pb-16">
            <div className="bg-gradient-to-br from-rose-800 via-red-700 to-rose-900 px-4 py-10 text-white sm:py-12">
                <div className="mx-auto max-w-7xl text-center">
                    <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-100">
                        <Building2 className="h-3.5 w-3.5" />
                        Accredited Transfusion Centers
                    </span>
                    <h1 className="text-3xl font-black sm:text-4xl">Verified Blood Bank Centers</h1>
                    <p className="mx-auto mt-2 max-w-2xl text-sm text-rose-100">
                        Browse NABH-certified blood banks, inspect real-time group inventory, and connect 24/7.
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 pt-8 space-y-6">
                {/* Filter Bar */}
                <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search blood bank or address..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs sm:text-sm outline-none focus:border-rose-500 focus:bg-white"
                        />
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <select
                            value={cityFilter}
                            onChange={(e) => setCityFilter(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-700 outline-none focus:border-rose-500"
                        >
                            {cities.map((c) => (
                                <option key={c} value={c}>{c === "All" ? "All Cities" : c}</option>
                            ))}
                        </select>
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-700">
                            <input
                                type="checkbox"
                                checked={only24x7}
                                onChange={(e) => setOnly24x7(e.target.checked)}
                                className="accent-rose-600"
                            />
                            24/7 Only
                        </label>
                    </div>
                </div>

                {/* Centers List */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    {filtered.map((center) => (
                        <div
                            key={center._id}
                            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-rose-300 hover:shadow-md space-y-4"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                                        <Building2 className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h2 className="m-0 text-base font-extrabold text-slate-900">{center.name}</h2>
                                        <p className="m-0 mt-1 flex items-center gap-1 text-xs text-slate-500">
                                            <MapPin className="h-3.5 w-3.5 text-rose-500" />
                                            {center.address}
                                        </p>
                                    </div>
                                </div>
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                                    <ShieldCheck className="h-3 w-3" /> {center.license}
                                </span>
                            </div>

                            {/* Stock matrix */}
                            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                                {BLOOD_GROUPS.map((g) => {
                                    const count = center.stock[g] || 0;
                                    return (
                                        <div
                                            key={g}
                                            className={`rounded-xl border p-2 text-center ${
                                                count <= 3
                                                    ? "border-rose-200 bg-rose-50 text-rose-700"
                                                    : "border-emerald-200 bg-emerald-50/70 text-emerald-800"
                                            }`}
                                        >
                                            <span className="block text-xs font-black">{g}</span>
                                            <span className="block text-[10px] font-bold">{count}U</span>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                                    <Clock className="h-3.5 w-3.5 text-rose-500" />
                                    {center.open24x7 ? "Open 24 Hours" : "08:00 AM – 08:00 PM"}
                                </span>
                                <div className="flex items-center gap-2">
                                    <a
                                        href={`tel:${center.phone}`}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 no-underline hover:bg-rose-100"
                                    >
                                        <Phone className="h-3.5 w-3.5" />
                                        {center.phone}
                                    </a>
                                    <Link
                                        href={`/request-blood?bank=${encodeURIComponent(center.name)}`}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white no-underline hover:bg-rose-700"
                                    >
                                        <Droplet className="h-3.5 w-3.5" />
                                        Request
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
