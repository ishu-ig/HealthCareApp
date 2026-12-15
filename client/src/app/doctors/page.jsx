"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
    Stethoscope,
    Search,
    SlidersHorizontal,
    Filter,
    X,
    XCircle,
    IndianRupee,
    Building2,
} from "lucide-react";

// import HeroSection from "@/Components/HeroSection";
import DoctorCard from "@/Components/DoctorCard";
import { getSpecialization } from "@/Redux/ActionCreators/SpecializationActionCreators";
import { getDoctor } from "@/Redux/ActionCreators/DoctorActionCreators";
import { getHospital } from "@/Redux/ActionCreators/HospitalActionCreators";

const jakarta = { className: "" };

const FEE_PRESETS = [
    { label: "All Fees", min: -1, max: -1 },
    { label: "< ₹500", min: -1, max: 500 },
    { label: "₹500 - ₹1000", min: 500, max: 1000 },
    { label: "₹1000+", min: 1000, max: -1 },
];

const isPresetActive = (p, min, max) => p.min === min && p.max === max;

/* ───────────────────────── Page ───────────────────────── */

function DoctorsPageInner() {
    const dispatch = useDispatch();
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const SpecializationStateData =
        useSelector((state) => state.SpecializationStateData) || [];
    const DoctorStateData = useSelector((state) => state.DoctorStateData) || [];
    const HospitalStateData = useSelector((state) => state.HospitalStateData) || [];

    // Specialization & Hospital live in the URL – single source of truth
    const sp = searchParams.get("sp") ?? "All";
    const hospital = searchParams.get("hospital") ?? "All";

    const [search, setSearch] = useState("");
    const [min, setMin] = useState(-1);
    const [max, setMax] = useState(-1);
    const [sort, setSort] = useState("1");
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    useEffect(() => {
        dispatch(getSpecialization());
        dispatch(getDoctor());
        dispatch(getHospital());
    }, [dispatch]);

    // Lock body scroll while the mobile drawer is open
    useEffect(() => {
        document.body.style.overflow = isDrawerOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [isDrawerOpen]);

    const updateQuery = (key, value) => {
        const params = new URLSearchParams(searchParams.toString());
        if (!value || value === "All") {
            params.delete(key);
        } else {
            params.set(key, value);
        }
        const qs = params.toString();
        router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    };

    const setSpecialization = (name) => updateQuery("sp", name);
    const setHospitalParam = (name) => updateQuery("hospital", name);

    /* ── Derived data (replaces the manual filter()/setData flow) ── */
    const data = useMemo(() => {
        const q = search.toLowerCase().trim();

        const filtered = DoctorStateData.filter((p) => {
            if (!p.active) return false;

            const spName = p.specialization?.name || p.specialization || "";
            const spMatch =
                sp === "All" || String(spName).toLowerCase() === sp.toLowerCase();

            const hospName = p.hospital?.name || p.hospital || "";
            const hospMatch =
                hospital === "All" ||
                String(hospName).toLowerCase() === hospital.toLowerCase() ||
                String(p.hospital?._id || "") === hospital;

            const fee = Number(p.fees || p.consultationType?.[0]?.fees) || 500;
            const minMatch = min === -1 || fee >= Number(min);
            const maxMatch = max === -1 || fee <= Number(max);

            const searchMatch =
                !q ||
                (p.name || "").toLowerCase().includes(q) ||
                String(spName).toLowerCase().includes(q) ||
                (p.qualification || "").toLowerCase().includes(q) ||
                String(hospName).toLowerCase().includes(q) ||
                (p.city || "").toLowerCase().includes(q);

            return spMatch && hospMatch && minMatch && maxMatch && searchMatch;
        });

        const sorted = [...filtered];
        if (sort === "1")
            sorted.sort((x, y) =>
                String(y._id || "").localeCompare(String(x._id || ""))
            );
        else if (sort === "2")
            sorted.sort((x, y) => (Number(y.fees) || 0) - (Number(x.fees) || 0));
        else sorted.sort((x, y) => (Number(x.fees) || 0) - (Number(y.fees) || 0));

        return sorted;
    }, [DoctorStateData, sp, hospital, min, max, search, sort]);

    const activeSpecs = SpecializationStateData.filter((x) => x.active);
    const activeHospitals = HospitalStateData.filter((x) => x.active);
    const activeDoctorCount = DoctorStateData.filter((x) => x.active).length;
    const activeFilterCount =
        (sp !== "All" ? 1 : 0) +
        (hospital !== "All" ? 1 : 0) +
        (min !== -1 || max !== -1 ? 1 : 0);

    const resetFilters = () => {
        setMin(-1);
        setMax(-1);
        setSearch("");
        router.push(pathname, { scroll: false });
        setIsDrawerOpen(false);
    };

    /* ── Filter panel (called as a function, NOT used as <Component/>,
          so inputs don't lose focus on every keystroke) ── */
    const renderFilterContent = () => (
        <>
            {/* Specialization */}
            <div className="mb-4">
                <div className="mb-3 flex items-center gap-2 text-[0.82rem] font-extrabold uppercase tracking-wider text-[#091e3e]">
                    <Stethoscope className="h-4 w-4 text-sky-600" />
                    Specialization
                </div>

                <div className="flex flex-col gap-1.5">
                    <SpecButton
                        active={sp === "All"}
                        onClick={() => {
                            setSpecialization("All");
                            setIsDrawerOpen(false);
                        }}
                        label="All Specialists"
                        count={activeDoctorCount}
                    />
                    {activeSpecs.map((item) => {
                        const count = DoctorStateData.filter(
                            (x) =>
                                x.active &&
                                (x.specialization?.name === item.name ||
                                    x.specialization?._id === item._id)
                        ).length;
                        return (
                            <SpecButton
                                key={item._id}
                                active={sp === item.name}
                                onClick={() => {
                                    setSpecialization(item.name);
                                    setIsDrawerOpen(false);
                                }}
                                label={item.name}
                                count={count}
                            />
                        );
                    })}
                </div>
            </div>

            {/* Hospital Filter */}
            <div className="mb-4 border-t border-slate-200 pt-4">
                <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[0.82rem] font-extrabold uppercase tracking-wider text-[#091e3e]">
                        <Building2 className="h-4 w-4 text-emerald-600" />
                        Hospital / Clinic
                    </div>
                    {hospital !== "All" && (
                        <button
                            type="button"
                            onClick={() => setHospitalParam("All")}
                            className="text-[0.72rem] font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                            Reset
                        </button>
                    )}
                </div>

                <div className="flex flex-col gap-1.5 max-h-[220px] overflow-y-auto pr-1">
                    <SpecButton
                        active={hospital === "All"}
                        onClick={() => {
                            setHospitalParam("All");
                            setIsDrawerOpen(false);
                        }}
                        label="All Hospitals"
                        count={activeDoctorCount}
                    />
                    {activeHospitals.map((item) => {
                        const count = DoctorStateData.filter(
                            (x) =>
                                x.active &&
                                (x.hospital?.name === item.name ||
                                    x.hospital?._id === item._id ||
                                    x.hospital === item._id)
                        ).length;
                        return (
                            <SpecButton
                                key={item._id}
                                active={hospital.toLowerCase() === (item.name || "").toLowerCase()}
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
                    Consultation Fees
                </div>

                <div className="mb-3 grid grid-cols-2 gap-2">
                    {FEE_PRESETS.map((p) => (
                        <button
                            key={p.label}
                            type="button"
                            onClick={() => {
                                setMin(p.min);
                                setMax(p.max);
                            }}
                            className={`flex select-none items-center justify-center rounded-[10px] border-[1.5px] px-2.5 py-2 text-center text-[0.78rem] font-bold transition ${isPresetActive(p, min, max)
                                ? "border-sky-500 bg-sky-500 text-white shadow-[0_3px_10px_rgba(14,165,201,0.25)]"
                                : "border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-500 hover:bg-sky-500/5 hover:text-sky-500"
                                }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>

                <div className="mb-3 grid grid-cols-2 gap-2">
                    <FeeInput
                        label="Min Fee"
                        value={min}
                        placeholder="0"
                        onChange={setMin}
                    />
                    <FeeInput
                        label="Max Fee"
                        value={max}
                        placeholder="Any"
                        onChange={setMax}
                    />
                </div>

                <div className="flex gap-2 pt-1">
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="flex-1 rounded-full border border-slate-200 bg-slate-50 py-2 text-[0.78rem] font-bold text-slate-700 transition hover:bg-slate-100"
                    >
                        Reset
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsDrawerOpen(false)}
                        className="flex-1 rounded-full bg-gradient-to-br from-sky-500 to-[#0880a0] py-2 text-[0.78rem] font-bold text-white shadow-sm transition hover:opacity-90"
                    >
                        Apply Fee
                    </button>
                </div>
            </div>
        </>
    );

    return (
        <div className={`${jakarta.className} min-h-screen bg-slate-50`}>
            {/* <HeroSection title="Our Medical Specialists" /> */}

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
                            <h6 className="text-base font-bold">Filter Doctors</h6>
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

            {/* ══ Main listing ══ */}
            <div className="mx-auto w-full max-w-[1360px] px-3 py-6 sm:px-4">
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-6">
                    {/* Desktop sidebar */}
                    <div className="hidden lg:col-span-3 lg:block">
                        <div className="sticky top-5 rounded-[18px] border-[1.5px] border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.03)]">
                            <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2">
                                <h6 className="text-base font-bold text-slate-900">Filters</h6>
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

                    {/* Content */}
                    <div className="lg:col-span-9">
                        {/* Search + action toolbar */}
                        <div className="mb-3 rounded-[20px] border-[1.5px] border-slate-200 bg-white p-3.5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] sm:p-5">
                            {/* Search bar */}
                            <form
                                onSubmit={(e) => e.preventDefault()}
                                className="mb-3"
                                role="search"
                            >
                                <div className="flex w-full items-center rounded-full border-[1.5px] border-slate-300 bg-white py-1 pl-3 pr-1 shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition focus-within:border-sky-500 focus-within:shadow-[0_0_0_4px_rgba(14,165,201,0.12),0_4px_16px_rgba(14,165,201,0.08)] sm:pl-3.5 sm:pr-1.5 sm:py-[5px]">
                                    <div className="mr-2.5 grid h-8 w-8 flex-shrink-0 place-items-center rounded-full bg-sky-500/10 text-sky-500">
                                        <Stethoscope className="h-3.5 w-3.5" />
                                    </div>

                                    <input
                                        type="search"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search by doctor name, qualification, or specialty..."
                                        className="w-full bg-transparent py-1 text-[0.92rem] text-slate-900 outline-none placeholder:text-[0.8rem] placeholder:text-slate-400 sm:placeholder:text-[0.88rem] [&::-webkit-search-cancel-button]:hidden"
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
                                        className="flex flex-shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-br from-sky-500 to-[#0880a0] px-3.5 py-[7px] text-[0.76rem] font-bold text-white shadow-[0_3px_10px_rgba(14,165,201,0.28)] transition hover:from-[#f96b4b] hover:to-[#d8502e] hover:shadow-[0_4px_14px_rgba(249,107,75,0.35)] sm:px-[18px] sm:py-2 sm:text-[0.82rem]"
                                    >
                                        <Search className="h-3.5 w-3.5" />
                                        <span>Search</span>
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

                                {/* Count + active specialty chip */}
                                <div className="flex items-center gap-2">
                                    <small className="hidden text-[0.8rem] font-bold text-slate-500 sm:inline">
                                        Showing <span className="text-slate-900">{data.length}</span>{" "}
                                        Verified Specialists
                                    </small>
                                    {sp !== "All" && (
                                        <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[0.8rem] text-sky-700">
                                            Specialty: {sp}
                                            <button
                                                type="button"
                                                onClick={() => setSpecialization("All")}
                                                aria-label="Clear specialty"
                                            >
                                                <X className="h-3 w-3 cursor-pointer" />
                                            </button>
                                        </span>
                                    )}
                                    {hospital !== "All" && (
                                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[0.8rem] font-medium text-emerald-800">
                                            <Building2 className="h-3 w-3 text-emerald-600" />
                                            Hospital: {hospital}
                                            <button
                                                type="button"
                                                onClick={() => setHospitalParam("All")}
                                                aria-label="Clear hospital filter"
                                            >
                                                <X className="h-3 w-3 cursor-pointer text-emerald-600 hover:text-emerald-800" />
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
                                        value={sort}
                                        onChange={(e) => setSort(e.target.value)}
                                        className="h-9 min-w-[125px] cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 text-[0.8rem] outline-none focus:border-sky-500"
                                    >
                                        <option value="1">✨ Latest</option>
                                        <option value="2">💰 Fees: High → Low</option>
                                        <option value="3">🏷️ Fees: Low → High</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Grid: 2 cols on mobile, 3 on laptop */}
                        {data.length > 0 ? (
                            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5">
                                {data.map((item) => (
                                    <DoctorCard key={item._id} item={item} />
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-[20px] border-[1.5px] border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                                <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-sky-500/10 text-sky-500">
                                    <Stethoscope className="h-6 w-6" />
                                </div>
                                <h6 className="mb-1 text-base font-bold text-slate-900">
                                    No doctors found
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
                ? "border-sky-500 bg-sky-500 text-white shadow-[0_4px_12px_rgba(14,165,201,0.3)]"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-500 hover:bg-sky-500/5 hover:text-sky-500"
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
        <div>
            <label className="mb-1 block text-[0.72rem] font-bold text-slate-500">
                {label}
            </label>
            <div className="relative flex w-full items-center">
                <span className="pointer-events-none absolute left-2.5 text-[0.8rem] font-bold text-slate-400">
                    ₹
                </span>
                <input
                    type="number"
                    min={0}
                    value={value === -1 ? "" : value}
                    placeholder={placeholder}
                    onChange={(e) =>
                        onChange(e.target.value === "" ? -1 : Number(e.target.value))
                    }
                    className="w-full rounded-[10px] border-[1.5px] border-slate-200 bg-slate-50 py-2 pl-6 pr-2 text-[0.84rem] font-semibold text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-[3px] focus:ring-sky-500/10"
                />
            </div>
        </div>
    );
}

/* ───────────────────────── Export ─────────────────────────
   useSearchParams() must sit under a Suspense boundary in the App Router,
   otherwise `next build` fails for statically rendered pages. */

export default function DoctorsPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
            <DoctorsPageInner />
        </Suspense>
    );
}