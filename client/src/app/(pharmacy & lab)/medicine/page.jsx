"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { Pill, Search, SlidersHorizontal, X, XCircle } from "lucide-react";

import Medicine from "@/Components/Medicine";
import { getMedicineCategory } from "@/Redux/ActionCreators/MedicineCategoryActionCreators";
import { getMedicine } from "@/Redux/ActionCreators/MedicineActionCreators";

const outfit = { className: "" };
const dmSerif = { className: "" };

const card =
    "rounded-2xl border border-[#e2ece9] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]";

/* ───────────── Page ───────────── */

function MedicineShopInner() {
    const dispatch = useDispatch();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const MedicineCategoryStateData =
        useSelector((state) => state.MedicineCategoryStateData) || [];
    const MedicineStateData = useSelector((state) => state.MedicineStateData) || [];

    // Category lives in the URL (?mc=<id>)
    const activeMc = searchParams.get("mc") ?? "All";

    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("1");

    // Draft inputs vs. values applied on submit
    const [min, setMin] = useState("");
    const [max, setMax] = useState("");
    const [fees, setFees] = useState({ min: null, max: null });
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    useEffect(() => {
        if (!isFilterOpen) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKeyDown = (e) => {
            if (e.key === "Escape") setIsFilterOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [isFilterOpen]);

    useEffect(() => {
        dispatch(getMedicineCategory());
        dispatch(getMedicine());
    }, [dispatch]);

    const data = useMemo(() => {
        const q = search.toLowerCase().trim();

        const filtered = MedicineStateData.filter((p) => {
            if (!p.active) return false;

            const price = Number(p.finalPrice);
            const mcOk = activeMc === "All" || p.medicineCategory?._id === activeMc;
            const minOk = fees.min === null || price >= fees.min;
            const maxOk = fees.max === null || price <= fees.max;

            const searchOk =
                !q ||
                p.medicineCategory?.name?.toLowerCase().includes(q) ||
                p.description?.toLowerCase().includes(q) ||
                p.name?.toLowerCase().includes(q);

            return mcOk && minOk && maxOk && searchOk;
        });

        const sorted = [...filtered];
        if (sort === "1")
            sorted.sort((a, b) => String(b._id || "").localeCompare(String(a._id || "")));
        else if (sort === "2")
            sorted.sort((a, b) => (Number(b.finalPrice) || 0) - (Number(a.finalPrice) || 0));
        else sorted.sort((a, b) => (Number(a.finalPrice) || 0) - (Number(b.finalPrice) || 0));

        return sorted;
    }, [MedicineStateData, activeMc, fees, search, sort]);

    const applyPriceFilter = (e, onClose) => {
        e.preventDefault();
        setFees({
            min: min === "" ? null : Number(min),
            max: max === "" ? null : Number(max),
        });
        if (onClose) onClose();
    };

    const resetPrice = () => {
        setMin("");
        setMax("");
        setFees({ min: null, max: null });
    };

    const hasFeeFilter = fees.min !== null || fees.max !== null;
    const activeFilterCount = (activeMc !== "All" ? 1 : 0) + (hasFeeFilter ? 1 : 0);
    const categories = MedicineCategoryStateData.filter((x) => x.active);

    const renderFilterContent = (onClose) => (
        <>
            <div className={`${card} overflow-hidden`}>
                <div className="flex items-center gap-2 bg-[#0c2340] px-[18px] py-[13px] text-[0.7rem] font-bold uppercase tracking-[0.12em] text-green-50">
                    <span className="h-[7px] w-[7px] shrink-0 rounded-full bg-teal-500" />
                    Medicine Category
                </div>

                <div className="max-h-[300px] overflow-y-auto lg:max-h-none">
                    <CategoryLink
                        href={`${pathname}?mc=All`}
                        active={activeMc === "All"}
                        label="All Medicines"
                        onClick={onClose}
                    />
                    {categories.map((item) => (
                        <CategoryLink
                            key={item._id}
                            href={`${pathname}?mc=${item._id}`}
                            active={activeMc === item._id}
                            label={item.name}
                            onClick={onClose}
                        />
                    ))}
                </div>
            </div>

            <div className={`${card} p-5`}>
                <p className="mb-3.5 flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-gray-400 after:h-px after:flex-1 after:bg-[#e2ece9] after:content-['']">
                    Price Range
                </p>

                <form onSubmit={(e) => applyPriceFilter(e, onClose)}>
                    <div className="mb-3.5 grid grid-cols-2 gap-2.5">
                        <PriceInput label="Min (₹)" value={min} onChange={setMin} />
                        <PriceInput label="Max (₹)" value={max} onChange={setMax} />
                    </div>

                    <button
                        type="submit"
                        className="w-full rounded-[10px] bg-[#0c2340] py-[11px] text-[0.84rem] font-semibold tracking-wide text-green-50 transition hover:bg-teal-500 hover:text-[#0c2340] active:scale-[0.98]"
                    >
                        Apply Filter
                    </button>

                    {hasFeeFilter && (
                        <button
                            type="button"
                            onClick={resetPrice}
                            className="mt-2 w-full rounded-[10px] border border-[#e2ece9] bg-[#f4f7f6] py-2.5 text-[0.8rem] font-semibold text-gray-600 transition hover:bg-gray-100"
                        >
                            Reset
                        </button>
                    )}
                </form>
            </div>
        </>
    );

    return (
        <>
            <div className={`${outfit.className} min-h-screen bg-[#f4f7f6]`}>
                {/* ══ Hero ══ */}
                <div className="relative overflow-hidden bg-[#0c2340] px-6 py-9 md:px-12 md:py-14">
                    <div className="pointer-events-none absolute -right-10 -top-20 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(20,184,166,0.2)_0%,transparent_70%)]" />
                    <Pill className="pointer-events-none absolute right-[52px] top-1/2 hidden h-24 w-24 -translate-y-1/2 text-white opacity-10 md:block" />

                    <p className="mb-3 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-teal-300">
                        Pharmacy &amp; Wellness
                    </p>
                    <h1 className={`${dmSerif.className} mb-2.5 text-[1.9rem] leading-[1.15] text-green-50 md:text-[2.6rem]`}>
                        Medicine Shop
                    </h1>
                    <p className="text-[0.9rem] text-slate-400">
                        Genuine medicines delivered fast, right to your door
                    </p>
                </div>

                {/* ══ Layout ══ */}
                <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-8 px-4 pb-12 pt-6 md:px-8 md:pb-16 md:pt-9 lg:grid-cols-[260px_1fr]">
                    {/* ── Desktop Sidebar ── */}
                    <aside className="hidden lg:flex lg:flex-col lg:gap-5">
                        {renderFilterContent()}
                    </aside>

                    {/* ── Main ── */}
                    <main className="flex min-w-0 flex-col gap-5">
                        {/* Toolbar */}
                        <div className={`${card} flex flex-wrap items-center gap-3 px-4 py-3.5 md:flex-nowrap`}>
                            <form
                                role="search"
                                onSubmit={(e) => e.preventDefault()}
                                className="flex min-w-0 flex-1 basis-full md:basis-auto"
                            >
                                <div className="relative flex-1">
                                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="search"
                                        placeholder="Search medicines, categories…"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="w-full rounded-l-[10px] border-[1.5px] border-r-0 border-[#e2ece9] bg-[#f4f7f6] py-2.5 pl-10 pr-9 text-[0.88rem] text-[#0c2340] outline-none transition focus:border-teal-500 focus:bg-white [&::-webkit-search-cancel-button]:hidden"
                                    />
                                    {search && (
                                        <button
                                            type="button"
                                            onClick={() => setSearch("")}
                                            aria-label="Clear search"
                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            <XCircle className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                                <button
                                    type="submit"
                                    className="whitespace-nowrap rounded-r-[10px] bg-teal-500 px-5 py-2.5 text-[0.85rem] font-bold text-[#0c2340] transition hover:bg-teal-600 hover:text-white"
                                >
                                    Search
                                </button>
                            </form>

                            <div className="hidden h-9 w-px shrink-0 bg-[#e2ece9] md:block" />

                            <div className="flex w-full items-center justify-between gap-2.5 md:w-auto">
                                <button
                                    type="button"
                                    onClick={() => setIsFilterOpen(true)}
                                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#e2ece9] bg-[#f4f7f6] px-3.5 py-2.5 text-[0.85rem] font-semibold text-[#0c2340] transition hover:border-teal-500 hover:bg-teal-50 lg:hidden"
                                >
                                    <SlidersHorizontal className="h-4 w-4 text-teal-600" />
                                    <span>Filters</span>
                                    {activeFilterCount > 0 && (
                                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-500 px-1.5 text-[0.7rem] font-bold text-white">
                                            {activeFilterCount}
                                        </span>
                                    )}
                                </button>

                                <select
                                    value={sort}
                                    onChange={(e) => setSort(e.target.value)}
                                    className="min-w-[140px] flex-1 cursor-pointer rounded-[10px] border-[1.5px] border-[#e2ece9] bg-[#f4f7f6] px-3.5 py-2.5 text-[0.85rem] text-gray-700 outline-none transition focus:border-teal-500 md:min-w-[180px] md:flex-none"
                                >
                                    <option value="1">Latest</option>
                                    <option value="2">Price: High to Low</option>
                                    <option value="3">Price: Low to High</option>
                                </select>
                            </div>
                        </div>

                        {/* Results count */}
                        <div className="px-1">
                            <span className="text-[0.8rem] font-medium text-gray-400">
                                Showing <strong className="text-[#0c2340]">{data.length}</strong>{" "}
                                result{data.length !== 1 ? "s" : ""}
                            </span>
                        </div>

                        <Medicine data={data} />
                    </main>
                </div>
            </div>

            {/* ══ Mobile & Tablet Bottom-Up Filter Popup ══ */}
            <div
                onClick={() => setIsFilterOpen(false)}
                aria-hidden={!isFilterOpen}
                className={`fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden ${
                    isFilterOpen ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Filter Medicines"
                className={`fixed inset-x-0 bottom-0 z-[51] flex max-h-[85vh] flex-col rounded-t-3xl bg-[#f4f7f6] shadow-[0_-12px_40px_rgba(12,35,64,0.22)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden ${
                    isFilterOpen ? "translate-y-0" : "pointer-events-none translate-y-full"
                }`}
            >
                <div className="flex justify-center bg-white pt-2.5 pb-1 rounded-t-3xl">
                    <span className="h-1 w-10 rounded-full bg-slate-300" />
                </div>
                <div className="flex items-center justify-between border-b border-[#e2ece9] bg-white px-5 py-3">
                    <div className="flex items-center gap-2">
                        <SlidersHorizontal className="h-4 w-4 text-teal-600" />
                        <h2 className="text-base font-bold text-[#0c2340]">Filter Medicines</h2>
                        {activeFilterCount > 0 && (
                            <span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-bold text-teal-700">
                                {activeFilterCount}
                            </span>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsFilterOpen(false)}
                        aria-label="Close filters"
                        className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#0c2340]"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 [-webkit-overflow-scrolling:touch]">
                    {renderFilterContent(() => setIsFilterOpen(false))}
                </div>

                <div className="border-t border-[#e2ece9] bg-white px-4 py-3">
                    <button
                        type="button"
                        onClick={() => setIsFilterOpen(false)}
                        className="w-full rounded-xl bg-teal-500 py-3 text-sm font-bold text-[#0c2340] transition hover:bg-teal-600 hover:text-white active:scale-[0.99]"
                    >
                        Show {data.length} Result{data.length !== 1 ? "s" : ""}
                    </button>
                </div>
            </div>
        </>
    );
}

/* ───────────── Small pieces ───────────── */

function CategoryLink({ href, active, label, onClick }) {
    return (
        <Link
            href={href}
            scroll={false}
            onClick={onClick}
            className={`group flex cursor-pointer items-center gap-2.5 border-b border-[#f0f7f5] py-[11px] text-[0.84rem] font-medium no-underline transition-all last:border-b-0 ${active
                ? "border-l-[3px] border-l-teal-500 bg-teal-50 pl-[15px] pr-[18px] text-teal-600"
                : "px-[18px] text-gray-700 hover:bg-teal-50 hover:pl-6 hover:text-teal-600"
                }`}
        >
            <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${active ? "bg-teal-500" : "bg-[#c7d8d4] group-hover:bg-teal-500"
                    }`}
            />
            <span className="truncate">{label}</span>
        </Link>
    );
}

function PriceInput({ label, value, onChange }) {
    return (
        <div>
            <label className="mb-1.5 block text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-gray-400">
                {label}
            </label>
            <input
                type="number"
                min={0}
                value={value}
                placeholder="Any"
                onChange={(e) => onChange(e.target.value)}
                className="w-full rounded-[10px] border-[1.5px] border-[#e2ece9] bg-[#f4f7f6] px-3 py-[9px] text-[0.85rem] text-[#0c2340] outline-none transition focus:border-teal-500 focus:bg-white"
            />
        </div>
    );
}

/* useSearchParams() must sit under Suspense in the App Router */
export default function MedicineShopPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#f4f7f6]" />}>
            <MedicineShopInner />
        </Suspense>
    );
}