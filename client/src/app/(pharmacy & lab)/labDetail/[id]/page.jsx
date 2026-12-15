"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
    FlaskConical,
    Building,
    ShieldCheck,
    Clock,
    Droplet,
    ArrowLeft,
    CheckCircle2,
    CalendarCheck,
    AlertCircle,
    FileText,
    Users,
    Check,
} from "lucide-react";

import LabtestCard from "@/Components/LabtestCard";
import { getLabtest } from "@/Redux/ActionCreators/LabtestActionCreators";
import { createLabtestCart } from "@/Redux/ActionCreators/LabtestCartActionCreators";
import { addGuestLabItem } from "@/lib/guestCart";

const FALLBACK_LAB_IMG =
    "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=800&auto=format&fit=crop&q=80";

const DEFAULT_LABTEST = {
    _id: "demo-labtest",
    name: "Comprehensive Full Body Checkup (75+ Parameters)",
    labtestCategory: { name: "Full Body Checkup" },
    lab: { name: "Metropolis Diagnostics" },
    basePrice: 2499,
    finalPrice: 1199,
    discount: 52,
    sampleType: "Blood & Urine",
    reportTime: "Same Day (12 Hrs)",
    fasting: "10-12 Hours Overnight Fasting Required",
    eligibility: "Men & Women aged 18+",
    description:
        "Comprehensive health assessment evaluating heart, kidney, liver, thyroid, lipid profile, and blood counts. Recommended once annually for preventive health wellness.",
    parameters: [
        "Complete Hemogram (24 tests): Hb, RBC, WBC, Platelets, MCV, MCH, MCHC",
        "Lipid Profile (8 tests): Total Cholesterol, HDL, LDL, Triglycerides, VLDL",
        "Liver Function Test (11 tests): Bilirubin, SGOT, SGPT, Alkaline Phosphatase",
        "Kidney Function Test (6 tests): Serum Creatinine, Blood Urea, Uric Acid",
        "Thyroid Profile Total: T3, T4, TSH",
        "Diabetes Screening: Fasting Blood Glucose, HbA1c",
        "Urine Routine & Microscopic Examination (15 tests)",
    ],
};

export default function LabDetailPage() {
    const params = useParams();
    const router = useRouter();
    const dispatch = useDispatch();

    const id = params?.id;

    const LabtestStateData = useSelector((s) => s.LabtestStateData) || [];
    const [addedToast, setAddedToast] = useState(false);
    const [activeTab, setActiveTab] = useState("parameters");

    useEffect(() => {
        dispatch(getLabtest());
    }, [dispatch]);

    // Find test by ID or fallback
    const item = useMemo(() => {
        if (!id) return DEFAULT_LABTEST;
        const found = LabtestStateData.find((l) => l._id === id || String(l.id) === String(id));
        if (found) return found;
        return { ...DEFAULT_LABTEST, _id: id };
    }, [id, LabtestStateData]);

    const related = useMemo(() => {
        return LabtestStateData.filter(
            (l) => (l._id !== item._id) && (l.active !== false)
        ).slice(0, 4);
    }, [LabtestStateData, item]);

    const BASE = process.env.NEXT_PUBLIC_BACKEND_SERVER || "http://localhost:8000";
    const rawPic = item?.pic || item?.image;
    const imgSrc = rawPic
        ? rawPic.startsWith("http")
            ? rawPic
            : `${BASE}/${rawPic}`
        : FALLBACK_LAB_IMG;

    const basePrice = Number(item.basePrice) || 2499;
    const finalPrice = Number(item.finalPrice) || 1199;
    const discount = item.discount || (basePrice > finalPrice ? Math.round(((basePrice - finalPrice) / basePrice) * 100) : 0);

    const handleAddToCart = () => {
        if (typeof window === "undefined") return;
        const uid = localStorage.getItem("userid");
        if (!uid) {
            addGuestLabItem(item);
            setAddedToast(true);
            setTimeout(() => setAddedToast(false), 3000);
            return;
        }

        dispatch(
            createLabtestCart({
                user: uid,
                labtest: item._id,
                total: finalPrice,
            })
        );

        setAddedToast(true);
        setTimeout(() => setAddedToast(false), 3000);
    };

    const handleBookNow = () => {
        handleAddToCart();
        router.push("/cart?tab=labtest");
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] text-[#0f172a]">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 md:py-10">
                {/* Back button */}
                <div className="mb-6 flex items-center justify-between">
                    <button
                        onClick={() => router.back()}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-[#06A3DA]"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Back to Lab Tests</span>
                    </button>
                    <span className="text-xs text-slate-400">
                        Test ID: <span className="font-mono text-slate-600">{item._id}</span>
                    </span>
                </div>

                {/* Main Test Card */}
                <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5">
                    <div className="grid grid-cols-1 gap-8 p-6 lg:grid-cols-12 lg:p-10">
                        {/* Left: Test Image & Highlights */}
                        <div className="lg:col-span-5 flex flex-col items-center">
                            <div className="relative flex aspect-square w-full max-w-[420px] items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 p-6 shadow-inner">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={imgSrc}
                                    alt={item.name}
                                    className="h-full w-full object-cover rounded-xl transition-transform duration-300 hover:scale-105"
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = FALLBACK_LAB_IMG;
                                    }}
                                />
                                {discount > 0 && (
                                    <span className="absolute left-4 top-4 rounded-full bg-red-600 px-3 py-1 font-outfit text-xs font-extrabold text-white shadow-sm">
                                        {discount}% OFF
                                    </span>
                                )}
                            </div>

                            {/* Trust badges strip */}
                            <div className="mt-6 grid w-full max-w-[420px] grid-cols-3 gap-2 text-center text-[0.7rem] text-slate-500">
                                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-2.5">
                                    <ShieldCheck className="mx-auto mb-1 h-4 w-4 text-emerald-600" />
                                    <span className="font-bold text-slate-700 block">NABL Accredited</span>
                                    <span>Certified Labs</span>
                                </div>
                                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-2.5">
                                    <Users className="mx-auto mb-1 h-4 w-4 text-[#06A3DA]" />
                                    <span className="font-bold text-slate-700 block">Free Home Pickup</span>
                                    <span>Trained Phlebotomists</span>
                                </div>
                                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-2.5">
                                    <FileText className="mx-auto mb-1 h-4 w-4 text-purple-600" />
                                    <span className="font-bold text-slate-700 block">Digital Reports</span>
                                    <span>Email &amp; WhatsApp</span>
                                </div>
                            </div>
                        </div>

                        {/* Right: Test Details & Booking Controls */}
                        <div className="lg:col-span-7 flex flex-col justify-between">
                            <div>
                                {/* Category & Diagnostic Lab Provider */}
                                <div className="mb-3 flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#06A3DA] border border-sky-200">
                                        <FlaskConical className="mr-1 inline h-3.5 w-3.5" />
                                        {item.labtestCategory?.name || "Pathology"}
                                    </span>
                                    <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
                                        <Building className="h-3.5 w-3.5 text-slate-400" />
                                        {item.lab?.name || "Certified Partner Lab"}
                                    </span>
                                </div>

                                <h1 className="mb-2 font-outfit text-2xl font-extrabold leading-tight text-slate-900 md:text-3xl">
                                    {item.name}
                                </h1>

                                <p className="mb-5 text-xs text-slate-600 leading-relaxed">
                                    {item.description || DEFAULT_LABTEST.description}
                                </p>

                                {/* Key Diagnostic Metrics */}
                                <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3">
                                        <span className="text-[0.65rem] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                                            Sample Type
                                        </span>
                                        <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800">
                                            <Droplet className="h-3.5 w-3.5 text-red-500" />
                                            <span>{item.sampleType || "Blood"}</span>
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3">
                                        <span className="text-[0.65rem] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                                            Report Delivery
                                        </span>
                                        <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800">
                                            <Clock className="h-3.5 w-3.5 text-[#06A3DA]" />
                                            <span>{item.reportTime || "24 Hours"}</span>
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 col-span-2 sm:col-span-1">
                                        <span className="text-[0.65rem] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                                            Preparation
                                        </span>
                                        <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800">
                                            <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                                            <span className="truncate">{item.fasting || "No Special Prep"}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Pricing Box */}
                                <div className="mb-6 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 sm:p-5">
                                    <div className="flex items-baseline gap-3">
                                        <span className="font-outfit text-3xl font-extrabold text-slate-900">
                                            ₹{finalPrice}
                                        </span>
                                        {basePrice > finalPrice && (
                                            <>
                                                <span className="text-base text-slate-400 line-through">
                                                    ₹{basePrice}
                                                </span>
                                                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                                                    Save ₹{basePrice - finalPrice} ({discount}%)
                                                </span>
                                            </>
                                        )}
                                    </div>
                                    <span className="mt-1 block text-[0.72rem] text-slate-400">
                                        Includes free sterile sample collection kit • Home visit included
                                    </span>
                                </div>

                                {/* Booking Action Buttons */}
                                <div className="mb-6 flex flex-wrap items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={handleAddToCart}
                                        className="flex flex-1 min-w-[200px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#06A3DA] bg-sky-50 px-6 py-3.5 font-outfit text-sm font-bold text-[#06A3DA] shadow-sm transition hover:bg-[#06A3DA] hover:text-white"
                                    >
                                        <CalendarCheck className="h-4 w-4" />
                                        <span>Add to Lab Cart</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleBookNow}
                                        className="flex flex-1 min-w-[200px] cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#06A3DA] to-[#0484b8] px-6 py-3.5 font-outfit text-sm font-bold text-white shadow-md shadow-[#06A3DA]/25 transition hover:brightness-105"
                                    >
                                        <span>Book Test &amp; Schedule Slot</span>
                                    </button>
                                </div>

                                {/* Toast feedback */}
                                {addedToast && (
                                    <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800 animate-in fade-in">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                        <span>Test added to your diagnostic cart!</span>
                                        <Link href="/labcart" className="ml-auto underline font-bold">
                                            View Lab Cart
                                        </Link>
                                    </div>
                                )}
                            </div>

                            {/* Informational Tabs (Parameters, Fasting Rules, Overview) */}
                            <div className="mt-6 border-t border-slate-100 pt-6">
                                <div className="flex gap-2 border-b border-slate-100 pb-2">
                                    {[
                                        ["parameters", "Parameters Included"],
                                        ["preparation", "Preparation & Fasting"],
                                        ["about", "About This Test"],
                                    ].map(([key, label]) => (
                                        <button
                                            key={key}
                                            onClick={() => setActiveTab(key)}
                                            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition ${activeTab === key
                                                ? "bg-slate-900 text-white"
                                                : "text-slate-500 hover:bg-slate-100"
                                                }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>

                                <div className="mt-4 text-xs leading-relaxed text-slate-600">
                                    {activeTab === "parameters" && (
                                        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 list-none p-0">
                                            {(item.parameters || DEFAULT_LABTEST.parameters).map((p, idx) => (
                                                <li key={idx} className="flex items-start gap-2 rounded-lg bg-slate-50 p-2 border border-slate-100">
                                                    <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                                    <span>{p}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    {activeTab === "preparation" && (
                                        <div className="space-y-2">
                                            <p className="font-semibold text-slate-800">
                                                Fasting Requirement:
                                            </p>
                                            <p>{item.fasting || DEFAULT_LABTEST.fasting}</p>
                                            <p className="text-slate-500 mt-2">
                                                • Drink plenty of water before blood collection unless advised otherwise.<br />
                                                • Avoid alcohol and strenuous workouts 24 hours prior to sampling.
                                            </p>
                                        </div>
                                    )}
                                    {activeTab === "about" && (
                                        <p>{item.description || DEFAULT_LABTEST.description}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Related Lab Tests */}
                {related.length > 0 && (
                    <div className="mt-12">
                        <div className="mb-6 flex items-center justify-between">
                            <h3 className="font-outfit text-xl font-bold text-slate-900">
                                Related Diagnostic Health Packages
                            </h3>
                            <Link
                                href="/lab"
                                className="text-xs font-bold text-[#06A3DA] hover:underline"
                            >
                                View All Lab Tests →
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-4">
                            {related.map((l) => (
                                <LabtestCard key={l._id} item={l} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

