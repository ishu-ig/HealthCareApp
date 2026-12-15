"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
    Search,
    SlidersHorizontal,
    X,
    XCircle,
    ShieldCheck,
    Clock,
    Droplets,
    CheckCircle2,
    Sparkles,
    ArrowRight,
    Eye,
    IndianRupee,
    Home,
} from "lucide-react";

import { getHealthPackage } from "@/Redux/ActionCreators/HealthPackageActionCreators";

const BACKEND = (process.env.NEXT_PUBLIC_BACKEND_SERVER || "http://localhost:8000").replace(/\/+$/, "");
const FALLBACK_IMG =
    "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=600&auto=format&fit=crop&q=80";

const DEFAULT_PACKAGES = [
    {
        _id: "pkg-1",
        name: "Basic Health Checkup",
        category: "Full Body",
        price: 999,
        mrp: 1499,
        testsCount: 32,
        reportTime: "12 Hours",
        fasting: "8–10 hrs fasting",
        homeCollection: true,
        popular: true,
        image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=600",
        features: [
            "Complete Blood Count (CBC)",
            "Blood Sugar Fasting",
            "Lipid Profile Screen",
            "Liver & Kidney Basic Panel",
            "Free Doctor Tele-Consultation",
        ],
    },
    {
        _id: "pkg-2",
        name: "Advanced Cardiac Screen",
        category: "Cardiac",
        price: 1999,
        mrp: 2999,
        testsCount: 48,
        reportTime: "16 Hours",
        fasting: "10–12 hrs fasting",
        homeCollection: true,
        popular: true,
        image: "https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=600",
        features: [
            "Lipid Profile Extensive",
            "ECG (Lead-II) Test",
            "hs-CRP Cardiac Biomarker",
            "HbA1c & Blood Glucose",
            "Cardiologist Consultation",
        ],
    },
    {
        _id: "pkg-3",
        name: "Comprehensive Full Body",
        category: "Full Body",
        price: 2999,
        mrp: 4500,
        testsCount: 85,
        reportTime: "12 Hours",
        fasting: "10–12 hrs fasting",
        homeCollection: true,
        popular: true,
        image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=600",
        features: [
            "85+ Essential Body Tests",
            "Liver & Kidney Function Tests",
            "Thyroid Profile (T3, T4, TSH)",
            "Vitamin D & Vitamin B12",
            "Iron & Electrolytes Panel",
        ],
    },
    {
        _id: "pkg-4",
        name: "Women's Wellness Package",
        category: "Women's Health",
        price: 1499,
        mrp: 2299,
        testsCount: 54,
        reportTime: "18 Hours",
        fasting: "8 hrs fasting",
        homeCollection: true,
        popular: false,
        image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=600",
        features: [
            "Hemoglobin & Iron Panel",
            "Vitamin D & B12 Levels",
            "Thyroid Function Test",
            "Calcium & Bone Health",
            "Gynecologist Tele-Consult",
        ],
    },
    {
        _id: "pkg-5",
        name: "Diabetes Management Plan",
        category: "Diabetes",
        price: 1199,
        mrp: 1799,
        testsCount: 38,
        reportTime: "10 Hours",
        fasting: "8–10 hrs fasting",
        homeCollection: true,
        popular: true,
        image: "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=600",
        features: [
            "HbA1c (3-Month Average)",
            "Fasting & PP Blood Sugar",
            "Kidney Microalbumin Panel",
            "Lipid Profile Screen",
            "Diabetologist Consultation",
        ],
    },
    {
        _id: "pkg-6",
        name: "Senior Citizen Care Plus",
        category: "Senior Care",
        price: 3499,
        mrp: 5200,
        testsCount: 92,
        reportTime: "24 Hours",
        fasting: "10–12 hrs fasting",
        homeCollection: true,
        popular: false,
        image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600",
        features: [
            "92+ Geriatric Parameters",
            "Cardiac & Arthritis Markers",
            "Kidney, Liver & Thyroid Panel",
            "Vitamin D, B12 & Calcium",
            "Free Home Phlebotomist Visit",
        ],
    },
    {
        _id: "pkg-7",
        name: "Thyroid & Energy Panel",
        category: "Thyroid & Wellness",
        price: 799,
        mrp: 1299,
        testsCount: 22,
        reportTime: "12 Hours",
        fasting: "No fasting needed",
        homeCollection: true,
        popular: false,
        image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600",
        features: [
            "TSH, Free T3 & Free T4",
            "Vitamin B12 & Ferritin",
            "Complete Blood Count (CBC)",
            "Digital Smart Report",
        ],
    },
    {
        _id: "pkg-8",
        name: "Executive Annual Shield",
        category: "Full Body",
        price: 4499,
        mrp: 6800,
        testsCount: 110,
        reportTime: "24 Hours",
        fasting: "12 hrs fasting",
        homeCollection: true,
        popular: true,
        image: "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=600",
        features: [
            "110+ Comprehensive Biomarkers",
            "Complete Cardiac & Cancer Markers",
            "Hormone, Thyroid & Vitamin Panel",
            "Liver, Renal & Electrolyte Tests",
            "Priority Specialist Review",
        ],
    },
];

const CATEGORIES = [
    "All",
    "Full Body",
    "Cardiac",
    "Diabetes",
    "Women's Health",
    "Senior Care",
    "Thyroid & Wellness",
];

const PRICE_PRESETS = [
    { label: "All Prices", min: "", max: "" },
    { label: "Under ₹1,000", min: "0", max: "1000" },
    { label: "₹1,000 – ₹2,500", min: "1000", max: "2500" },
    { label: "₹2,500+", min: "2500", max: "" },
];

function parseNumericPrice(val) {
    if (typeof val === "number") return val;
    const cleaned = String(val || "0").replace(/[^0-9.]/g, "");
    return Number(cleaned) || 0;
}

function resolveImg(raw) {
    if (!raw) return FALLBACK_IMG;
    const clean = String(raw).trim().replace(/\\/g, "/").replace(/^\/+/, "");
    if (/^(https?:|data:|blob:)/i.test(clean)) return clean;
    return `${BACKEND}/${clean}`;
}

function PackagesPageInner() {
    const dispatch = useDispatch();
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const HealthPackageStateData = useSelector((s) => s.HealthPackageStateData) || [];

    const category = searchParams.get("cat") ?? "All";

    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("popular");
    const [min, setMin] = useState("");
    const [max, setMax] = useState("");
    const [appliedPrice, setAppliedPrice] = useState({ min: null, max: null });
    const [homeOnly, setHomeOnly] = useState(false);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedPkg, setSelectedPkg] = useState(null);

    useEffect(() => {
        dispatch(getHealthPackage());
    }, [dispatch]);

    useEffect(() => {
        document.body.style.overflow = isDrawerOpen || selectedPkg ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [isDrawerOpen, selectedPkg]);

    const setCategoryParam = (val) => {
        const params = new URLSearchParams(searchParams.toString());
        if (!val || val === "All") params.delete("cat");
        else params.set("cat", val);
        const qs = params.toString();
        router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    };

    const normalizedPackages = useMemo(() => {
        const source =
            Array.isArray(HealthPackageStateData) && HealthPackageStateData.length > 0
                ? HealthPackageStateData.filter((x) => x.active !== false)
                : DEFAULT_PACKAGES;

        return source.map((pkg, idx) => {
            const numPrice = parseNumericPrice(pkg.price) || 999;
            const features =
                Array.isArray(pkg.features) && pkg.features.length > 0
                    ? pkg.features
                    : Array.isArray(pkg.tests) && pkg.tests.length > 0
                    ? pkg.tests.map((t) => (typeof t === "string" ? t : t.name || "Clinical Test"))
                    : DEFAULT_PACKAGES[idx % DEFAULT_PACKAGES.length].features;

            return {
                ...pkg,
                _id: pkg._id || `pkg-${idx}`,
                category: pkg.category || "Full Body",
                numPrice,
                mrp: pkg.mrp ? parseNumericPrice(pkg.mrp) : Math.round(numPrice * 1.4),
                testsCount: pkg.testsCount || features.length * 8,
                reportTime: pkg.reportTime || "12–24 Hours",
                fasting: pkg.fasting || "8–10 hrs fasting",
                homeCollection: pkg.homeCollection !== false,
                imgSrc: resolveImg(pkg.image || pkg.pic),
                features,
            };
        });
    }, [HealthPackageStateData]);

    const filteredPackages = useMemo(() => {
        const q = search.toLowerCase().trim();

        const list = normalizedPackages.filter((pkg) => {
            const catOk =
                category === "All" ||
                pkg.category.toLowerCase() === category.toLowerCase();

            const minOk = appliedPrice.min === null || pkg.numPrice >= appliedPrice.min;
            const maxOk = appliedPrice.max === null || pkg.numPrice <= appliedPrice.max;
            const homeOk = !homeOnly || pkg.homeCollection;

            const searchOk =
                !q ||
                pkg.name.toLowerCase().includes(q) ||
                pkg.category.toLowerCase().includes(q) ||
                pkg.features.some((f) => f.toLowerCase().includes(q));

            return catOk && minOk && maxOk && homeOk && searchOk;
        });

        const sorted = [...list];
        if (sort === "low") sorted.sort((a, b) => a.numPrice - b.numPrice);
        else if (sort === "high") sorted.sort((a, b) => b.numPrice - a.numPrice);
        else if (sort === "tests") sorted.sort((a, b) => b.testsCount - a.testsCount);
        else sorted.sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0));

        return sorted;
    }, [normalizedPackages, category, appliedPrice, homeOnly, search, sort]);

    const applyPriceFilter = (e) => {
        e.preventDefault();
        setAppliedPrice({
            min: min !== "" ? Number(min) : null,
            max: max !== "" ? Number(max) : null,
        });
        setIsDrawerOpen(false);
    };

    const applyPreset = (p) => {
        setMin(p.min);
        setMax(p.max);
        setAppliedPrice({
            min: p.min !== "" ? Number(p.min) : null,
            max: p.max !== "" ? Number(p.max) : null,
        });
        setIsDrawerOpen(false);
    };

    const clearAll = () => {
        setSearch("");
        setMin("");
        setMax("");
        setAppliedPrice({ min: null, max: null });
        setHomeOnly(false);
        setSort("popular");
        setCategoryParam("All");
        setIsDrawerOpen(false);
    };

    const hasActiveFilters =
        category !== "All" ||
        search.trim() !== "" ||
        appliedPrice.min !== null ||
        appliedPrice.max !== null ||
        homeOnly;

    const renderFilterContent = () => (
        <div className="space-y-4">
            {/* Categories */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="flex items-center gap-2 bg-[#091E3E] px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-white">
                    <span className="h-2 w-2 rounded-full bg-[#06A3DA]" />
                    Package Category
                </div>
                <div className="divide-y divide-slate-100">
                    {CATEGORIES.map((cat) => {
                        const active = category === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                    setCategoryParam(cat);
                                    setIsDrawerOpen(false);
                                }}
                                className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer border-0 ${
                                    active
                                        ? "border-l-4 border-l-[#06A3DA] bg-sky-50 text-[#0484B8] font-bold"
                                        : "bg-white text-slate-600 hover:bg-slate-50 hover:text-[#06A3DA]"
                                }`}
                            >
                                <span>{cat}</span>
                                <span
                                    className={`h-1.5 w-1.5 rounded-full ${
                                        active ? "bg-[#06A3DA]" : "bg-slate-200"
                                    }`}
                                />
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Price Filter */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="flex items-center gap-2 bg-[#091E3E] px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-white">
                    <IndianRupee className="h-3.5 w-3.5 text-[#06A3DA]" />
                    Budget Range
                </div>
                <div className="p-4 space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                        {PRICE_PRESETS.map((p) => {
                            const active =
                                String(appliedPrice.min ?? "") === p.min &&
                                String(appliedPrice.max ?? "") === p.max;
                            return (
                                <button
                                    key={p.label}
                                    type="button"
                                    onClick={() => applyPreset(p)}
                                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition cursor-pointer border ${
                                        active
                                            ? "border-[#06A3DA] bg-[#06A3DA] text-white"
                                            : "border-slate-200 bg-slate-50 text-slate-600 hover:border-[#06A3DA]/50"
                                    }`}
                                >
                                    {p.label}
                                </button>
                            );
                        })}
                    </div>

                    <form onSubmit={applyPriceFilter} className="space-y-2.5 pt-1">
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="number"
                                min="0"
                                placeholder="Min ₹"
                                value={min}
                                onChange={(e) => setMin(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#06A3DA] focus:bg-white"
                            />
                            <input
                                type="number"
                                min="0"
                                placeholder="Max ₹"
                                value={max}
                                onChange={(e) => setMax(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#06A3DA] focus:bg-white"
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full rounded-xl bg-[#06A3DA] py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#0484B8] cursor-pointer"
                        >
                            Apply Price
                        </button>
                    </form>
                </div>
            </div>

            {/* Home Collection Toggle */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-xs font-bold text-slate-700">
                        <Home className="h-4 w-4 text-emerald-600" />
                        Free Home Collection
                    </span>
                    <input
                        type="checkbox"
                        checked={homeOnly}
                        onChange={(e) => setHomeOnly(e.target.checked)}
                        className="h-4 w-4 accent-[#06A3DA] cursor-pointer"
                    />
                </label>
            </div>

            {hasActiveFilters && (
                <button
                    type="button"
                    onClick={clearAll}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2.5 text-xs font-bold text-red-600 hover:bg-red-100 transition cursor-pointer"
                >
                    <XCircle className="h-3.5 w-3.5" />
                    Reset All Filters
                </button>
            )}
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 pb-16">
            {/* Hero Banner */}
            <div className="bg-gradient-to-br from-[#07192f] via-[#0c2b5c] to-[#0a84c8] px-4 py-10 text-white sm:py-12">
                <div className="mx-auto max-w-7xl text-center">
                    <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1 text-[11px] font-extrabold uppercase tracking-wider text-cyan-200 backdrop-blur-sm">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        NABL Accredited Preventive Care
                    </span>
                    <h1 className="font-['DM_Serif_Display',serif] text-3xl font-extrabold sm:text-4xl">
                        Health Checkup Packages
                    </h1>
                    <p className="mx-auto mt-2 max-w-2xl text-sm text-white/80 sm:text-base">
                        Compare comprehensive diagnostic packages, filter by health goal or budget, and book with free home sample collection.
                    </p>
                </div>
            </div>

            {/* Main Container */}
            <div className="mx-auto max-w-7xl px-4 pt-8">
                {/* Search + Sort + Mobile Filter Trigger */}
                <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search packages, tests (e.g., Thyroid, HbA1c, Cardiac)..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-xs sm:text-sm text-slate-800 outline-none focus:border-[#06A3DA] focus:bg-white"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setIsDrawerOpen(true)}
                            className="inline-flex lg:hidden items-center gap-1.5 rounded-xl border border-[#06A3DA]/30 bg-sky-50 px-3.5 py-2.5 text-xs font-bold text-[#0484B8] cursor-pointer"
                        >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            <span>Filters</span>
                        </button>

                        <select
                            value={sort}
                            onChange={(e) => setSort(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-700 outline-none focus:border-[#06A3DA]"
                        >
                            <option value="popular">Sort: Popular</option>
                            <option value="low">Price: Low to High</option>
                            <option value="high">Price: High to Low</option>
                            <option value="tests">Most Tests Included</option>
                        </select>
                    </div>
                </div>

                {/* Layout: Sidebar (lg+) + Grid */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Desktop Filter Sidebar */}
                    <aside className="hidden lg:block lg:col-span-3">
                        {renderFilterContent()}
                    </aside>

                    {/* Packages Grid */}
                    <div className="lg:col-span-9">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                            <p className="m-0 text-xs font-semibold text-slate-500">
                                Showing <strong className="text-slate-800">{filteredPackages.length}</strong> health packages
                                {category !== "All" && (
                                    <span> in <strong className="text-[#06A3DA]">{category}</strong></span>
                                )}
                            </p>
                        </div>

                        {filteredPackages.length === 0 ? (
                            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs">
                                <Sparkles className="mx-auto mb-3 h-10 w-10 text-slate-300" />
                                <h3 className="text-lg font-extrabold text-[#091E3E]">No Matching Packages</h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Try clearing your search or adjusting the budget range.
                                </p>
                                <button
                                    type="button"
                                    onClick={clearAll}
                                    className="mt-4 rounded-full bg-[#06A3DA] px-5 py-2 text-xs font-bold text-white cursor-pointer"
                                >
                                    Reset Filters
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                {filteredPackages.map((pkg) => {
                                    const discount =
                                        pkg.mrp > pkg.numPrice
                                            ? Math.round(((pkg.mrp - pkg.numPrice) / pkg.mrp) * 100)
                                            : 0;

                                    return (
                                        <div
                                            key={pkg._id}
                                            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#06A3DA]/40 hover:shadow-lg"
                                        >
                                            {/* Image */}
                                            <div className="relative h-40 overflow-hidden bg-slate-100">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={pkg.imgSrc}
                                                    alt={pkg.name}
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                    onError={(e) => {
                                                        e.currentTarget.onerror = null;
                                                        e.currentTarget.src = FALLBACK_IMG;
                                                    }}
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-[#091E3E]/65 via-transparent to-transparent" />

                                                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0484B8] shadow-xs">
                                                    {pkg.category}
                                                </span>

                                                {discount > 0 && (
                                                    <span className="absolute right-3 top-3 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                                                        {discount}% OFF
                                                    </span>
                                                )}

                                                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-bold text-white">
                                                    <span className="flex items-center gap-1">
                                                        <Droplets className="h-3.5 w-3.5 text-cyan-300" />
                                                        {pkg.testsCount} Tests
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="h-3.5 w-3.5 text-emerald-300" />
                                                        {pkg.reportTime}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Body */}
                                            <div className="flex flex-1 flex-col p-4">
                                                <h3 className="m-0 text-base font-extrabold text-[#091E3E] line-clamp-1">
                                                    {pkg.name}
                                                </h3>

                                                <div className="mt-2 flex items-baseline gap-2">
                                                    <span className="text-xl font-black text-[#06A3DA]">
                                                        ₹{pkg.numPrice}
                                                    </span>
                                                    {pkg.mrp > pkg.numPrice && (
                                                        <span className="text-xs text-slate-400 line-through">
                                                            ₹{pkg.mrp}
                                                        </span>
                                                    )}
                                                    {pkg.homeCollection && (
                                                        <span className="ml-auto rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                                            Free Home Pickup
                                                        </span>
                                                    )}
                                                </div>

                                                <ul className="mt-3 flex-1 space-y-1.5 border-t border-slate-100 pt-3 p-0 list-none">
                                                    {pkg.features.slice(0, 3).map((f) => (
                                                        <li
                                                            key={f}
                                                            className="flex items-center gap-2 text-xs text-slate-600"
                                                        >
                                                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#06A3DA]" />
                                                            <span className="truncate">{f}</span>
                                                        </li>
                                                    ))}
                                                    {pkg.features.length > 3 && (
                                                        <li className="text-[11px] font-semibold text-slate-400 pl-5">
                                                            +{pkg.features.length - 3} more inclusions
                                                        </li>
                                                    )}
                                                </ul>

                                                <div className="mt-4 flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedPkg(pkg)}
                                                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                        <span>Details</span>
                                                    </button>
                                                    <Link
                                                        href={`/appointment?pkg=${encodeURIComponent(pkg.name)}`}
                                                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#06A3DA] to-[#0484B8] px-3 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 no-underline"
                                                    >
                                                        <span>Book Now</span>
                                                        <ArrowRight className="h-3.5 w-3.5" />
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile / Tablet Bottom-to-Top Filter Sheet */}
            {isDrawerOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-slate-900/50 backdrop-blur-xs">
                    <div
                        className="absolute inset-0"
                        onClick={() => setIsDrawerOpen(false)}
                    />
                    <div className="relative max-h-[85vh] w-full overflow-y-auto rounded-t-3xl bg-slate-50 p-5 shadow-2xl animate-slide-up">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                            <h3 className="m-0 text-base font-extrabold text-[#091E3E]">
                                Filter Packages
                            </h3>
                            <button
                                type="button"
                                onClick={() => setIsDrawerOpen(false)}
                                className="rounded-full bg-white p-1.5 text-slate-500 shadow-xs cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        {renderFilterContent()}
                    </div>
                </div>
            )}

            {/* Package Details Modal */}
            {selectedPkg && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between bg-[#091E3E] px-6 py-4 text-white">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                                    {selectedPkg.category}
                                </span>
                                <h3 className="m-0 text-lg font-extrabold">{selectedPkg.name}</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedPkg(null)}
                                className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20 cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-4">
                            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-3 text-center">
                                <div>
                                    <span className="block text-[10px] font-bold uppercase text-slate-400">Tests</span>
                                    <strong className="text-sm text-[#091E3E]">{selectedPkg.testsCount}+</strong>
                                </div>
                                <div>
                                    <span className="block text-[10px] font-bold uppercase text-slate-400">Reports</span>
                                    <strong className="text-sm text-[#091E3E]">{selectedPkg.reportTime}</strong>
                                </div>
                                <div>
                                    <span className="block text-[10px] font-bold uppercase text-slate-400">Fasting</span>
                                    <strong className="text-xs text-[#091E3E]">{selectedPkg.fasting}</strong>
                                </div>
                            </div>

                            <div>
                                <h4 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                                    Included Biomarkers &amp; Consultations
                                </h4>
                                <ul className="space-y-2 p-0 list-none">
                                    {selectedPkg.features.map((f) => (
                                        <li key={f} className="flex items-center gap-2 text-xs text-slate-700">
                                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                                            <span>{f}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                                <div>
                                    <span className="block text-[11px] text-slate-400">Package Price</span>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-2xl font-black text-[#06A3DA]">
                                            ₹{selectedPkg.numPrice}
                                        </span>
                                        {selectedPkg.mrp > selectedPkg.numPrice && (
                                            <span className="text-xs text-slate-400 line-through">
                                                ₹{selectedPkg.mrp}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <Link
                                    href={`/appointment?pkg=${encodeURIComponent(selectedPkg.name)}`}
                                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#06A3DA] to-[#0484B8] px-6 py-2.5 text-sm font-bold text-white shadow-md no-underline"
                                >
                                    <span>Book Package</span>
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function PackagesPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50 p-8 text-center text-sm text-slate-500">Loading packages...</div>}>
            <PackagesPageInner />
        </Suspense>
    );
}
