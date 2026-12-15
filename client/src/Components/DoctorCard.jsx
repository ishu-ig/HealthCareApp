'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowRight, Star, Building2 } from 'lucide-react'

const FALLBACK_DOCTOR_IMG = 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=500&auto=format&fit=crop&q=80'

export default function DoctorCard({ item }) {
    const BASE = process.env.NEXT_PUBLIC_BACKEND_SERVER || ''
    const rawPic = item?.pic || item?.image
    const imgSrc = rawPic
        ? (rawPic.startsWith('http') ? rawPic : `${BASE}/${rawPic}`)
        : FALLBACK_DOCTOR_IMG

    const specName = typeof item?.specialization === 'object' ? item?.specialization?.name : item?.specialization || 'General Physician'
    const hospName = typeof item?.hospital === 'object' ? item?.hospital?.name : item?.hospital || ''
    const doctorId = item?._id || item?.id || 'dr-1'

    return (
        <div className="group flex h-full flex-col overflow-hidden rounded-[14px] border border-[#06A3DA]/10 bg-white shadow-[0_4px_24px_rgba(9,30,62,0.08)] transition-all duration-300 ease-[cubic-bezier(.4,0,.2,1)] hover:-translate-y-1.5 hover:shadow-[0_20px_48px_rgba(6,163,218,0.18)] sm:rounded-[18px]">
            {/* Image */}
            <div className="relative h-[150px] shrink-0 overflow-hidden sm:h-[220px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={imgSrc}
                    alt={item.name}
                    className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                    onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = FALLBACK_DOCTOR_IMG
                    }}
                />
                <div className="absolute bottom-2 left-2 rounded-full border border-[#06A3DA]/30 bg-[#091E3E]/85 px-2.5 py-0.5 font-['Outfit',sans-serif] text-[0.62rem] font-bold uppercase tracking-[0.04em] text-[#06A3DA] backdrop-blur-[6px] sm:bottom-3 sm:left-3 sm:px-3 sm:py-1 sm:text-[0.68rem] sm:tracking-[0.06em]">
                    {specName}
                </div>

                <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[0.68rem] font-bold text-amber-600 shadow-sm backdrop-blur-sm">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    <span>{item.rating || '4.9'}</span>
                </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col gap-2 px-3 pb-3.5 pt-3 sm:gap-3 sm:px-[18px] sm:pb-5 sm:pt-[18px]">
                <div>
                    <h5 className="m-0 truncate font-['DM_Serif_Display',serif] text-[0.95rem] leading-tight text-[#091E3E] sm:text-[1.08rem] sm:leading-[1.25]">
                        {item.name}
                    </h5>
                    {hospName && (
                        <p className="m-0 mt-1 flex items-center gap-1 text-[0.72rem] text-slate-500 font-medium truncate">
                            <Building2 className="h-3 w-3 text-sky-500 shrink-0" />
                            <span className="truncate">{hospName}</span>
                        </p>
                    )}
                </div>

                {/* Stats */}
                <div className="flex items-center gap-1.5 rounded-lg border border-[#06A3DA]/10 bg-[#06A3DA]/[0.06] px-2 py-1.5 sm:gap-3 sm:rounded-[10px] sm:px-3.5 sm:py-2.5">
                    <div className="flex flex-1 flex-col items-center gap-px">
                        <span className="font-['DM_Serif_Display',serif] text-[0.85rem] leading-none text-[#091E3E] sm:text-base">
                            {item.experience || '8'}+
                        </span>
                        <span className="font-['Outfit',sans-serif] text-[0.58rem] font-semibold uppercase tracking-[0.06em] text-slate-400 sm:text-[0.65rem]">
                            Yrs Exp
                        </span>
                    </div>

                    <div className="h-5 w-px shrink-0 bg-[#06A3DA]/20 sm:h-7" />

                    <div className="flex flex-1 flex-col items-center gap-px">
                        <span className="font-['DM_Serif_Display',serif] text-[0.85rem] leading-none text-[#091E3E] sm:text-base">
                            ₹{item.fees || item.consultationType?.[0]?.fees || '500'}
                        </span>
                        <span className="font-['Outfit',sans-serif] text-[0.58rem] font-semibold uppercase tracking-[0.06em] text-slate-400 sm:text-[0.65rem]">
                            Fees
                        </span>
                    </div>
                </div>

                {/* Book button */}
                <Link
                    href={`/doctorDetail/${doctorId}`}
                    className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-br from-[#06A3DA] to-[#0080b0] px-3 py-2 font-['Outfit',sans-serif] text-[0.75rem] font-bold text-white no-underline shadow-[0_4px_14px_rgba(6,163,218,0.3)] transition-all duration-[250ms] hover:-translate-y-px hover:from-[#F57E57] hover:to-[#d05c35] hover:shadow-[0_6px_20px_rgba(245,126,87,0.35)] sm:px-4 sm:py-2.5 sm:text-[0.82rem]"
                >
                    <span>Book Appointment</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                </Link>
            </div>
        </div>
    )
}
