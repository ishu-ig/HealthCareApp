"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
    Droplet,
    Search,
    MapPin,
    Phone,
    ShieldCheck,
    SlidersHorizontal,
    X,
    ArrowRight,
    CheckCircle2,
    Building2,
} from "lucide-react";
import {
    BLOOD_GROUPS,
    BLOOD_COMPONENTS,
    BLOOD_COMPATIBILITY,
    BLOOD_CENTERS,
} from "@/lib/bloodBankData";

export default function FindBloodPage() {
    const [selectedGroup, setSelectedGroup] = useState("O+");
    const [selectedComponent, setSelectedComponent] = useState("All");
    const [cityQuery, setCityQuery] = useState("");
    const [onlyInStock, setOnlyInStock] = useState(true);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const results = useMemo(() => {
        const q = cityQuery.toLowerCase().trim();
        return BLOOD_CENTERS.map((center) => {
            const units =
                selectedGroup === "All"
                    ? Object.values(center.stock).reduce((a, b) => a + b, 0)
                    : center.stock[selectedGroup] || 0;
            return { ...center, matchingUnits: units };
        }).filter((center) => {
            const cityOk =
                !q ||
                center.city.toLowerCase().includes(q) ||
                center.name.toLowerCase().includes(q) ||
                center.address.toLowerCase().includes(q);
            const compOk =
                selectedComponent === "All" ||
                center.components.includes(selectedComponent);
            const stockOk = !onlyInStock || center.matchingUnits > 0;
            return cityOk && compOk && stockOk;
        });
    }, [selectedGroup, selectedComponent, cityQuery, onlyInStock]);

    const compat = selectedGroup !== "All" ? BLOOD_COMPATIBILITY[selectedGroup] : null;

    const renderFilters = () => (
        <div className="space-y-4">
            <div className="rounded-2xl border border-rose-200/70 bg-white p-4 shadow-xs">
                <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Select Blood Group
                </h3>
                <div className="grid grid-cols-3 gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedGroup("All");
                            setIsFilterOpen(false);
                        }}
                        className={`rounded-xl py-2 text-xs font-bold transition cursor-pointer border ${
                            selectedGroup === "All"
                                ? "border-rose-600 bg-rose-600 text-white"
                                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-rose-300"
                        }`}
                    >
                        All
                    </button>
                    {BLOOD_GROUPS.map((g) => (
                        <button
                            key={g}
                            type="button"
                            onClick={() => {
                                setSelectedGroup(g);
                                setIsFilterOpen(false);
                            }}
                            className={`rounded-xl py-2 text-xs font-extrabold transition cursor-pointer border ${
                                selectedGroup === g
                                    ? "border-rose-600 bg-rose-600 text-white shadow-sm"
                                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-rose-300"
                            }`}
                        >
                            {g}
                        </button>
                    ))}
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Blood Component
                </h3>
                <div className="space-y-1.5">
                    {["All", ...BLOOD_COMPONENTS].map((comp) => (
                        <button
                            key={comp}
                            type="button"
                            onClick={() => {
                                setSelectedComponent(comp);
                                setIsFilterOpen(false);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition cursor-pointer border-0 ${
                                selectedComponent === comp
                                    ? "bg-rose-50 text-rose-700 font-bold"
                                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            <span className="truncate">{comp}</span>
                            {selectedComponent === comp && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                        </button>
                    ))}
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <label className="flex cursor-pointer items-center justify-between text-xs font-bold text-slate-700">
                    <span>Available Units Only</span>
                    <input
                        type="checkbox"
                        checked={onlyInStock}
                        onChange={(e) => setOnlyInStock(e.target.checked)}
                        className="h-4 w-4 accent-rose-600 cursor-pointer"
                    />
                </label>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 pb-16">
            {/* Hero */}
            <div className="bg-gradient-to-br from-rose-800 via-red-700 to-rose-900 px-4 py-10 text-white sm:py-12">
                <div className="mx-auto max-w-7xl text-center">
                    <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-100">
                        <Droplet className="h-3.5 w-3.5 fill-current" />
                        Real-Time Unit Search
                    </span>
                    <h1 className="text-3xl font-black sm:text-4xl">Find Blood Units Near You</h1>
                    <p className="mx-auto mt-2 max-w-2xl text-sm text-rose-100">
                        Check live availability across verified blood banks by blood group, component, and city.
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 pt-8">
                {/* Search Bar */}
                <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={cityQuery}
                            onChange={(e) => setCityQuery(e.target.value)}
                            placeholder="Search by city, area, or blood bank name (e.g., Delhi, Noida, Gurugram)..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs sm:text-sm outline-none focus:border-rose-500 focus:bg-white"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setIsFilterOpen(true)}
                            className="inline-flex lg:hidden items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700 cursor-pointer"
                        >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            <span>Filters ({selectedGroup})</span>
                        </button>
                        <Link
                            href="/request-blood"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-rose-700 no-underline"
                        >
                            <span>Request Units</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </div>

                {/* Compatibility Helper */}
                {compat && (
                    <div className="mb-6 rounded-2xl border border-rose-200/80 bg-rose-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-sm font-black text-white">
                                {selectedGroup}
                            </div>
                            <div className="text-xs">
                                <p className="m-0 font-bold text-slate-900">
                                    Compatibility Guide for {selectedGroup}
                                </p>
                                <p className="m-0 mt-0.5 text-slate-600">
                                    Can receive from: <strong>{compat.canReceiveFrom.join(", ")}</strong> • Can donate to:{" "}
                                    <strong>{compat.canDonateTo.join(", ")}</strong>
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Main Grid */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <aside className="hidden lg:block lg:col-span-3">{renderFilters()}</aside>

                    <div className="lg:col-span-9 space-y-4">
                        <p className="text-xs font-semibold text-slate-500">
                            Showing <strong className="text-slate-900">{results.length}</strong> blood banks matching{" "}
                            <strong className="text-rose-600">{selectedGroup}</strong>
                        </p>

                        {results.length === 0 ? (
                            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                                <Droplet className="mx-auto mb-3 h-10 w-10 text-rose-300" />
                                <h3 className="text-base font-extrabold text-slate-900">No Matching Stock Found</h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Submit an urgent blood request to notify nearby voluntary donors immediately.
                                </p>
                                <Link
                                    href="/request-blood"
                                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-xs font-bold text-white no-underline"
                                >
                                    <span>Raise Emergency Request</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                {results.map((center) => (
                                    <div
                                        key={center._id}
                                        className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-rose-300 hover:shadow-md"
                                    >
                                        <div>
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                                                        <Building2 className="h-5 w-5" />
                                                    </div>
                                                    <div>
                                                        <h3 className="m-0 text-sm font-extrabold text-slate-900">
                                                            {center.name}
                                                        </h3>
                                                        <p className="m-0 mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                                                            <MapPin className="h-3 w-3 text-rose-500" />
                                                            {center.address}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                                    {center.matchingUnits} Units
                                                </span>
                                            </div>

                                            <div className="mt-3 flex flex-wrap gap-1.5">
                                                {center.components.map((c) => (
                                                    <span
                                                        key={c}
                                                        className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                                                    >
                                                        {c}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                            <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                                <ShieldCheck className="h-3.5 w-3.5" />
                                                {center.open24x7 ? "Open 24/7" : "08 AM – 08 PM"}
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <a
                                                    href={`tel:${center.phone}`}
                                                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 no-underline hover:bg-rose-100"
                                                >
                                                    <Phone className="h-3 w-3" />
                                                    Call
                                                </a>
                                                <Link
                                                    href={`/request-blood?group=${encodeURIComponent(selectedGroup)}&bank=${encodeURIComponent(center.name)}`}
                                                    className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white no-underline hover:bg-rose-700"
                                                >
                                                    Reserve
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile Bottom-Up Filter Sheet */}
            {isFilterOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-slate-900/50 backdrop-blur-xs">
                    <div className="absolute inset-0" onClick={() => setIsFilterOpen(false)} />
                    <div className="relative max-h-[85vh] overflow-y-auto rounded-t-3xl bg-slate-50 p-5 shadow-2xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <h3 className="m-0 text-base font-extrabold text-slate-900">Filter Blood Stock</h3>
                            <button
                                type="button"
                                onClick={() => setIsFilterOpen(false)}
                                className="rounded-full bg-white p-1.5 text-slate-500 cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        {renderFilters()}
                    </div>
                </div>
            )}
        </div>
    );
}
