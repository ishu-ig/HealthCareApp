"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"

import { getLabtest } from "@/Redux/ActionCreators/LabtestActionCreators"
import { getMedicine } from "@/Redux/ActionCreators/MedicineActionCreators"
import { createMedicineCheckout } from "@/Redux/ActionCreators/MedicineCheckoutActionCreators"
import {
    deleteMedicineCart,
    getMedicineCart,
    updateMedicineCart,
} from "@/Redux/ActionCreators/MedicineCartActionCreators"
import { createLabtestCheckout } from "@/Redux/ActionCreators/LabtestCheckoutActionCreators"
import {
    deleteLabtestCart,
    getLabtestCart,
    updateLabtestCart,
} from "@/Redux/ActionCreators/LabtestCartActionCreators"

/* ───────── tiny helpers ───────── */

function Svg({ size = 14, sw = 2, className = "", children }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
        >
            {children}
        </svg>
    )
}

function MetaRow({ label, value }) {
    return (
        <p className="my-0.5 flex items-center gap-[5px] text-[0.76rem]">
            <span className="font-medium text-muted">{label}</span>
            <span className="text-line">·</span>
            <span className="font-semibold text-mid">{value}</span>
        </p>
    )
}

const FALLBACK_MED_IMG =
    "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60"
const FALLBACK_LAB_IMG =
    "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=500&auto=format&fit=crop&q=60"

function resolveCartImg(pic, isMedicine) {
    const raw = Array.isArray(pic) ? pic[0] : pic
    const fallback = isMedicine ? FALLBACK_MED_IMG : FALLBACK_LAB_IMG
    if (!raw || typeof raw !== "string") return fallback
    const trimmed = raw.trim()
    if (!trimmed) return fallback
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) {
        return trimmed
    }
    const base = (process.env.NEXT_PUBLIC_BACKEND_SERVER || "").replace(/\/+$/, "")
    const cleanPath = trimmed.replace(/^\/+/, "")
    return base ? `${base}/${cleanPath}` : `/${cleanPath}`
}

const fieldLabelCls =
    "mb-2.5 flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-muted"

const fieldFocusCls =
    "outline-none transition focus:border-cyan-600 focus:shadow-[0_0_0_3px_rgba(8,145,178,0.18)]"

/* ───────── component ───────── */

export default function Cart({ title, data, category }) {
    const [cart, setCart] = useState([])
    const [subtotal, setSubtotal] = useState(0)
    const [deliveryCharge, setDeliveryCharge] = useState(0)
    const [total, setTotal] = useState(0)
    const [mode, setMode] = useState("COD")
    const [reservationDate, setReservationDate] = useState("")
    const [dateError, setDateError] = useState("")
    const [removing, setRemoving] = useState(null)
    const [mounted, setMounted] = useState(false)

    const today = new Date().toISOString().split("T")[0]

    const dispatch = useDispatch()
    const router = useRouter()

    const MedicineCartStateData = useSelector((s) => s.MedicineCartStateData) || []
    const LabtestCartStateData = useSelector((s) => s.LabtestCartStateData) || []

    const isMedicine = title === "medicine" || category === "medicine"
    const isLabtest = title === "labtest" || category === "labtest"
    const isCheckout = title === "Checkout"

    useEffect(() => {
        const t = setTimeout(() => setMounted(true), 50)
        return () => clearTimeout(t)
    }, [])

    const calculate = (items) => {
        const sub = items.reduce((acc, x) => acc + (x.total || 0), 0)
        const del = isMedicine
            ? sub > 0 && sub < 200 ? 50 : 0
            : sub > 0 && sub < 500 ? 100 : 0
        setSubtotal(sub)
        setDeliveryCharge(del)
        setTotal(sub + del)
    }

    const updateRecord = (id, option) => {
        const updated = cart.map((item) => {
            if (item._id !== id) return item
            const clone = { ...item }
            if (isMedicine) {
                if (option === "DEC" && clone.qty > 1) clone.qty -= 1
                if (option === "INC") clone.qty += 1
                clone.total = clone.price * clone.qty
                dispatch(updateMedicineCart(clone))
            } else {
                clone.total = clone.price ?? clone.total
                dispatch(updateLabtestCart(clone))
            }
            return clone
        })
        setCart(updated)
        calculate(updated)
    }

    const deleteRecord = (id) => {
        if (!window.confirm("Remove this item from cart?")) return
        setRemoving(id)
        setTimeout(() => {
            isMedicine
                ? dispatch(deleteMedicineCart({ _id: id }))
                : dispatch(deleteLabtestCart({ _id: id }))
            setRemoving(null)
        }, 400)
    }

    const placeOrder = () => {
        if (isCheckout && isLabtest && !reservationDate) {
            setDateError("Please select a test date.")
            return
        }

        const order = {
            user: localStorage.getItem("userid"),
            orderStatus: "Order is Placed",
            paymentMode: mode,
            paymentStatus: "Pending",
            subtotal,
            ...(isMedicine ? { shipping: deliveryCharge } : { deliveryStatus: deliveryCharge }),
            total,
            ...(isLabtest && reservationDate ? { reservationDate } : {}),
            ...(isMedicine ? { medicines: [...cart] } : { labtests: [...cart] }),
        }

        if (isMedicine) {
            dispatch(createMedicineCheckout(order))
            cart.forEach((item) => dispatch(deleteMedicineCart({ _id: item._id })))
        } else {
            dispatch(createLabtestCheckout(order))
            cart.forEach((item) => dispatch(deleteLabtestCart({ _id: item._id })))
        }

        const paymentType = isMedicine ? "medicine" : "labtest"
        mode === "COD"
            ? router.push("/confirmation")
            : router.push(`/payment/${paymentType}/-1`)
    }

    useEffect(() => {
        dispatch(getMedicine())
        dispatch(getLabtest())
        isMedicine ? dispatch(getMedicineCart()) : dispatch(getLabtestCart())
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dispatch, title, category])

    useEffect(() => {
        if (data?.length) {
            setCart(data)
            calculate(data)
            return
        }

        const source = (isMedicine ? MedicineCartStateData : LabtestCartStateData) || []
        const userId = localStorage.getItem("userid")

        const mapped = source
            .filter((x) => (x.user?._id || x.user) === userId)
            .map((x) =>
                isMedicine
                    ? {
                        _id: x._id,
                        name: x.medicine?.name,
                        pic: Array.isArray(x.medicine?.pic) ? x.medicine.pic[0] : x.medicine?.pic,
                        price: x.medicine?.finalPrice,
                        medicineCategory:
                            x.medicine?.medicineCategory?.name || x.medicine?.medicineCategory,
                        qty: x.qty ?? 1,
                        total: x.total ?? (x.medicine?.finalPrice ?? 0) * (x.qty ?? 1),
                    }
                    : {
                        _id: x._id,
                        name: x.labtest?.name,
                        pic: Array.isArray(x.labtest?.pic) ? x.labtest.pic[0] : x.labtest?.pic,
                        price: x.labtest?.finalPrice,
                        labtestCategory:
                            x.labtest?.labtestCategory?.name || x.labtest?.labtestCategory,
                        lab: x.labtest?.lab?.name || x.labtest?.lab,
                        sampleType: x.labtest?.sampleType,
                        total: x.total ?? x.labtest?.finalPrice ?? 0,
                    }
            )

        setCart(mapped)
        calculate(mapped)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [MedicineCartStateData, LabtestCartStateData, data, title, category])

    const freeThreshold = isMedicine ? 200 : 500
    const progress = Math.min((subtotal / freeThreshold) * 100, 100)
    const browseHref = isMedicine ? "/medicine" : "/labtest"

    const rootCls = `min-h-[50vh] bg-canvas font-sora antialiased transition-opacity duration-[400ms] ${mounted ? "opacity-100" : "opacity-0"
        }`

    /* ── Empty state ── */
    if (!cart.length) {
        return (
            <div className={rootCls}>
                <div className="relative flex flex-col items-center justify-center overflow-hidden px-6 py-[60px] text-center">
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,#e0f2fe_0%,transparent_70%)] opacity-50" />
                    <div className="relative mx-auto mb-7 flex size-[88px] animate-float items-center justify-center rounded-full border border-cyan-600/25 bg-sky-100 text-[2.2rem]">
                        {isMedicine ? "💊" : "🧪"}
                    </div>
                    <div className="relative mb-3 text-[0.6rem] font-bold uppercase tracking-[0.2em] text-cyan-600">
                        {isCheckout ? "Nothing to check out" : "Empty Basket"}
                    </div>
                    <h3 className="relative mb-3 text-[clamp(1.7rem,5vw,2.3rem)] font-extrabold leading-[1.2] tracking-[-0.02em] text-ink">
                        {isCheckout
                            ? "Nothing here yet"
                            : `Your ${isMedicine ? "medicine" : "lab test"} cart awaits`}
                    </h3>
                    <p className="relative mb-8 max-w-[340px] text-[0.9rem] leading-[1.7] text-muted">
                        {isCheckout
                            ? "Head back and add items before checking out."
                            : `Explore our ${isMedicine ? "medicines" : "lab tests"} and add items to get started.`}
                    </p>
                    <Link
                        href={browseHref}
                        className="relative flex w-full max-w-[260px] items-center justify-center gap-2 rounded-full bg-gradient-to-br from-cyan-600 to-cyan-700 px-5 py-[13px] text-[0.85rem] font-bold uppercase tracking-[0.06em] text-white no-underline shadow-[0_4px_18px_rgba(8,145,178,0.18)] transition hover:-translate-y-px hover:shadow-[0_8px_30px_rgba(8,145,178,0.35)] hover:brightness-105 active:scale-[0.98]"
                    >
                        {isMedicine ? "💊 Browse Medicines" : "🧪 Browse Lab Tests"}
                    </Link>
                </div>
            </div>
        )
    }

    /* ── Main render ── */
    return (
        <div className={rootCls}>
            <div className="mx-auto max-w-[1180px] px-3.5 pb-[60px] pt-6 sm:px-4 sm:pb-20 sm:pt-10">
                {/* Page header */}
                {!isCheckout && (
                    <div className="mb-8 border-b border-line pb-6">
                        <div className="mb-2.5 flex items-center gap-2.5 text-[0.6rem] font-bold uppercase tracking-[0.2em] text-cyan-600">
                            <span className="block h-px w-5 shrink-0 bg-cyan-600" />
                            {isMedicine ? "Medicine Cart" : "Lab Test Cart"}
                            <span className="block h-px flex-1 bg-gradient-to-r from-line to-transparent" />
                        </div>
                        <div className="flex flex-wrap items-baseline gap-4">
                            <h1 className="m-0 text-[clamp(2rem,5vw,3rem)] font-extrabold leading-none tracking-[-0.02em] text-ink">
                                Your Cart
                            </h1>
                            <span className="rounded-full border border-cyan-600/25 bg-sky-100 px-3 py-[3px] text-[0.7rem] font-bold uppercase tracking-[0.06em] text-cyan-600">
                                {cart.length} item{cart.length !== 1 ? "s" : ""}
                            </span>
                        </div>
                    </div>
                )}

                {/* Step indicator */}
                {isCheckout && (
                    <div className="mx-auto mb-7 flex max-w-[480px] items-center justify-center text-[0.72rem] font-semibold uppercase tracking-[0.04em]">
                        <div className="flex flex-col items-center gap-1.5 text-emerald-500">
                            <div className="flex size-[30px] items-center justify-center rounded-full border-2 border-emerald-500 bg-emerald-500 text-white">
                                <Svg size={12} sw={3}>
                                    <polyline points="4,12 9,17 20,6" />
                                </Svg>
                            </div>
                            <span>Cart</span>
                        </div>
                        <div className="mx-1.5 mb-[18px] h-0.5 flex-1 bg-emerald-500" />
                        <div className="flex flex-col items-center gap-1.5 text-cyan-600">
                            <div className="flex size-[30px] items-center justify-center rounded-full border-2 border-cyan-600 bg-cyan-600 text-[0.78rem] font-bold text-white shadow-[0_0_0_4px_rgba(8,145,178,0.18)]">
                                2
                            </div>
                            <span>Checkout</span>
                        </div>
                        <div className="mx-1.5 mb-[18px] h-0.5 flex-1 bg-line" />
                        <div className="flex flex-col items-center gap-1.5 text-muted">
                            <div className="flex size-[30px] items-center justify-center rounded-full border-2 border-line bg-line text-[0.78rem] font-bold text-muted">
                                3
                            </div>
                            <span>Confirmation</span>
                        </div>
                    </div>
                )}

                {/* Two-column grid: items | 320px summary (single column on checkout) */}
                <div
                    className={`grid items-start gap-6 grid-cols-1 ${isCheckout ? "" : "min-[960px]:grid-cols-[minmax(0,1fr)_320px]"
                        }`}
                >
                    {/* ── Items column ── */}
                    <div className="flex min-w-0 flex-col gap-2.5">
                        {!isCheckout && deliveryCharge > 0 && (
                            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-100 px-[13px] py-[9px] text-[0.76rem] text-amber-900">
                                <Svg size={14}>
                                    <rect x="1" y="3" width="15" height="13" />
                                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                                    <circle cx="5.5" cy="18.5" r="2.5" />
                                    <circle cx="18.5" cy="18.5" r="2.5" />
                                </Svg>
                                <span>
                                    Add <strong className="text-amber-700">₹{freeThreshold - subtotal}</strong> more
                                    for free {isMedicine ? "delivery" : "service"}
                                </span>
                                <div className="h-1 min-w-[60px] flex-1 overflow-hidden rounded-full bg-amber-500/20">
                                    <div
                                        className="h-full rounded-full bg-amber-500 transition-[width] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>
                        )}
                        {!isCheckout && deliveryCharge === 0 && subtotal > 0 && (
                            <div className="rounded-lg border border-emerald-500/30 bg-emerald-100 px-3.5 py-2.5 text-[0.83rem] font-medium text-emerald-800">
                                🎉 You&apos;ve unlocked <strong>free {isMedicine ? "delivery" : "service"}!</strong>
                            </div>
                        )}

                        {cart.map((item, i) => (
                            <div
                                key={item._id}
                                style={{ animationDelay: `${0.05 + i * 0.055}s` }}
                                className={`group relative animate-card-in overflow-hidden rounded-[14px] border border-line bg-white transition-all duration-200 hover:-translate-y-px hover:border-cyan-600/25 hover:bg-[#fafcfe] hover:shadow-[0_8px_32px_rgba(13,27,42,0.10)] ${removing === item._id ? "translate-x-[50px] scale-[0.97] opacity-0" : ""
                                    }`}
                            >
                                {/* hover accent */}
                                <div className="absolute inset-y-4 left-0 w-0.5 rounded-r-sm bg-cyan-600 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

                                <div
                                    className={`grid grid-cols-[56px_minmax(0,1fr)_auto] grid-rows-[auto_auto] items-center gap-2.5 px-4 py-3.5 sm:grid-rows-1 sm:gap-4 sm:px-5 sm:py-4 ${isCheckout
                                            ? "sm:grid-cols-[72px_minmax(0,1fr)_auto_auto]"
                                            : "sm:grid-cols-[72px_minmax(0,1fr)_auto_auto_auto]"
                                        }`}
                                >
                                    {/* Thumbnail */}
                                    <div className="size-14 shrink-0 overflow-hidden rounded-[10px] border border-line bg-canvas transition-colors group-hover:border-cyan-600 sm:size-[72px]">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={resolveCartImg(item.pic, isMedicine)}
                                            alt={item.name || "Cart item"}
                                            className="block size-full object-cover"
                                            onError={(e) => {
                                                e.currentTarget.onerror = null
                                                e.currentTarget.src = isMedicine ? FALLBACK_MED_IMG : FALLBACK_LAB_IMG
                                            }}
                                        />
                                    </div>

                                    {/* Info */}
                                    <div className="min-w-0">
                                        <span className="mb-[5px] inline-block rounded-full bg-sky-100 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.09em] text-cyan-600">
                                            {isMedicine ? item.medicineCategory : item.labtestCategory}
                                        </span>
                                        <h3 className="mb-1 truncate text-[0.95rem] font-bold tracking-[-0.01em] text-ink">
                                            {item.name}
                                        </h3>
                                        {isMedicine ? (
                                            <MetaRow label="Unit price" value={`₹${item.price}`} />
                                        ) : (
                                            <div className="flex flex-col gap-px">
                                                <MetaRow label="Lab" value={item.lab} />
                                                <MetaRow label="Sample" value={item.sampleType} />
                                            </div>
                                        )}
                                    </div>

                                    {/* Quantity */}
                                    <div className="col-start-2 row-start-2 shrink-0 sm:col-auto sm:row-auto">
                                        {isMedicine && !isCheckout ? (
                                            <div
                                                role="group"
                                                aria-label="Quantity"
                                                className="flex w-fit items-center overflow-hidden rounded-full border border-line bg-white"
                                            >
                                                <button
                                                    onClick={() => updateRecord(item._id, "DEC")}
                                                    disabled={item.qty <= 1}
                                                    aria-label="Decrease quantity"
                                                    className="flex size-8 cursor-pointer items-center justify-center bg-transparent text-base text-muted transition hover:bg-cyan-600/[0.18] hover:text-cyan-600 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-muted"
                                                >
                                                    −
                                                </button>
                                                <span
                                                    aria-live="polite"
                                                    className="flex h-8 min-w-[30px] items-center justify-center border-x border-line font-jetbrains text-[0.82rem] font-semibold text-ink"
                                                >
                                                    {item.qty}
                                                </span>
                                                <button
                                                    onClick={() => updateRecord(item._id, "INC")}
                                                    aria-label="Increase quantity"
                                                    className="flex size-8 cursor-pointer items-center justify-center bg-transparent text-base text-muted transition hover:bg-cyan-600/[0.18] hover:text-cyan-600"
                                                >
                                                    +
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="rounded-lg border border-line bg-canvas px-3 py-1 font-jetbrains text-[0.82rem] font-semibold text-ink">
                                                ×{item.qty ?? 1}
                                            </span>
                                        )}
                                    </div>

                                    {/* Price */}
                                    <div className="col-start-3 row-start-2 min-w-[72px] shrink-0 text-right sm:col-auto sm:row-auto">
                                        <div className="mb-1 whitespace-nowrap font-jetbrains text-[0.68rem] text-muted">
                                            ₹{item.price}
                                            {isMedicine ? " / ea" : ""}
                                        </div>
                                        <div className="whitespace-nowrap font-jetbrains text-[1.2rem] font-bold tracking-[-0.02em] text-cyan-600">
                                            ₹{item.total}
                                        </div>
                                    </div>

                                    {/* Delete */}
                                    {!isCheckout && (
                                        <button
                                            onClick={() => deleteRecord(item._id)}
                                            aria-label={`Remove ${item.name} from cart`}
                                            title="Remove item"
                                            className="col-start-3 row-start-1 flex size-[30px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-red-500/20 bg-red-100 text-red-500 transition hover:scale-110 hover:border-red-500 hover:bg-red-500 hover:text-white sm:col-auto sm:row-auto sm:opacity-0 sm:group-hover:opacity-100"
                                        >
                                            <Svg size={13}>
                                                <polyline points="3 6 5 6 21 6" />
                                                <path d="M19 6l-1 14H6L5 6" />
                                                <path d="M10 11v6M14 11v6" />
                                                <path d="M9 6V4h6v2" />
                                            </Svg>
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* ── Summary column ── */}
                    <div className={isCheckout ? "w-full" : "w-full min-[960px]:sticky min-[960px]:top-6 min-[960px]:self-start"}>
                        <div className="relative overflow-hidden rounded-[14px] border border-line bg-white p-6 shadow-[0_8px_32px_rgba(13,27,42,0.10)]">
                            <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-600 to-transparent" />

                            <div className="mb-[18px] flex items-center gap-2.5">
                                <div className="flex size-[34px] shrink-0 items-center justify-center rounded-lg border border-cyan-600/20 bg-sky-100 text-cyan-600">
                                    <Svg size={14}>
                                        <path d="M4 2v20l3-2 2 2 2-2 2 2 2-2 3 2V2" />
                                        <line x1="8" y1="10" x2="16" y2="10" />
                                        <line x1="8" y1="14" x2="16" y2="14" />
                                    </Svg>
                                </div>
                                <span className="text-[1.05rem] font-extrabold tracking-[-0.01em] text-ink">
                                    Order Summary
                                </span>
                            </div>

                            <div className="my-3.5 h-px bg-line" />

                            <div className="mb-2.5 flex items-center justify-between text-[0.84rem] text-muted">
                                <span>
                                    Subtotal
                                    <span className="text-[0.8rem]">
                                        {" "}
                                        ({cart.length} item{cart.length !== 1 ? "s" : ""})
                                    </span>
                                </span>
                                <span className="font-jetbrains font-medium text-mid">₹{subtotal}</span>
                            </div>
                            <div className="mb-2.5 flex items-center justify-between text-[0.84rem] text-muted">
                                <span>{isMedicine ? "Delivery" : "Service Charge"}</span>
                                {deliveryCharge === 0 ? (
                                    <span className="flex items-center gap-[5px] font-bold text-emerald-500">
                                        <s className="font-normal text-muted">₹{isMedicine ? 50 : 100}</s> FREE
                                    </span>
                                ) : (
                                    <span className="font-jetbrains font-medium text-mid">₹{deliveryCharge}</span>
                                )}
                            </div>

                            <div className="my-3.5 h-px bg-line" />

                            <div className="mb-5 flex items-end justify-between">
                                <div>
                                    <p className="mb-0.5 text-base font-extrabold tracking-[-0.01em] text-ink">Total</p>
                                    <p className="m-0 text-[0.68rem] text-muted">incl. all taxes</p>
                                </div>
                                <div className="font-jetbrains text-[2rem] font-bold leading-none tracking-[-0.03em] text-cyan-600">
                                    ₹{total}
                                </div>
                            </div>

                            {/* Lab test date */}
                            {isCheckout && isLabtest && (
                                <div className="mt-1 border-t border-line pt-4">
                                    <label className={fieldLabelCls} htmlFor="hc-date-input">
                                        <Svg size={13}>
                                            <rect x="3" y="4" width="18" height="18" rx="2" />
                                            <line x1="16" y1="2" x2="16" y2="6" />
                                            <line x1="8" y1="2" x2="8" y2="6" />
                                            <line x1="3" y1="10" x2="21" y2="10" />
                                        </Svg>
                                        Preferred Test Date
                                    </label>
                                    <input
                                        id="hc-date-input"
                                        type="date"
                                        min={today}
                                        value={reservationDate}
                                        onChange={(e) => {
                                            setReservationDate(e.target.value)
                                            setDateError("")
                                        }}
                                        className={`box-border w-full rounded-lg border-[1.5px] bg-canvas px-[13px] py-2.5 font-jetbrains text-[0.87rem] text-ink focus:bg-white ${fieldFocusCls} ${dateError ? "border-red-500" : "border-line"
                                            }`}
                                    />
                                    {dateError && (
                                        <p role="alert" className="mt-1.5 flex items-center gap-[5px] text-[0.75rem] font-medium text-red-500">
                                            <Svg size={12} sw={2.5}>
                                                <circle cx="12" cy="12" r="10" />
                                                <line x1="12" y1="8" x2="12" y2="12" />
                                                <line x1="12" y1="16" x2="12.01" y2="16" />
                                            </Svg>
                                            {dateError}
                                        </p>
                                    )}
                                    {reservationDate && (
                                        <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-sky-100 px-[11px] py-2 text-[0.79rem] font-semibold text-cyan-600">
                                            <Svg size={13}>
                                                <polyline points="20 6 9 17 4 12" />
                                            </Svg>
                                            {new Date(reservationDate).toLocaleDateString("en-IN", {
                                                weekday: "long",
                                                day: "numeric",
                                                month: "long",
                                                year: "numeric",
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Payment method */}
                            {isCheckout && (
                                <div className="mt-1 border-t border-line pt-4">
                                    <label className={fieldLabelCls} htmlFor="hc-pay-select">
                                        <Svg size={13}>
                                            <rect x="1" y="4" width="22" height="16" rx="2" />
                                            <line x1="1" y1="10" x2="23" y2="10" />
                                        </Svg>
                                        Payment Method
                                    </label>
                                    <select
                                        id="hc-pay-select"
                                        value={mode}
                                        onChange={(e) => setMode(e.target.value)}
                                        className={`w-full cursor-pointer appearance-none rounded-lg border-[1.5px] border-line bg-canvas bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2710%27%20height=%276%27%20viewBox=%270%200%2010%206%27%3E%3Cpath%20d=%27M1%201l4%204%204-4%27%20stroke=%27%237a90a4%27%20stroke-width=%271.5%27%20fill=%27none%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27/%3E%3C/svg%3E')] bg-[length:10px_6px] bg-[right_14px_center] bg-no-repeat py-2.5 pl-3.5 pr-[38px] font-sora text-[0.85rem] text-ink ${fieldFocusCls}`}
                                    >
                                        <option value="COD">Cash on Delivery</option>
                                        <option value="Net Banking">Net Banking / UPI / Card</option>
                                    </select>
                                </div>
                            )}

                            {/* CTA */}
                            <button
                                onClick={
                                    isCheckout
                                        ? placeOrder
                                        : () => router.push(`/checkout/${isMedicine ? "medicine" : "labtest"}`)
                                }
                                className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-gradient-to-br from-cyan-600 to-cyan-700 px-5 py-[13px] font-sora text-[0.85rem] font-bold uppercase tracking-[0.06em] text-white shadow-[0_4px_18px_rgba(8,145,178,0.18)] transition hover:-translate-y-px hover:shadow-[0_8px_30px_rgba(8,145,178,0.35)] hover:brightness-105 active:scale-[0.98]"
                            >
                                {isCheckout ? (
                                    <>
                                        <Svg size={16} sw={2.5}>
                                            <polyline points="20 6 9 17 4 12" />
                                        </Svg>
                                        Place Order · ₹{total}
                                    </>
                                ) : (
                                    <>
                                        Proceed to Checkout
                                        <Svg size={16} sw={2.5}>
                                            <line x1="5" y1="12" x2="19" y2="12" />
                                            <polyline points="12 5 19 12 12 19" />
                                        </Svg>
                                    </>
                                )}
                            </button>

                            {!isCheckout && (
                                <Link
                                    href={browseHref}
                                    className="mt-3.5 block text-center text-[0.78rem] font-medium tracking-[0.03em] text-muted no-underline transition-colors hover:text-cyan-600"
                                >
                                    ← Continue {isMedicine ? "Shopping" : "Browsing"}
                                </Link>
                            )}

                            {/* Trust badges */}
                            {isCheckout && (
                                <div className="mt-[18px] flex justify-center gap-5 border-t border-line pt-4">
                                    {[
                                        { icon: "🔒", label: "Secure" },
                                        { icon: "↩️", label: "Easy Returns" },
                                        { icon: "🏥", label: "Verified" },
                                    ].map((b) => (
                                        <div key={b.label} className="flex w-[72px] flex-col items-center gap-[5px]">
                                            <div
                                                aria-hidden="true"
                                                className="flex size-7 items-center justify-center rounded-full border border-cyan-600/15 bg-sky-100 text-[0.75rem]"
                                            >
                                                {b.icon}
                                            </div>
                                            <span className="text-center text-[0.62rem] font-semibold tracking-[0.05em] text-muted">
                                                {b.label}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}