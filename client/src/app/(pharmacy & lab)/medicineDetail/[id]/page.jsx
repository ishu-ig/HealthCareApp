"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
    Pill,
    Building2,
    ShieldCheck,
    Truck,
    ArrowLeft,
    Plus,
    Minus,
    ShoppingBag,
    CheckCircle2,
    AlertCircle,
    Star,
    Layers,
    Share2,
    Heart,
} from "lucide-react";

import MedicineCard from "@/Components/MedicineCard";
import { getMedicine } from "@/Redux/ActionCreators/MedicineActionCreators";
import { createMedicineCart } from "@/Redux/ActionCreators/MedicineCartActionCreators";
import { addGuestMedItem } from "@/lib/guestCart";

const FALLBACK_MED_IMG =
    "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&auto=format&fit=crop&q=80";

const DEFAULT_MEDICINE = {
    _id: "demo-med",
    name: "Dolo 650mg Paracetamol Tablets",
    medicineCategory: { name: "Tablets" },
    manufacturer: { name: "Micro Labs Ltd" },
    basePrice: 35,
    finalPrice: 29,
    discount: 17,
    pic: FALLBACK_MED_IMG,
    description:
        "Dolo 650 Tablet is an analgesic (pain reliever) and antipyretic (fever reducer). It is used to relieve mild to moderate pain including headache, migraine, toothache, period pain, backache, muscle ache and cold or flu symptoms.",
    dosage: "1 tablet every 4 to 6 hours as directed by physician. Do not exceed 4 tablets in 24 hours.",
    composition: "Paracetamol (Acetaminophen) IP 650mg",
    storage: "Store in a cool and dry place below 30°C. Protect from direct sunlight and moisture.",
};

export default function MedicineDetailPage() {
    const params = useParams();
    const router = useRouter();
    const dispatch = useDispatch();

    const id = params?.id;

    const MedicineStateData = useSelector((s) => s.MedicineStateData) || [];
    const [qty, setQty] = useState(1);
    const [addedToast, setAddedToast] = useState(false);
    const [activeTab, setActiveTab] = useState("overview");

    useEffect(() => {
        dispatch(getMedicine());
    }, [dispatch]);

    // Find medicine by ID or fallback
    const item = useMemo(() => {
        if (!id) return DEFAULT_MEDICINE;
        const found = MedicineStateData.find((m) => m._id === id || String(m.id) === String(id));
        if (found) return found;
        return { ...DEFAULT_MEDICINE, _id: id };
    }, [id, MedicineStateData]);

    const related = useMemo(() => {
        return MedicineStateData.filter(
            (m) => (m._id !== item._id) && (m.active !== false)
        ).slice(0, 4);
    }, [MedicineStateData, item]);

    const BASE = process.env.NEXT_PUBLIC_BACKEND_SERVER || "http://localhost:8000";
    const rawPic = Array.isArray(item?.pic) ? item.pic[0] : item?.pic;
    const imgSrc = rawPic
        ? rawPic.startsWith("http")
            ? rawPic
            : `${BASE}/${rawPic}`
        : FALLBACK_MED_IMG;

    const basePrice = Number(item.basePrice) || 35;
    const finalPrice = Number(item.finalPrice) || 29;
    const discount = item.discount || (basePrice > finalPrice ? Math.round(((basePrice - finalPrice) / basePrice) * 100) : 0);
    const totalPrice = finalPrice * qty;

    const handleAddToCart = () => {
        if (typeof window === "undefined") return;
        const uid = localStorage.getItem("userid");
        if (!uid) {
            addGuestMedItem(item, qty);
            setAddedToast(true);
            setTimeout(() => setAddedToast(false), 3000);
            return;
        }

        dispatch(
            createMedicineCart({
                user: uid,
                medicine: item._id,
                qty: qty,
                total: totalPrice,
            })
        );

        setAddedToast(true);
        setTimeout(() => setAddedToast(false), 3000);
    };

    const handleBuyNow = () => {
        handleAddToCart();
        router.push("/cart?tab=medicine");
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
                        <span>Back to Medicines</span>
                    </button>
                    <span className="text-xs text-slate-400">
                        Item ID: <span className="font-mono text-slate-600">{item._id}</span>
                    </span>
                </div>

                {/* Main Product Card */}
                <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5">
                    <div className="grid grid-cols-1 gap-8 p-6 lg:grid-cols-12 lg:p-10">
                        {/* Left: Product Image */}
                        <div className="lg:col-span-5 flex flex-col items-center">
                            <div className="relative flex aspect-square w-full max-w-[420px] items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 p-8 shadow-inner">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={imgSrc}
                                    alt={item.name}
                                    className="max-h-full max-w-full object-contain transition-transform duration-300 hover:scale-105"
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = FALLBACK_MED_IMG;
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
                                    <span className="font-bold text-slate-700 block">100% Genuine</span>
                                    <span>Verified Stock</span>
                                </div>
                                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-2.5">
                                    <Truck className="mx-auto mb-1 h-4 w-4 text-[#06A3DA]" />
                                    <span className="font-bold text-slate-700 block">Express Delivery</span>
                                    <span>Within 24 Hrs</span>
                                </div>
                                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-2.5">
                                    <CheckCircle2 className="mx-auto mb-1 h-4 w-4 text-purple-600" />
                                    <span className="font-bold text-slate-700 block">Quality Assured</span>
                                    <span>Cold-chain storage</span>
                                </div>
                            </div>
                        </div>

                        {/* Right: Product Details & Purchase Form */}
                        <div className="lg:col-span-7 flex flex-col justify-between">
                            <div>
                                {/* Category & Manufacturer */}
                                <div className="mb-3 flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#06A3DA] border border-sky-200">
                                        <Pill className="mr-1 inline h-3.5 w-3.5" />
                                        {item.medicineCategory?.name || "General Pharmacy"}
                                    </span>
                                    <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
                                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                                        {item.manufacturer?.name || "Verified Pharma"}
                                    </span>
                                </div>

                                <h1 className="mb-2 font-outfit text-2xl font-extrabold leading-tight text-slate-900 md:text-3xl">
                                    {item.name}
                                </h1>

                                <p className="mb-5 text-xs text-slate-500">
                                    Composition: <strong className="text-slate-700">{item.composition || "Pharmacopoeial grade salts"}</strong>
                                </p>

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
                                        Inclusive of all taxes • In Stock
                                    </span>
                                </div>

                                {/* Quantity & Purchase Controls */}
                                <div className="mb-6 flex flex-wrap items-center gap-4">
                                    <div className="flex items-center rounded-full border border-slate-200 bg-white p-1 shadow-sm">
                                        <button
                                            type="button"
                                            onClick={() => setQty((q) => Math.max(1, q - 1))}
                                            disabled={qty <= 1}
                                            aria-label="Decrease quantity"
                                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
                                        >
                                            <Minus className="h-4 w-4" />
                                        </button>
                                        <span className="w-10 text-center font-outfit text-sm font-bold text-slate-900">
                                            {qty}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setQty((q) => Math.min(10, q + 1))}
                                            aria-label="Increase quantity"
                                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100"
                                        >
                                            <Plus className="h-4 w-4" />
                                        </button>
                                    </div>

                                    <div className="flex-1 flex gap-3 min-w-[240px]">
                                        <button
                                            type="button"
                                            onClick={handleAddToCart}
                                            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#06A3DA] bg-sky-50 px-6 py-3 font-outfit text-sm font-bold text-[#06A3DA] shadow-sm transition hover:bg-[#06A3DA] hover:text-white"
                                        >
                                            <ShoppingBag className="h-4 w-4" />
                                            <span>Add to Cart (₹{totalPrice})</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleBuyNow}
                                            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#06A3DA] to-[#0484b8] px-6 py-3 font-outfit text-sm font-bold text-white shadow-md shadow-[#06A3DA]/25 transition hover:brightness-105"
                                        >
                                            <span>Buy Now</span>
                                        </button>
                                    </div>
                                </div>

                                {/* Toast feedback */}
                                {addedToast && (
                                    <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800 animate-in fade-in">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                        <span>Added {qty} item(s) to your cart!</span>
                                        <Link href="/medicineCart" className="ml-auto underline font-bold">
                                            View Cart
                                        </Link>
                                    </div>
                                )}
                            </div>

                            {/* Informational Tabs */}
                            <div className="mt-6 border-t border-slate-100 pt-6">
                                <div className="flex gap-2 border-b border-slate-100 pb-2">
                                    {[
                                        ["overview", "Overview"],
                                        ["dosage", "Dosage & Usage"],
                                        ["storage", "Storage"],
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
                                    {activeTab === "overview" && (
                                        <p>{item.description || DEFAULT_MEDICINE.description}</p>
                                    )}
                                    {activeTab === "dosage" && (
                                        <p>{item.dosage || DEFAULT_MEDICINE.dosage}</p>
                                    )}
                                    {activeTab === "storage" && (
                                        <p>{item.storage || DEFAULT_MEDICINE.storage}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Related Medicines */}
                {related.length > 0 && (
                    <div className="mt-12">
                        <div className="mb-6 flex items-center justify-between">
                            <h3 className="font-outfit text-xl font-bold text-slate-900">
                                Related Medicines &amp; Healthcare Products
                            </h3>
                            <Link
                                href="/medicine"
                                className="text-xs font-bold text-[#06A3DA] hover:underline"
                            >
                                View All Medicines →
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-4">
                            {related.map((m) => (
                                <MedicineCard key={m._id} item={m} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

