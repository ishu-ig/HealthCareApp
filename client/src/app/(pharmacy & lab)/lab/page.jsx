"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { SlidersHorizontal, X } from "lucide-react"

import Labtest from "@/Components/Labtest"
import { getLabtestCategory } from "@/Redux/ActionCreators/LabtestCategoryActionCreators"
import { getLabtest } from "@/Redux/ActionCreators/LabtestActionCreators"
import { getLab } from "@/Redux/ActionCreators/LabActionCreators"

/* ───────── Small presentational helpers ───────── */

function FilterLink({ href, active, onClick, children }) {
    return (
        <Link
            href={href}
            scroll={false}
            onClick={onClick}
            className={`group flex cursor-pointer items-center gap-2.5 border-b border-[#f3f2ee] py-[11px] text-[0.84rem] font-medium no-underline transition-all duration-150 last:border-b-0 ${active
                ? "border-l-[3px] border-l-teal-500 bg-[#f0fdfa] pl-[15px] pr-[18px] text-teal-600"
                : "px-[18px] text-gray-700 hover:bg-[#fffbf0] hover:pl-6 hover:text-teal-600"
                }`}
        >
            <span
                className={`size-1.5 shrink-0 rounded-full transition-colors duration-150 ${active ? "bg-teal-500" : "bg-[#c7d8d4] group-hover:bg-teal-500"
                    }`}
            />
            {children}
        </Link>
    )
}

function SidebarCard({ title, children }) {
    return (
        <div className="overflow-hidden rounded-2xl border border-[#e8e6df] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-center gap-2 bg-[#1a1a2e] px-[18px] py-[13px] text-[0.7rem] font-bold uppercase tracking-[0.12em] text-[#f7f6f2]">
                <span className="size-[7px] shrink-0 rounded-full bg-teal-500" />
                {title}
            </div>
            {children}
        </div>
    )
}

const priceInputCls =
    "w-full rounded-[10px] border-[1.5px] border-[#e8e6df] bg-[#f7f6f2] px-3 py-[9px] text-[0.85rem] text-[#1a1a2e] outline-none transition-colors focus:border-teal-500 focus:bg-white"

/* ───────── Page content ───────── */

function LabtestShopContent() {
    const [data, setData] = useState([])
    const [search, setSearch] = useState("")
    const [min, setMin] = useState(0)
    const [max, setMax] = useState(1000)
    const [isFilterOpen, setIsFilterOpen] = useState(false)

    useEffect(() => {
        if (!isFilterOpen) return
        const prevOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"
        const onKeyDown = (e) => {
            if (e.key === "Escape") setIsFilterOpen(false)
        }
        window.addEventListener("keydown", onKeyDown)
        return () => {
            document.body.style.overflow = prevOverflow
            window.removeEventListener("keydown", onKeyDown)
        }
    }, [isFilterOpen])

    const LabtestCategoryStateData = useSelector((s) => s.LabtestCategoryStateData)
    const LabStateData = useSelector((s) => s.LabStateData)
    const LabtestStateData = useSelector((s) => s.LabtestStateData)
    const dispatch = useDispatch()
    const searchParams = useSearchParams()

    const activeLc = searchParams.get("lc") ?? "All"
    const activeLb = searchParams.get("lb") ?? "All"

    useEffect(() => {
        dispatch(getLabtestCategory())
        dispatch(getLabtest())
        dispatch(getLab())
    }, [dispatch])

    /* ── helpers ── */
    const nameOf = (v) => (typeof v === "object" ? v?.name : v)

    function postSearch(e) {
        e.preventDefault()
        const ch = search.toLowerCase()
        setData(
            LabtestStateData.filter((x) => {
                const categoryName = nameOf(x.labtestCategory)?.toLowerCase() ?? ""
                const labName = nameOf(x.lab)?.toLowerCase() ?? ""
                return (
                    x.active &&
                    (categoryName.includes(ch) ||
                        labName.includes(ch) ||
                        x.description?.toLowerCase().includes(ch) ||
                        x.name?.toLowerCase().includes(ch))
                )
            })
        )
    }

    function sortFilter(option) {
        const sorted = [...data]
        if (option === "1") sorted.sort((x, y) => y._id.localeCompare(x._id))
        else if (option === "2") sorted.sort((x, y) => y.finalPrice - x.finalPrice)
        else sorted.sort((x, y) => x.finalPrice - y.finalPrice)
        setData(sorted)
    }

    function filterByCategory(lc = "All", min = -1, max = -1) {
        setSearch("")
        setData(
            LabtestStateData.filter((p) => {
                const category = nameOf(p.labtestCategory)?.toLowerCase().trim() ?? ""
                const selected = lc.toLowerCase().trim()
                return (
                    (selected === "all" || selected === category) &&
                    (min === -1 || p.finalPrice >= min) &&
                    (max === -1 || p.finalPrice <= max)
                )
            })
        )
    }

    function filterByLab(lb = "All", min = -1, max = -1) {
        setSearch("")
        setData(
            LabtestStateData.filter((p) => {
                const lab = nameOf(p.lab)?.toLowerCase().trim() ?? ""
                const selected = lb.toLowerCase().trim()
                return (
                    (selected === "all" || selected === lab) &&
                    (min === -1 || p.finalPrice >= min) &&
                    (max === -1 || p.finalPrice <= max)
                )
            })
        )
    }

    function applyPriceFilter(e, onClose) {
        e.preventDefault()
        activeLb !== "All"
            ? filterByLab(activeLb, min, max)
            : filterByCategory(activeLc, min, max)
        if (onClose) onClose()
    }

    const hasPriceFilter = min !== 0 || max !== 1000
    const activeFilterCount =
        (activeLc !== "All" ? 1 : 0) +
        (activeLb !== "All" ? 1 : 0) +
        (hasPriceFilter ? 1 : 0)

    const renderFilterContent = (onClose) => (
        <>
            <SidebarCard title="Test Category">
                <div className="max-h-[260px] overflow-y-auto lg:max-h-none">
                    <FilterLink
                        href="/labtest/shop?lc=All"
                        active={activeLc === "All" && activeLb === "All"}
                        onClick={onClose}
                    >
                        All Categories
                    </FilterLink>
                    {(LabtestCategoryStateData || [])
                        .filter((x) => x.active)
                        .map((item) => (
                            <FilterLink
                                key={item._id}
                                href={`/labtest/shop?lc=${encodeURIComponent(item.name)}`}
                                active={activeLc === item.name}
                                onClick={onClose}
                            >
                                {item.name}
                            </FilterLink>
                        ))}
                </div>
            </SidebarCard>

            <SidebarCard title="Lab Partner">
                <div className="max-h-[260px] overflow-y-auto lg:max-h-none">
                    <FilterLink
                        href="/labtest/shop?lb=All"
                        active={activeLb === "All"}
                        onClick={onClose}
                    >
                        All Labs
                    </FilterLink>
                    {(LabStateData || [])
                        .filter((x) => x.active)
                        .map((item) => (
                            <FilterLink
                                key={item._id}
                                href={`/labtest/shop?lb=${encodeURIComponent(item.name)}`}
                                active={activeLb === item.name}
                                onClick={onClose}
                            >
                                {item.name}
                            </FilterLink>
                        ))}
                </div>
            </SidebarCard>

            {/* Price filter */}
            <div className="rounded-2xl border border-[#e8e6df] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                <p className="mb-3.5 flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-gray-400 after:h-px after:flex-1 after:bg-[#e8e6df] after:content-['']">
                    Price Range
                </p>
                <form onSubmit={(e) => applyPriceFilter(e, onClose)}>
                    <div className="mb-3.5 grid grid-cols-2 gap-2.5">
                        <div>
                            <label className="mb-[5px] block text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-gray-400">
                                Min (₹)
                            </label>
                            <input
                                type="number"
                                value={min}
                                placeholder="0"
                                onChange={(e) => setMin(Number(e.target.value))}
                                className={priceInputCls}
                            />
                        </div>
                        <div>
                            <label className="mb-[5px] block text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-gray-400">
                                Max (₹)
                            </label>
                            <input
                                type="number"
                                value={max}
                                placeholder="1000"
                                onChange={(e) => setMax(Number(e.target.value))}
                                className={priceInputCls}
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="w-full cursor-pointer rounded-[10px] bg-[#1a1a2e] p-[11px] text-[0.84rem] font-semibold tracking-[0.03em] text-[#f7f6f2] transition hover:bg-teal-500 hover:text-[#1a1a2e] active:scale-[0.98]"
                    >
                        Apply Filter
                    </button>
                </form>
            </div>
        </>
    )

    useEffect(() => {
        if (LabtestStateData.length) {
            activeLb !== "All"
                ? filterByLab(activeLb, min, max)
                : filterByCategory(activeLc, min, max)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [LabtestStateData, searchParams])

    return (
        <>
            <div className="min-h-screen bg-[#f7f6f2] font-outfit">
                {/* ── Hero ── */}
                <div className="relative overflow-hidden bg-[#0c2340] px-6 py-9 min-[900px]:px-12 min-[900px]:pb-[52px] min-[900px]:pt-14">
                    {/* glow */}
                    <div className="pointer-events-none absolute -right-[60px] -top-[60px] size-80 rounded-full bg-[radial-gradient(circle,rgba(20,184,166,0.2)_0%,transparent_70%)]" />
                    {/* emoji watermark */}
                    <span className="pointer-events-none absolute right-12 top-1/2 hidden -translate-y-1/2 text-[96px] opacity-[0.12] min-[900px]:block">
                        🧪
                    </span>

                    <p className="mb-3 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-teal-400">
                        Diagnostics &amp; Testing
                    </p>
                    <h1 className="mb-2.5 font-dm-serif text-[1.9rem] leading-[1.15] text-[#f0fdf4] min-[900px]:text-[2.6rem]">
                        Lab Test Shop
                    </h1>
                    <p className="text-[0.9rem] font-normal text-slate-400">
                        Book accurate, affordable diagnostics from certified labs
                    </p>
                </div>

                {/* ── Layout ── */}
                <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-8 px-4 pb-12 pt-6 md:px-8 lg:grid-cols-[260px_1fr] lg:pb-16 lg:pt-9">
                    {/* ── Desktop Sidebar ── */}
                    <aside className="hidden lg:flex lg:flex-col lg:gap-5">
                        {renderFilterContent()}
                    </aside>

                    {/* ── Main ── */}
                    <main className="flex flex-col gap-5">
                        {/* Toolbar */}
                        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#e8e6df] bg-white px-4 py-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] md:flex-nowrap">
                            <form onSubmit={postSearch} className="flex min-w-0 flex-1 basis-full md:basis-auto">
                                <input
                                    type="search"
                                    placeholder="Search tests, labs, categories…"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="min-w-0 flex-1 rounded-l-[10px] border-[1.5px] border-r-0 border-[#e8e6df] bg-[#f7f6f2] px-4 py-2.5 text-[0.88rem] text-[#1a1a2e] outline-none transition-colors focus:border-teal-500 focus:bg-white"
                                />
                                <button
                                    type="submit"
                                    className="cursor-pointer whitespace-nowrap rounded-r-[10px] bg-teal-500 px-5 py-2.5 text-[0.85rem] font-bold text-[#1a1a2e] transition-colors hover:bg-teal-600 hover:text-white"
                                >
                                    Search
                                </button>
                            </form>

                            <div className="hidden h-9 w-px shrink-0 bg-[#e8e6df] md:block" />

                            <div className="flex w-full items-center justify-between gap-2.5 md:w-auto">
                                <button
                                    type="button"
                                    onClick={() => setIsFilterOpen(true)}
                                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#e8e6df] bg-[#f7f6f2] px-3.5 py-2.5 text-[0.85rem] font-semibold text-[#1a1a2e] transition hover:border-teal-500 hover:bg-teal-50 lg:hidden"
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
                                    onChange={(e) => sortFilter(e.target.value)}
                                    className="min-w-[140px] flex-1 cursor-pointer rounded-[10px] border-[1.5px] border-[#e8e6df] bg-[#f7f6f2] px-3.5 py-2.5 text-[0.85rem] text-gray-700 outline-none transition-colors focus:border-teal-500 md:min-w-[180px] md:flex-none"
                                >
                                    <option value="1">Latest</option>
                                    <option value="2">Price: High to Low</option>
                                    <option value="3">Price: Low to High</option>
                                </select>
                            </div>
                        </div>

                        {/* Results count */}
                        <div className="flex items-center justify-between px-1">
                            <span className="text-[0.8rem] font-medium text-gray-400">
                                Showing <strong className="text-[#1a1a2e]">{data.length}</strong>{" "}
                                result{data.length !== 1 ? "s" : ""}
                            </span>
                        </div>

                        <Labtest data={data} />
                    </main>
                </div>
            </div>

            {/* ── Mobile & Tablet Bottom-Up Filter Popup ── */}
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
                aria-label="Filter Lab Tests"
                className={`fixed inset-x-0 bottom-0 z-[51] flex max-h-[85vh] flex-col rounded-t-3xl bg-[#f7f6f2] shadow-[0_-12px_40px_rgba(12,35,64,0.22)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden ${
                    isFilterOpen ? "translate-y-0" : "pointer-events-none translate-y-full"
                }`}
            >
                <div className="flex justify-center rounded-t-3xl bg-white pt-2.5 pb-1">
                    <span className="h-1 w-10 rounded-full bg-slate-300" />
                </div>
                <div className="flex items-center justify-between border-b border-[#e8e6df] bg-white px-5 py-3">
                    <div className="flex items-center gap-2">
                        <SlidersHorizontal className="h-4 w-4 text-teal-600" />
                        <h2 className="text-base font-bold text-[#1a1a2e]">Filter Lab Tests</h2>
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
                        className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#1a1a2e]"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 [-webkit-overflow-scrolling:touch]">
                    {renderFilterContent(() => setIsFilterOpen(false))}
                </div>

                <div className="border-t border-[#e8e6df] bg-white px-4 py-3">
                    <button
                        type="button"
                        onClick={() => setIsFilterOpen(false)}
                        className="w-full cursor-pointer rounded-xl bg-teal-500 py-3 text-sm font-bold text-[#1a1a2e] transition hover:bg-teal-600 hover:text-white active:scale-[0.99]"
                    >
                        Show {data.length} Result{data.length !== 1 ? "s" : ""}
                    </button>
                </div>
            </div>
        </>
    )
}

/* useSearchParams() must sit under a Suspense boundary in the App Router */
export default function LabtestShopPage() {
    return (
        <Suspense fallback={null}>
            <LabtestShopContent />
        </Suspense>
    )
}