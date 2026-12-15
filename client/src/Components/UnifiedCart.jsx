"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import {
    Pill,
    FlaskConical,
    ShoppingBag,
    Trash2,
    Plus,
    Minus,
    ArrowRight,
    CheckCircle2,
    AlertCircle,
    Home,
    Building2,
    Clock,
    Droplets,
    ChevronDown,
    ChevronUp,
    ShieldCheck,
    Sparkles,
    X,
} from "lucide-react";

import { useCartData } from "@/lib/useCartData";
import {
    updateGuestMedQty,
    removeGuestMedItem,
    clearGuestMedCart,
    removeGuestLabItem,
    clearGuestLabCart,
} from "@/lib/guestCart";
import {
    updateMedicineCart,
    deleteMedicineCart,
} from "@/Redux/ActionCreators/MedicineCartActionCreators";
import { deleteLabtestCart } from "@/Redux/ActionCreators/LabtestCartActionCreators";

const FALLBACK_MED_IMG =
    "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60";
const FALLBACK_LAB_IMG =
    "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=500&auto=format&fit=crop&q=60";

function resolveImg(pic, isMedicine) {
    const raw = Array.isArray(pic) ? pic[0] : pic;
    const fallback = isMedicine ? FALLBACK_MED_IMG : FALLBACK_LAB_IMG;
    if (!raw || typeof raw !== "string") return fallback;
    const trimmed = raw.trim();
    if (!trimmed) return fallback;
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) {
        return trimmed;
    }
    const base = (process.env.NEXT_PUBLIC_BACKEND_SERVER || "").replace(/\/+$/, "");
    const cleanPath = trimmed.replace(/^\/+/, "");
    return base ? `${base}/${cleanPath}` : `/${cleanPath}`;
}

export default function UnifiedCart({ defaultTab = "medicine" }) {
    const dispatch = useDispatch();
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlTab = searchParams?.get("tab");

    const [activeTab, setActiveTab] = useState(
        urlTab === "labtest" || urlTab === "medicine" ? urlTab : defaultTab
    );

    useEffect(() => {
        if (urlTab === "labtest" || urlTab === "medicine") {
            setActiveTab(urlTab);
        }
    }, [urlTab]);

    const { isLoggedIn, medItems, labItems, medCount, labCount, loading } = useCartData();

    // Lab test selection & booking type state
    const [selectedLabIds, setSelectedLabIds] = useState([]);
    const [bookingTypes, setBookingTypes] = useState({});
    const [expandedLabIds, setExpandedLabIds] = useState({});

    // Select all lab tests by default when labItems load
    useEffect(() => {
        setSelectedLabIds((prev) => {
            const existingSet = new Set(prev);
            const allIds = labItems.map((x) => x._id);
            if (prev.length === 0 && allIds.length > 0) return allIds;
            return allIds.filter((id) => existingSet.has(id) || !prev.includes(id));
        });
    }, [labItems]);

    // Toast notification
    const [toast, setToast] = useState(null);
    const showToast = (message, type = "success") => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Confirmation dialog
    const [confirmModal, setConfirmModal] = useState(null);

    /* ───────── Medicine Actions ───────── */

    const handleQtyChange = (item, delta) => {
        const nextQty = item.qty + delta;
        if (nextQty < 1) return;
        if (item.stockQuantity && nextQty > item.stockQuantity) {
            showToast(`Only ${item.stockQuantity} unit(s) available in stock`, "error");
            return;
        }
        if (item.isGuest) {
            updateGuestMedQty(item._id, nextQty);
        } else {
            dispatch(
                updateMedicineCart({
                    _id: item._id,
                    qty: nextQty,
                    total: item.price * nextQty,
                })
            );
        }
    };

    const handleRemoveMed = (item) => {
        setConfirmModal({
            title: "Remove Medicine?",
            message: `Remove "${item.name}" from your Medicine Cart?`,
            onConfirm: () => {
                if (item.isGuest) {
                    removeGuestMedItem(item._id);
                } else {
                    dispatch(deleteMedicineCart({ _id: item._id }));
                }
                showToast(`${item.name} removed from Medicine Cart`);
                setConfirmModal(null);
            },
        });
    };

    const handleClearMedCart = () => {
        if (medItems.length === 0) return;
        setConfirmModal({
            title: "Clear Medicine Cart?",
            message: `Remove all ${medItems.length} medicine(s) from your cart?`,
            onConfirm: () => {
                if (!isLoggedIn) {
                    clearGuestMedCart();
                } else {
                    medItems.forEach((item) => dispatch(deleteMedicineCart({ _id: item._id })));
                }
                showToast("Medicine Cart cleared");
                setConfirmModal(null);
            },
        });
    };

    /* ───────── Lab Test Actions ───────── */

    const toggleLabSelect = (id) => {
        setSelectedLabIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const toggleSelectAllLabs = () => {
        if (selectedLabIds.length === labItems.length) {
            setSelectedLabIds([]);
        } else {
            setSelectedLabIds(labItems.map((x) => x._id));
        }
    };

    const handleRemoveLab = (item) => {
        setConfirmModal({
            title: "Remove Lab Test?",
            message: `Remove "${item.name}" from your Lab Test Cart?`,
            onConfirm: () => {
                if (item.isGuest) {
                    removeGuestLabItem(item._id);
                } else {
                    dispatch(deleteLabtestCart({ _id: item._id }));
                }
                setSelectedLabIds((prev) => prev.filter((id) => id !== item._id));
                showToast(`${item.name} removed from Lab Test Cart`);
                setConfirmModal(null);
            },
        });
    };

    const handleClearLabCart = () => {
        if (labItems.length === 0) return;
        setConfirmModal({
            title: "Clear Lab Test Cart?",
            message: `Remove all ${labItems.length} lab test(s) from your cart?`,
            onConfirm: () => {
                if (!isLoggedIn) {
                    clearGuestLabCart();
                } else {
                    labItems.forEach((item) => dispatch(deleteLabtestCart({ _id: item._id })));
                }
                setSelectedLabIds([]);
                showToast("Lab Test Cart cleared");
                setConfirmModal(null);
            },
        });
    };

    /* ───────── Checkout Navigation ───────── */

    const handleProceedCheckout = (category) => {
        if (!isLoggedIn) {
            showToast("Please sign in to proceed with checkout", "error");
            window.dispatchEvent(new CustomEvent("open-login-modal"));
            return;
        }
        if (category === "medicine") {
            const outOfStock = medItems.find((x) => !x.stock || x.stockQuantity <= 0);
            if (outOfStock) {
                showToast(`${outOfStock.name} is out of stock. Please remove it first.`, "error");
                return;
            }
            router.push("/checkout/medicine");
        } else {
            if (selectedLabIds.length === 0) {
                showToast("Please select at least one lab test to book", "error");
                return;
            }
            router.push("/checkout/labtest");
        }
    };

    /* ───────── Summary Calculations ───────── */

    const medSummary = useMemo(() => {
        const mrpTotal = medItems.reduce(
            (sum, item) => sum + (Number(item.basePrice) || Number(item.price) || 0) * item.qty,
            0
        );
        const subtotal = medItems.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
        const discountSavings = Math.max(0, mrpTotal - subtotal);
        const delivery = subtotal > 0 && subtotal < 200 ? 50 : 0;
        const total = subtotal + delivery;
        return { mrpTotal, subtotal, discountSavings, delivery, total };
    }, [medItems]);

    const selectedLabItems = useMemo(
        () => labItems.filter((x) => selectedLabIds.includes(x._id)),
        [labItems, selectedLabIds]
    );

    const labSummary = useMemo(() => {
        const mrpTotal = selectedLabItems.reduce(
            (sum, item) => sum + (Number(item.basePrice) || Number(item.price) || 0),
            0
        );
        const subtotal = selectedLabItems.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
        const discountSavings = Math.max(0, mrpTotal - subtotal);
        const collectionFee = subtotal > 0 && subtotal < 500 ? 100 : 0;
        const total = subtotal + collectionFee;
        return { mrpTotal, subtotal, discountSavings, collectionFee, total };
    }, [selectedLabItems]);

    const isMedTab = activeTab === "medicine";

    return (
        <div className="min-h-screen bg-[#f4f7f6] pb-16">
            {/* Toast Banner */}
            {toast && (
                <div
                    role="status"
                    className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl transition-all ${
                        toast.type === "error" ? "bg-red-600" : "bg-[#0c2340]"
                    }`}
                >
                    {toast.type === "error" ? (
                        <AlertCircle className="h-4 w-4 text-red-200" />
                    ) : (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    )}
                    <span>{toast.message}</span>
                </div>
            )}

            {/* Confirmation Modal */}
            {confirmModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="mb-2 flex items-center justify-between">
                            <h3 className="text-base font-bold text-[#0c2340]">{confirmModal.title}</h3>
                            <button
                                type="button"
                                onClick={() => setConfirmModal(null)}
                                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <p className="mb-5 text-sm text-slate-600">{confirmModal.message}</p>
                        <div className="flex gap-2.5">
                            <button
                                type="button"
                                onClick={() => setConfirmModal(null)}
                                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={confirmModal.onConfirm}
                                className="flex-1 rounded-xl bg-red-600 py-2.5 text-xs font-bold text-white hover:bg-red-700"
                            >
                                Remove
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Hero Header */}
            <div className="relative overflow-hidden bg-[#0c2340] px-4 py-8 sm:px-8 md:py-10">
                <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(20,184,166,0.22)_0%,transparent_70%)]" />
                <div className="mx-auto max-w-7xl">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-teal-300">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Unified Healthcare Cart
                            </p>
                            <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
                                My Cart
                            </h1>
                            <p className="mt-1 text-sm text-slate-300">
                                Manage your pharmacy medicines and diagnostic lab bookings separately in one place
                            </p>
                        </div>

                        {!isLoggedIn && (medCount > 0 || labCount > 0) && (
                            <button
                                type="button"
                                onClick={() => window.dispatchEvent(new CustomEvent("open-login-modal"))}
                                className="inline-flex items-center gap-2 rounded-full border border-teal-400/40 bg-teal-500/15 px-4 py-2 text-xs font-bold text-teal-200 transition hover:bg-teal-500/25"
                            >
                                <Sparkles className="h-3.5 w-3.5" />
                                Sign in to sync your guest cart
                            </button>
                        )}
                    </div>

                    {/* Tab Switcher */}
                    <div className="mt-6 inline-flex w-full rounded-2xl bg-white/10 p-1.5 backdrop-blur-sm sm:w-auto">
                        <button
                            type="button"
                            onClick={() => setActiveTab("medicine")}
                            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all sm:flex-none sm:text-sm ${
                                isMedTab
                                    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25"
                                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                            }`}
                        >
                            <Pill className="h-4 w-4" />
                            <span>Medicine Cart</span>
                            <span
                                className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold ${
                                    isMedTab ? "bg-white text-emerald-700" : "bg-white/20 text-white"
                                }`}
                            >
                                {medCount}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab("labtest")}
                            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all sm:flex-none sm:text-sm ${
                                !isMedTab
                                    ? "bg-[#06A3DA] text-white shadow-lg shadow-[#06A3DA]/30"
                                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                            }`}
                        >
                            <FlaskConical className="h-4 w-4" />
                            <span>Lab Test Cart</span>
                            <span
                                className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold ${
                                    !isMedTab ? "bg-white text-[#0484B8]" : "bg-white/20 text-white"
                                }`}
                            >
                                {labCount}
                            </span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-8">
                {loading ? (
                    <div className="grid gap-6 lg:grid-cols-12">
                        <div className="space-y-4 lg:col-span-8">
                            {[1, 2].map((n) => (
                                <div key={n} className="h-32 animate-pulse rounded-2xl bg-white p-5 shadow-xs" />
                            ))}
                        </div>
                        <div className="h-64 animate-pulse rounded-2xl bg-white p-5 shadow-xs lg:col-span-4" />
                    </div>
                ) : isMedTab ? (
                    /* ════════════════════════════════════════
                       MEDICINE CART TAB
                    ════════════════════════════════════════ */
                    medItems.length === 0 ? (
                        <EmptyCartState
                            icon={<Pill className="h-10 w-10 text-emerald-600" />}
                            accentBg="bg-emerald-50"
                            title="Your Medicine Cart is Empty"
                            description="Browse genuine prescription & OTC medicines from verified pharmacies and add them to your cart."
                            ctaLabel="Explore Pharmacy"
                            ctaHref="/medicine"
                            ctaColor="bg-emerald-600 hover:bg-emerald-700"
                        />
                    ) : (
                        <div className="grid gap-6 lg:grid-cols-12">
                            <div className="space-y-4 lg:col-span-8">
                                <div className="flex items-center justify-between rounded-2xl border border-[#e2ece9] bg-white px-5 py-3.5 shadow-xs">
                                    <div className="flex items-center gap-2.5">
                                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                                            <ShoppingBag className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <h2 className="text-sm font-bold text-[#0c2340]">
                                                Medicines ({medCount})
                                            </h2>
                                            <p className="text-xs text-slate-500">
                                                Free delivery on orders ₹200 and above
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleClearMedCart}
                                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        Clear Cart
                                    </button>
                                </div>

                                {medItems.map((item) => {
                                    const inStock = item.stock && item.stockQuantity > 0;
                                    const lowStock = inStock && item.stockQuantity <= 5;
                                    return (
                                        <div
                                            key={item._id}
                                            className="flex flex-col gap-4 rounded-2xl border border-[#e2ece9] bg-white p-4 shadow-xs transition hover:border-emerald-300 sm:flex-row sm:items-center sm:p-5"
                                        >
                                            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={resolveImg(item.pic, true)}
                                                    alt={item.name}
                                                    className="h-full w-full object-cover"
                                                    onError={(e) => {
                                                        e.currentTarget.onerror = null;
                                                        e.currentTarget.src = FALLBACK_MED_IMG;
                                                    }}
                                                />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="mb-1 flex flex-wrap items-center gap-2">
                                                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                                                        {item.medicineCategory}
                                                    </span>
                                                    {!inStock ? (
                                                        <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-600">
                                                            Out of Stock
                                                        </span>
                                                    ) : lowStock ? (
                                                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                                                            Only {item.stockQuantity} left
                                                        </span>
                                                    ) : (
                                                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                                                            In Stock
                                                        </span>
                                                    )}
                                                </div>

                                                <h3 className="truncate text-base font-bold text-[#0c2340]">
                                                    {item.name}
                                                </h3>
                                                <p className="text-xs font-medium text-slate-500">
                                                    Brand: <span className="text-slate-700">{item.brand}</span>
                                                    {item.expireDate ? ` • Exp: ${item.expireDate}` : ""}
                                                </p>
                                                {item.description && (
                                                    <p className="mt-1 line-clamp-1 text-xs text-slate-400">
                                                        {item.description}
                                                    </p>
                                                )}

                                                <div className="mt-2.5 flex items-baseline gap-2">
                                                    <span className="text-base font-extrabold text-[#0c2340]">
                                                        ₹{item.price}
                                                    </span>
                                                    {item.basePrice > item.price && (
                                                        <>
                                                            <span className="text-xs text-slate-400 line-through">
                                                                ₹{item.basePrice}
                                                            </span>
                                                            <span className="text-xs font-bold text-emerald-600">
                                                                {item.discount}% off
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                                                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleQtyChange(item, -1)}
                                                        disabled={item.qty <= 1}
                                                        aria-label="Decrease quantity"
                                                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-700 transition hover:bg-white disabled:opacity-40"
                                                    >
                                                        <Minus className="h-3.5 w-3.5" />
                                                    </button>
                                                    <span className="min-w-8 text-center text-sm font-bold text-[#0c2340]">
                                                        {item.qty}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleQtyChange(item, 1)}
                                                        disabled={!inStock || (item.stockQuantity && item.qty >= item.stockQuantity)}
                                                        aria-label="Increase quantity"
                                                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-700 transition hover:bg-white disabled:opacity-40"
                                                    >
                                                        <Plus className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <span className="text-sm font-extrabold text-emerald-700">
                                                        ₹{item.total}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveMed(item)}
                                                        aria-label={`Remove ${item.name}`}
                                                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Medicine Order Summary */}
                            <div className="lg:col-span-4">
                                <div className="sticky top-6 rounded-2xl border border-[#e2ece9] bg-white p-6 shadow-xs">
                                    <h3 className="mb-4 text-base font-extrabold text-[#0c2340]">
                                        Pharmacy Order Summary
                                    </h3>

                                    <div className="space-y-2.5 border-b border-slate-100 pb-4 text-sm">
                                        <div className="flex justify-between text-slate-600">
                                            <span>Items ({medCount})</span>
                                            <span>₹{medSummary.mrpTotal}</span>
                                        </div>
                                        {medSummary.discountSavings > 0 && (
                                            <div className="flex justify-between font-semibold text-emerald-600">
                                                <span>Discount Savings</span>
                                                <span>-₹{medSummary.discountSavings}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-slate-600">
                                            <span>Delivery Fee</span>
                                            <span>
                                                {medSummary.delivery === 0 ? (
                                                    <span className="font-bold text-emerald-600">FREE</span>
                                                ) : (
                                                    `₹${medSummary.delivery}`
                                                )}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="my-4 flex items-center justify-between text-lg font-extrabold text-[#0c2340]">
                                        <span>Total Payable</span>
                                        <span>₹{medSummary.total}</span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleProceedCheckout("medicine")}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700"
                                    >
                                        <span>Proceed to Pharmacy Checkout</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </button>

                                    <Link
                                        href="/medicine"
                                        className="mt-3 block text-center text-xs font-bold text-emerald-700 hover:underline"
                                    >
                                        + Add more medicines
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )
                ) : (
                    /* ════════════════════════════════════════
                       LAB TEST CART TAB
                    ════════════════════════════════════════ */
                    labItems.length === 0 ? (
                        <EmptyCartState
                            icon={<FlaskConical className="h-10 w-10 text-[#06A3DA]" />}
                            accentBg="bg-sky-50"
                            title="Your Lab Test Cart is Empty"
                            description="Book diagnostic pathology tests and health packages from certified labs with home sample collection."
                            ctaLabel="Browse Lab Tests"
                            ctaHref="/lab"
                            ctaColor="bg-[#06A3DA] hover:bg-[#0484B8]"
                        />
                    ) : (
                        <div className="grid gap-6 lg:grid-cols-12">
                            <div className="space-y-4 lg:col-span-8">
                                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e2ece9] bg-white px-5 py-3.5 shadow-xs">
                                    <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-[#0c2340]">
                                        <input
                                            type="checkbox"
                                            checked={selectedLabIds.length === labItems.length && labItems.length > 0}
                                            onChange={toggleSelectAllLabs}
                                            className="h-4 w-4 rounded accent-[#06A3DA]"
                                        />
                                        <span>
                                            Select All Tests ({selectedLabIds.length}/{labCount})
                                        </span>
                                    </label>

                                    <button
                                        type="button"
                                        onClick={handleClearLabCart}
                                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        Clear Cart
                                    </button>
                                </div>

                                {labItems.map((item) => {
                                    const isSelected = selectedLabIds.includes(item._id);
                                    const bookingType = bookingTypes[item._id] || item.bookingType || "Home Collection";
                                    const isExpanded = Boolean(expandedLabIds[item._id]);

                                    return (
                                        <div
                                            key={item._id}
                                            className={`rounded-2xl border bg-white p-4 shadow-xs transition sm:p-5 ${
                                                isSelected ? "border-[#06A3DA]/50" : "border-slate-200 opacity-80"
                                            }`}
                                        >
                                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                                                <div className="flex items-start gap-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        onChange={() => toggleLabSelect(item._id)}
                                                        aria-label={`Select ${item.name}`}
                                                        className="mt-1 h-4 w-4 cursor-pointer rounded accent-[#06A3DA]"
                                                    />
                                                    <div className="h-18 w-18 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                                        <img
                                                            src={resolveImg(item.pic, false)}
                                                            alt={item.name}
                                                            className="h-full w-full object-cover"
                                                            onError={(e) => {
                                                                e.currentTarget.onerror = null;
                                                                e.currentTarget.src = FALLBACK_LAB_IMG;
                                                            }}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="mb-1 flex flex-wrap items-center gap-2">
                                                        <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#0484B8]">
                                                            {item.labtestCategory}
                                                        </span>
                                                        <span className="text-xs font-semibold text-slate-500">
                                                            Lab: {item.lab}
                                                        </span>
                                                    </div>

                                                    <h3 className="text-base font-bold text-[#0c2340]">
                                                        {item.name}
                                                    </h3>

                                                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                                                        <span className="inline-flex items-center gap-1">
                                                            <Droplets className="h-3.5 w-3.5 text-[#06A3DA]" />
                                                            Sample: {item.sampleType}
                                                        </span>
                                                        {item.reportTime && (
                                                            <span className="inline-flex items-center gap-1">
                                                                <Clock className="h-3.5 w-3.5 text-[#06A3DA]" />
                                                                Report: {item.reportTime}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Booking Type Selector */}
                                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                                        {["Home Collection", "Lab Visit"].map((opt) => (
                                                            <button
                                                                key={opt}
                                                                type="button"
                                                                onClick={() =>
                                                                    setBookingTypes((prev) => ({
                                                                        ...prev,
                                                                        [item._id]: opt,
                                                                    }))
                                                                }
                                                                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                                                                    bookingType === opt
                                                                        ? "bg-[#06A3DA] text-white"
                                                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                                                }`}
                                                            >
                                                                {opt === "Home Collection" ? (
                                                                    <Home className="h-3 w-3" />
                                                                ) : (
                                                                    <Building2 className="h-3 w-3" />
                                                                )}
                                                                {opt}
                                                            </button>
                                                        ))}

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setExpandedLabIds((prev) => ({
                                                                    ...prev,
                                                                    [item._id]: !isExpanded,
                                                                }))
                                                            }
                                                            className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-[#0484B8] hover:underline"
                                                        >
                                                            <span>Package Details</span>
                                                            {isExpanded ? (
                                                                <ChevronUp className="h-3.5 w-3.5" />
                                                            ) : (
                                                                <ChevronDown className="h-3.5 w-3.5" />
                                                            )}
                                                        </button>
                                                    </div>

                                                    {isExpanded && (
                                                        <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 space-y-1">
                                                            {item.description && <p>{item.description}</p>}
                                                            {item.preperation && (
                                                                <p>
                                                                    <strong className="text-slate-700">Preparation:</strong>{" "}
                                                                    {item.preperation}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                                                    <div className="text-right">
                                                        <span className="block text-base font-extrabold text-[#0c2340]">
                                                            ₹{item.price}
                                                        </span>
                                                        {item.basePrice > item.price && (
                                                            <span className="text-xs text-slate-400 line-through">
                                                                ₹{item.basePrice}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveLab(item)}
                                                        aria-label={`Remove ${item.name}`}
                                                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Lab Summary */}
                            <div className="lg:col-span-4">
                                <div className="sticky top-6 rounded-2xl border border-[#e2ece9] bg-white p-6 shadow-xs">
                                    <h3 className="mb-4 text-base font-extrabold text-[#0c2340]">
                                        Diagnostic Booking Summary
                                    </h3>

                                    <div className="space-y-2.5 border-b border-slate-100 pb-4 text-sm">
                                        <div className="flex justify-between text-slate-600">
                                            <span>Selected Tests ({selectedLabItems.length})</span>
                                            <span>₹{labSummary.mrpTotal}</span>
                                        </div>
                                        {labSummary.discountSavings > 0 && (
                                            <div className="flex justify-between font-semibold text-emerald-600">
                                                <span>Package Savings</span>
                                                <span>-₹{labSummary.discountSavings}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-slate-600">
                                            <span>Sample Collection Fee</span>
                                            <span>
                                                {labSummary.collectionFee === 0 ? (
                                                    <span className="font-bold text-emerald-600">FREE</span>
                                                ) : (
                                                    `₹${labSummary.collectionFee}`
                                                )}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="my-4 flex items-center justify-between text-lg font-extrabold text-[#0c2340]">
                                        <span>Total Payable</span>
                                        <span>₹{labSummary.total}</span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleProceedCheckout("labtest")}
                                        disabled={selectedLabItems.length === 0}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#06A3DA] py-3.5 text-sm font-bold text-white shadow-md shadow-[#06A3DA]/25 transition hover:bg-[#0484B8] disabled:opacity-50"
                                    >
                                        <span>Proceed to Lab Booking</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </button>

                                    <Link
                                        href="/lab"
                                        className="mt-3 block text-center text-xs font-bold text-[#0484B8] hover:underline"
                                    >
                                        + Add more lab tests
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )
                )}
            </div>
        </div>
    );
}

function EmptyCartState({ icon, accentBg, title, description, ctaLabel, ctaHref, ctaColor }) {
    return (
        <div className="mx-auto max-w-lg rounded-3xl border border-[#e2ece9] bg-white px-6 py-12 text-center shadow-xs">
            <div className={`mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full ${accentBg}`}>
                {icon}
            </div>
            <h2 className="text-xl font-extrabold text-[#0c2340]">{title}</h2>
            <p className="mt-2 text-sm text-slate-500">{description}</p>
            <Link
                href={ctaHref}
                className={`mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-md transition ${ctaColor}`}
            >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
            </Link>
        </div>
    );
}
