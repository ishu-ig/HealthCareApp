'use client'

import React from 'react'
import Link from 'next/link'
import { HeartPulse, ArrowRight, ShieldCheck } from 'lucide-react'

const FALLBACK_NURSE_IMG = 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=500&auto=format&fit=crop&q=80'
const NURSE_SVG_FALLBACK = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' fill='%23ccfbf1'/><circle cx='60' cy='44' r='22' fill='%230d9488'/><path d='M22 108c0-21 17-34 38-34s38 13 38 34' fill='%230d9488'/><rect x='54' y='16' width='12' height='4' rx='2' fill='%23ffffff'/><rect x='58' y='12' width='4' height='12' rx='2' fill='%23ffffff'/></svg>"

function resolveNurseImg(rawPic) {
    const cleanBase = (process.env.NEXT_PUBLIC_BACKEND_SERVER || '').replace(/\/+$/, '')
    const cleanRaw = typeof rawPic === 'string' ? rawPic.trim().replace(/\\/g, '/').replace(/^\/+/, '') : ''
    if (!cleanRaw) return FALLBACK_NURSE_IMG
    if (/^(https?:|data:|blob:)/i.test(cleanRaw)) return cleanRaw
    return cleanBase ? `${cleanBase}/${cleanRaw}` : `/${cleanRaw}`
}

export default function NurseCard({ item, href }) {
    const rawPic = item?.pic || item?.image
    const imgSrc = resolveNurseImg(rawPic)

    const nurseId = item?._id || item?.id || 'nurse-1'

    return (
        <div className="group flex h-full flex-col overflow-hidden rounded-[14px] border border-teal-600/15 bg-white shadow-[0_4px_24px_rgba(9,30,62,0.08)] transition-all duration-300 ease-[cubic-bezier(.4,0,.2,1)] hover:-translate-y-1.5 hover:shadow-[0_20px_48px_rgba(13,148,136,0.18)] sm:rounded-[18px]">
            {/* Top: gradient backdrop, avatar, department badge */}
            <div className="relative flex shrink-0 flex-col items-center bg-gradient-to-br from-teal-50 via-white to-sky-50 px-3 pb-3 pt-5 sm:pb-4 sm:pt-7">
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-teal-500/10" />

                <div className="relative h-[84px] w-[84px] overflow-hidden rounded-full border-[3px] border-white bg-slate-100 shadow-[0_6px_20px_rgba(13,148,136,0.25)] ring-2 ring-teal-500/40 transition-transform duration-500 ease-out group-hover:scale-105 sm:h-[105px] sm:w-[105px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={imgSrc}
                        alt={item.name}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                            if (e.currentTarget.src !== FALLBACK_NURSE_IMG) {
                                e.currentTarget.src = FALLBACK_NURSE_IMG
                            } else {
                                e.currentTarget.onerror = null
                                e.currentTarget.src = NURSE_SVG_FALLBACK
                            }
                        }}
                    />
                </div>

                <div className="mt-2.5 flex items-center gap-1 rounded-full border border-teal-600/30 bg-teal-600/10 px-2.5 py-0.5 font-['Outfit',sans-serif] text-[0.62rem] font-bold uppercase tracking-[0.04em] text-teal-700 sm:px-3 sm:py-1 sm:text-[0.68rem]">
                    <ShieldCheck className="h-3 w-3" />
                    <span className="truncate max-w-[140px]">{item.departments?.[0]?.name || item.department || 'Bedside Care'}</span>
                </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col gap-2 px-3 pb-3.5 pt-2.5 sm:gap-3 sm:px-[18px] sm:pb-5 sm:pt-3">
                <h5 className="m-0 truncate text-center font-['DM_Serif_Display',serif] text-[0.95rem] leading-tight text-[#091E3E] sm:text-[1.08rem] sm:leading-[1.25]">
                    {item.name}
                </h5>

                {item.hospital?.name && (
                    <p className="m-0 flex items-center justify-center gap-1 truncate text-center text-[0.68rem] font-semibold text-emerald-700 sm:text-[0.73rem]">
                        <span>🏥</span>
                        <span className="truncate">{item.hospital.name}</span>
                    </p>
                )}

                {/* Stats */}
                <div className="flex items-center gap-1.5 rounded-lg border border-teal-600/15 bg-teal-600/[0.06] px-2 py-1.5 sm:gap-3 sm:rounded-[10px] sm:px-3.5 sm:py-2.5">
                    <div className="flex flex-1 flex-col items-center gap-px">
                        <HeartPulse className="h-3.5 w-3.5 text-teal-600" />
                        <span className="font-['DM_Serif_Display',serif] text-[0.82rem] leading-none text-[#091E3E] sm:text-base">
                            {item.experience || '5'}+ yrs
                        </span>
                        <small className="font-['Outfit',sans-serif] text-[0.55rem] font-semibold uppercase tracking-[0.06em] text-slate-400 sm:text-[0.65rem]">
                            Experience
                        </small>
                    </div>

                    <div className="h-7 w-px shrink-0 bg-teal-600/20 sm:h-9" />

                    <div className="flex flex-1 flex-col items-center gap-px">
                        <span className="font-['DM_Serif_Display',serif] text-[0.82rem] font-bold leading-none text-[#091E3E] sm:text-base">
                            ₹{item.fees || '800'}
                        </span>
                        <small className="font-['Outfit',sans-serif] text-[0.55rem] font-semibold uppercase tracking-[0.06em] text-slate-400 sm:text-[0.65rem]">
                            Per Shift
                        </small>
                    </div>
                </div>

                {/* Request button */}
                <Link
                    href={href || `/nurseDetail/${nurseId}`}
                    className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-br from-teal-600 to-teal-700 px-3 py-2 font-['Outfit',sans-serif] text-[0.75rem] font-bold text-white no-underline shadow-[0_4px_14px_rgba(13,148,136,0.3)] transition-all duration-[250ms] hover:-translate-y-px hover:from-[#F57E57] hover:to-[#d05c35] hover:shadow-[0_6px_20px_rgba(245,126,87,0.35)] sm:px-4 sm:py-2.5 sm:text-[0.82rem]"
                >
                    <span>Request Nurse</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                </Link>
            </div>
        </div>
    )
}
