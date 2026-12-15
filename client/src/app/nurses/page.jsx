"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
    Search,
    Filter,
    XCircle,
    Building2,
    X,
    SlidersHorizontal,
    IndianRupee,
} from "lucide-react";

import NurseCard from "@/Components/NurseCard";
import { getNurse } from "@/Redux/ActionCreators/NurseActionCreators";
import { getHospital } from "@/Redux/ActionCreators/HospitalActionCreators";

const jakarta = { className: "" };

/* ───────────────────────── Page (inner) ───────────────────────── */

function NursePageInner() {
    const dispatch = useDispatch();
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const NurseStateData = useSelector((state) => state.NurseStateData) || [];
    const HospitalStateData =
        useSelector((state) => state.HospitalStateData) || [];

    // Hospital lives in the URL — single source of truth
    const hospital = searchParams.get("hospital") ?? "All";

    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("1");
    const [min, setMin] = useState("");
    const [max, setMax] = useState("");
    const [appliedFees, setAppliedFees] = useState({ min: null, max: null });
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    useEffect(() => {
        dispatch(getNurse());
        dispatch(getHospital());
    }, [dispatch]);

    // Lock body scroll while mobile drawer is open
    useEffect(() => {
        document.body.style.overflow = isDrawerOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [isDrawerOpen]);

    /* ── URL query helper ── */
    const updateQuery = (key, value) => {
        const params = new URLSearchParams(searchParams.toString());
        if (!value || value === "All") params.delete(key);
        else params.set(key, value);
        const qs = params.toString();
        router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    };
    const setHospitalParam = (name) => updateQuery("hospital", name);

    /* ── Derived / filtered data ── */
    const data = useMemo(() => {
        const q = search.toLowerCase().trim();

        const filtered = NurseStateData.filter((x) => {
            if (!x.active) return false;

            const hospName = x.hospital?.name || x.hospital || "";
            const hospMatch =
                hospital === "All" ||
                String(hospName).toLowerCase() === hospital.toLowerCase() ||
                String(x.hospital?._id || "") === hospital;

            const fee = Number(x.fees);
            const minOk =
                appliedFees.min === null || fee >= appliedFees.min;
            const maxOk =
                appliedFees.max === null || fee <= appliedFees.max;

            const searchOk =
                !q ||
                (x.name || "").toLowerCase().includes(q) ||
                (x.description || "").toLowerCase().includes(q) ||
                (x.specialization || "").toLowerCase().includes(q) ||
                String(hospName).toLowerCase().includes(q);

            return hospMatch && minOk && maxOk && searchOk;
        });

        const sorted = [...filtered];
        if (sort === "1")
            sorted.sort((a, b) =>
                String(b._id || "").localeCompare(String(a._id || ""))
            );
        else if (sort === "2")
            sorted.sort((a, b) => (Number(b.fees) || 0) - (Number(a.fees) || 0));
        else
            sorted.sort((a, b) => (Number(a.fees) || 0) - (Number(b.fees) || 0));

        return sorted;
    }, [NurseStateData, hospital, search, sort, appliedFees]);

    /* ── Derived counts ── */
    const activeHospitals = HospitalStateData.filter((x) => x.active);
    const activeNurseCount = NurseStateData.filter((x) => x.active).length;
    const hasFeeFilter =
        appliedFees.min !== null || appliedFees.max !== null;
    const activeFilterCount =
        (hospital !== "All" ? 1 : 0) + (hasFeeFilter ? 1 : 0);

    /* ── Handlers ── */
    const applyPriceFilter = (e) => {
        e.preventDefault();
        setAppliedFees({
            min: min === "" ? null : Number(min),
            max: max === "" ? null : Number(max),
        });
    };

    const resetFilters = () => {
        setMin("");
        setMax("");
        setAppliedFees({ min: null, max: null });
        setSearch("");
        setHospitalParam("All");
        setIsDrawerOpen(false);
    };

    /* ── Filter panel (called as a function, not <Component/>,
          so inputs don't lose focus on re-render) ── */
    const renderFilterContent = () => (
        <>
            {/* Hospital / Clinic */}
            <div className="mb-4">
                <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[0.82rem] font-extrabold uppercase tracking-wider text-[#091e3e]">
                        <Building2 className="h-4 w-4 text-emerald-600" />
                        Hospital / Clinic
                    </div>
                    {hospital !== "All" && (
                        <button
                            type="button"
                            onClick={() => setHospitalParam("All")}
                            className="cursor-pointer text-[0.72rem] font-bold text-slate-400 hover:text-slate-600"
                        >
                            Reset
                        </button>
                    )}
                </div>

                <div className="flex max-h-[220px] flex-col gap-1.5 overflow-y-auto pr-1">
                    <SpecButton
                        active={hospital === "All"}
                        onClick={() => {
                            setHospitalParam("All");
                            setIsDrawerOpen(false);
                        }}
                        label="All Hospitals"
                        count={activeNurseCount}
                    />
                    {activeHospitals.map((item) => {
                        const count = NurseStateData.filter(
                            (x) =>
                                x.active &&
                                (x.hospital?.name === item.name ||
                                    x.hospital?._id === item._id ||
                                    x.hospital === item._id)
                        ).length;
                        return (
                            <SpecButton
                                key={item._id}
                                active={
                                    hospital.toLowerCase() ===
                                    (item.name || "").toLowerCase()
                                }
                                onClick={() => {
                                    setHospitalParam(item.name);
                                    setIsDrawerOpen(false);
                                }}
                                label={item.name}
                                count={count}
                            />
                        );
                    })}
                </div>
            </div>

            {/* Fees */}
            <div className="mb-4 border-t border-slate-200 pt-4">
                <div className="mb-3 flex items-center gap-2 text-[0.82rem] font-extrabold uppercase tracking-wider text-[#091e3e]">
                    <IndianRupee className="h-4 w-4 text-red-500" />
                    Filter by Fees
                </div>

                <form onSubmit={applyPriceFilter}>
                    <div className="flex items-end gap-2">
                        <FeeInput
                            label="Min (₹)"
                            value={min}
                            placeholder="0"
                            onChange={setMin}
                        />
                        <span className="pb-2 text-slate-400">—</span>
                        <FeeInput
                            label="Max (₹)"
                            value={max}
                            placeholder="1000"
                            onChange={setMax}
                        />
                    </div>

                    <div className="mt-3 flex gap-2">
                        <button
                            type="submit"
                            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-br from-sky-500 to-[#0880a0] py-2.5 text-[0.82rem] font-bold text-white shadow-[0_3px_10px_rgba(14,165,201,0.28)] transition hover:opacity-90"
                        >
                            <Filter className="h-3.5 w-3.5" />
                            Apply Filter
                        </button>
                        {hasFeeFilter && (
                            <button
                                type="button"
                                onClick={() => {
                                    setMin("");
                                    setMax("");
                                    setAppliedFees({ min: null, max: null });
                                }}
                                className="flex-1 rounded-full border border-slate-200 bg-slate-50 py-2 text-[0.78rem] font-bold text-slate-700 transition hover:bg-slate-100"
                            >
                                Reset
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Clear all */}
            {activeFilterCount > 0 && (
                <div className="border-t border-slate-200 pt-3">
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="w-full rounded-full border border-red-200 bg-red-50 py-2 text-[0.78rem] font-bold text-red-600 transition hover:bg-red-100"
                    >
                        Clear All Filters
                    </button>
                </div>
            )}
        </>
    );

    return (
        <div className={`${jakarta.className} min-h-screen bg-slate-50`}>
            {/* ══ Mobile / tablet bottom-up filter popup ══ */}
            <div
                onClick={() => setIsDrawerOpen(false)}
                className={`fixed inset-0 z-[1050] bg-[rgba(9,30,62,0.65)] backdrop-blur-[6px] transition-all duration-300 lg:hidden ${isDrawerOpen ? "visible opacity-100" : "invisible opacity-0"
                    }`}
            />
            <aside
                className={`fixed inset-x-0 bottom-0 z-[1051] flex max-h-[85vh] flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_-12px_40px_rgba(0,0,0,0.28)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden ${isDrawerOpen ? "translate-y-0" : "pointer-events-none translate-y-full"
                    }`}
            >
                <div className="bg-gradient-to-br from-[#091e3e] to-[#0c2b5c] px-5 pt-2.5 pb-4 text-white">
                    <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/30" />
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Filter className="h-4 w-4 text-cyan-300" />
                            <h6 className="text-base font-bold">Filter Nurses</h6>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsDrawerOpen(false)}
                            aria-label="Close filters"
                            className="rounded p-1 text-white/80 transition hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-5 [-webkit-overflow-scrolling:touch]">
                    {renderFilterContent()}
                </div>
            </aside>

            {/* ══ Main layout ══ */}
            <div className="mx-auto w-full max-w-[1360px] px-3 py-6 sm:px-4">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
                    {/* Desktop sidebar */}
                    <div className="hidden lg:col-span-3 lg:block">
                        <div className="sticky top-5 rounded-[18px] border-[1.5px] border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.03)]">
                            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                                <h6 className="text-base font-bold text-slate-900">
                                    Filters
                                </h6>
                                {activeFilterCount > 0 && (
                                    <button
                                        type="button"
                                        onClick={resetFilters}
                                        className="text-[0.76rem] font-bold text-red-500 hover:underline"
                                    >
                                        Clear All
                                    </button>
                                )}
                            </div>
                            {renderFilterContent()}
                        </div>
                    </div>

                    {/* Main content */}
                    <div className="lg:col-span-9">
                        {/* Toolbar */}
                        <div className="mb-4 rounded-[20px] border-[1.5px] border-slate-200 bg-white p-3.5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] sm:p-5">
                            {/* Search bar */}
                            <form
                                role="search"
                                onSubmit={(e) => e.preventDefault()}
                                className="mb-3"
                            >
                                <div className="flex w-full items-center rounded-full border-[1.5px] border-slate-300 bg-white py-1 pl-3.5 pr-1 shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition focus-within:border-sky-500 focus-within:shadow-[0_0_0_4px_rgba(14,165,201,0.12),0_4px_16px_rgba(14,165,201,0.08)]">
                                    <Search className="mr-2.5 h-4 w-4 flex-shrink-0 text-sky-500" />
                                    <input
                                        type="search"
                                        name="search"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        placeholder="Search by name, specialization, hospital..."
                                        className="w-full bg-transparent py-1 text-[0.9rem] text-slate-900 outline-none placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
                                    />
                                    {search && (
                                        <button
                                            type="button"
                                            onClick={() => setSearch("")}
                                            aria-label="Clear search"
                                            className="mr-2 text-slate-400 hover:text-slate-600"
                                        >
                                            <XCircle className="h-4 w-4" />
                                        </button>
                                    )}
                                    <button
                                        type="submit"
                                        className="flex-shrink-0 rounded-full bg-gradient-to-br from-sky-500 to-[#0880a0] px-4 py-2 text-[0.8rem] font-bold text-white shadow-[0_3px_10px_rgba(14,165,201,0.28)] transition hover:from-[#f96b4b] hover:to-[#d8502e]"
                                    >
                                        Search
                                    </button>
                                </div>
                            </form>

                            {/* Action bar */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                {/* Mobile filter trigger */}
                                <button
                                    type="button"
                                    onClick={() => setIsDrawerOpen(true)}
                                    className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-sky-500 bg-white px-4 py-2 text-[0.82rem] font-bold text-sky-500 shadow-[0_2px_8px_rgba(14,165,201,0.12)] transition hover:bg-sky-500 hover:text-white lg:hidden"
                                >
                                    <SlidersHorizontal className="h-4 w-4" />
                                    <span>Filters</span>
                                    {activeFilterCount > 0 && (
                                        <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[0.65rem] leading-none text-white">
                                            {activeFilterCount}
                                        </span>
                                    )}
                                </button>

                                {/* Count + active chips */}
                                <div className="flex flex-wrap items-center gap-2">
                                    <small className="hidden text-[0.8rem] font-bold text-slate-500 sm:inline">
                                        Showing{" "}
                                        <span className="text-slate-900">
                                            {data.length}
                                        </span>{" "}
                                        nurses found
                                    </small>

                                    {hospital !== "All" && (
                                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[0.8rem] font-medium text-emerald-800">
                                            <Building2 className="h-3 w-3 text-emerald-600" />
                                            Hospital: {hospital}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setHospitalParam("All")
                                                }
                                                aria-label="Clear hospital filter"
                                            >
                                                <X className="h-3 w-3 cursor-pointer text-emerald-600 hover:text-emerald-800" />
                                            </button>
                                        </span>
                                    )}

                                    {hasFeeFilter && (
                                        <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[0.8rem] font-medium text-red-700">
                                            <IndianRupee className="h-3 w-3" />
                                            Fees:{" "}
                                            {appliedFees.min !== null
                                                ? `₹${appliedFees.min}`
                                                : "0"}{" "}
                                            –{" "}
                                            {appliedFees.max !== null
                                                ? `₹${appliedFees.max}`
                                                : "Any"}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setMin("");
                                                    setMax("");
                                                    setAppliedFees({
                                                        min: null,
                                                        max: null,
                                                    });
                                                }}
                                                aria-label="Clear fee filter"
                                            >
                                                <X className="h-3 w-3 cursor-pointer" />
                                            </button>
                                        </span>
                                    )}
                                </div>

                                {/* Sort */}
                                <div className="ml-auto flex items-center gap-1.5">
                                    <span className="hidden text-[0.78rem] font-semibold text-slate-500 md:inline">
                                        Sort:
                                    </span>
                                    <select
                                        name="sortFilter"
                                        value={sort}
                                        onChange={(e) =>
                                            setSort(e.target.value)
                                        }
                                        className="h-9 min-w-[150px] cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 text-[0.8rem] outline-none focus:border-sky-500"
                                    >
                                        <option value="1">✨ Latest</option>
                                        <option value="2">
                                            💰 Fees: High → Low
                                        </option>
                                        <option value="3">
                                            🏷️ Fees: Low → High
                                        </option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Count (mobile) */}
                        <div className="mb-3 sm:hidden">
                            <span className="text-[0.85rem] font-bold text-slate-500">
                                <span className="text-slate-900">
                                    {data.length}
                                </span>{" "}
                                nurses found
                            </span>
                        </div>

                        {/* Grid */}
                        {data.length > 0 ? (
                            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5">
                                {data.map((item) => (
                                    <NurseCard
                                        key={item._id}
                                        item={item}
                                        href={`/nurseDetail/${item._id}`}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-[20px] border-[1.5px] border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                                <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-sky-500/10 text-sky-500">
                                    <Building2 className="h-6 w-6" />
                                </div>
                                <h6 className="mb-1 text-base font-bold text-slate-900">
                                    No nurses found
                                </h6>
                                <p className="mb-4 text-[0.85rem] text-slate-500">
                                    Try a different search or clear your filters.
                                </p>
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="rounded-full bg-gradient-to-br from-sky-500 to-[#0880a0] px-5 py-2 text-[0.8rem] font-bold text-white shadow-sm transition hover:opacity-90"
                                >
                                    Reset filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ───────────────────────── Small pieces ───────────────────────── */

function SpecButton({ active, onClick, label, count }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex items-center justify-between rounded-xl border px-3.5 py-[9px] text-left text-[0.84rem] font-semibold transition ${active
                ? "border-emerald-500 bg-emerald-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.3)]"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-500 hover:bg-emerald-500/5 hover:text-emerald-600"
                }`}
        >
            <span className="truncate">{label}</span>
            <span
                className={`ml-2 rounded-full px-2 py-0.5 text-[0.7rem] ${active ? "bg-white text-slate-900" : "bg-slate-100 text-slate-500"
                    }`}
            >
                {count}
            </span>
        </button>
    );
}

function FeeInput({ label, value, placeholder, onChange }) {
    return (
        <div className="min-w-0 flex-1">
            <label className="mb-1 block text-[0.72rem] font-bold text-slate-500">
                {label}
            </label>
            <input
                type="number"
                min={0}
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)}
                className="w-full rounded-[10px] border-[1.5px] border-slate-200 bg-slate-50 px-2.5 py-2 text-[0.84rem] font-semibold text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-[3px] focus:ring-sky-500/10"
            />
        </div>
    );
}

/* ───────────────────────── Export ─────────────────────────
   useSearchParams() must sit under a Suspense boundary in the App Router. */

export default function NursePage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
            <NursePageInner />
        </Suspense>
    );
}