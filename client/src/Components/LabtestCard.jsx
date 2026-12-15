'use client'

import React from 'react'
import Link from 'next/link'
import { Building, Droplet, Clock, CalendarCheck } from 'lucide-react'

const FALLBACK_LAB_IMG =
    'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=500&auto=format&fit=crop&q=60'

export default function LabtestCard({ item }) {
    const BASE = process.env.NEXT_PUBLIC_BACKEND_SERVER || ''
    const rawPic = item?.pic || item?.image
    const imgSrc = rawPic
        ? (rawPic.startsWith('http') ? rawPic : `${BASE}/${rawPic}`)
        : FALLBACK_LAB_IMG

    const testId = item?._id || item?.id || 'lab-1'
    const categoryName = typeof item?.labtestCategory === 'object' ? item?.labtestCategory?.name : item?.labtestCategory || 'Diagnostic Test'
    const labName = typeof item?.lab === 'object' ? item?.lab?.name : item?.lab || 'Certified Medical Lab'

    const basePrice = Number(item?.basePrice) || 800
    const finalPrice = Number(item?.finalPrice) || 499
    const discount = item?.discount || (basePrice > finalPrice ? Math.round(((basePrice - finalPrice) / basePrice) * 100) : 0)

    return (
        <div className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-[#06a3da]/[0.14] bg-white shadow-[0_6px_25px_rgba(9,30,62,0.07)] transition-all duration-300 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-1.5 hover:border-[#06a3da]/35 hover:shadow-[0_20px_45px_rgba(6,163,218,0.18)]">
            {/* Image */}
            <div className="relative flex h-[190px] shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100 sm:h-[220px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={imgSrc}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-[400ms] ease-out group-hover:scale-[1.06]"
                    onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = FALLBACK_LAB_IMG
                    }}
                />

                <div className="absolute bottom-2.5 left-2.5 rounded-full border border-sky-400/30 bg-[#091e3e]/85 px-2.5 py-0.5 font-['Outfit',sans-serif] text-[0.62rem] font-bold uppercase tracking-[0.04em] text-sky-400 backdrop-blur-[6px] sm:bottom-3 sm:left-3 sm:px-3 sm:py-1 sm:text-[0.68rem]">
                    {categoryName}
                </div>

                {discount > 0 && (
                    <span className="absolute right-2.5 top-2.5 rounded-md bg-gradient-to-br from-red-500 to-red-600 px-2 py-0.5 font-['Outfit',sans-serif] text-[0.68rem] font-extrabold text-white shadow-[0_3px_10px_rgba(239,68,68,0.35)] sm:right-3 sm:top-3 sm:px-[9px] sm:py-[3px] sm:text-[0.7rem]">
                        {discount}% OFF
                    </span>
                )}
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col gap-2.5 px-4 pb-4 pt-3.5 sm:gap-3 sm:px-6 sm:pb-[26px] sm:pt-[22px]">
                <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 truncate font-['Outfit',sans-serif] text-[0.72rem] font-semibold text-slate-500 sm:text-[0.76rem]">
                        <Building className="h-3.5 w-3.5 text-[#06a3da]" />
                        <span className="truncate">{labName}</span>
                    </span>
                </div>

                <h5
                    className="m-0 line-clamp-2 min-h-[2.6em] font-['Outfit',sans-serif] text-[0.95rem] font-bold leading-[1.32] text-[#091e3e] sm:text-[1.12rem]"
                    title={item.name}
                >
                    {item.name}
                </h5>

                {/* Specimen & turnaround stats */}
                <div className="grid grid-cols-2 gap-2">
                    <div className="flex min-w-0 flex-col gap-px rounded-[10px] border border-[#06a3da]/[0.12] bg-[#06a3da]/5 px-2.5 py-1.5">
                        <span className="font-['Outfit',sans-serif] text-[0.62rem] font-bold uppercase tracking-[0.04em] text-slate-400">
                            Sample
                        </span>
                        <div className="flex items-center gap-1">
                            <Droplet className="h-3 w-3 text-red-500 shrink-0" />
                            <strong className="truncate font-['Outfit',sans-serif] text-[0.75rem] text-[#091e3e]">
                                {item.sampleType || 'Blood'}
                            </strong>
                        </div>
                    </div>

                    <div className="flex min-w-0 flex-col gap-px rounded-[10px] border border-[#06a3da]/[0.12] bg-[#06a3da]/5 px-2.5 py-1.5">
                        <span className="font-['Outfit',sans-serif] text-[0.62rem] font-bold uppercase tracking-[0.04em] text-slate-400">
                            Report
                        </span>
                        <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3 text-[#06a3da] shrink-0" />
                            <strong className="truncate font-['Outfit',sans-serif] text-[0.75rem] text-[#091e3e]">
                                {item.reportTime || '24 Hrs'}
                            </strong>
                        </div>
                    </div>
                </div>

                {/* Pricing */}
                <div className="flex items-center justify-between rounded-xl border border-[#06a3da]/10 bg-[#06a3da]/5 px-3 py-2 sm:px-3.5 sm:py-2.5">
                    <div className="flex items-baseline gap-1.5 sm:gap-2">
                        <span className="font-['Outfit',sans-serif] text-[1.1rem] font-extrabold text-[#091e3e] sm:text-[1.25rem]">
                            ₹{finalPrice}
                        </span>
                        {basePrice > finalPrice && (
                            <span className="font-['Outfit',sans-serif] text-[0.75rem] font-medium text-slate-400 line-through sm:text-xs">
                                ₹{basePrice}
                            </span>
                        )}
                    </div>
                </div>

                {/* Book Test button */}
                <Link
                    href={`/labDetail/${testId}`}
                    className="mt-auto inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-[#06a3da] to-[#0484b8] py-2 font-['Outfit',sans-serif] text-[0.76rem] font-bold text-white no-underline shadow-[0_4px_14px_rgba(6,163,218,0.25)] transition duration-200 hover:-translate-y-px hover:from-[#f57e57] hover:to-[#d05c35] hover:shadow-[0_6px_20px_rgba(245,126,87,0.35)] sm:py-2.5 sm:text-[0.82rem]"
                >
                    <CalendarCheck className="h-3.5 w-3.5" />
                    <span>Book Test</span>
                </Link>
            </div>
        </div>
    )
}
