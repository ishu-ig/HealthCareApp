'use client'

import Link from 'next/link'

const FALLBACK_PKG_IMG =
    'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=80'

function FeatureRow({ label }) {
    return (
        <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-[#06A3DA]/10 py-1 sm:mb-2 sm:py-1.5">
            <span className="truncate text-[0.72rem] text-slate-600 sm:text-[0.84rem]">{label}</span>
            <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#06A3DA]/10 sm:h-5 sm:w-5">
                <i className="fa fa-check text-[0.55rem] text-[#06A3DA] sm:text-[0.65rem]" />
            </div>
        </div>
    )
}

export default function HealthPackageCard({
    img,
    title,
    price,
    features = [],
    href = '/appointment',
    buttonLabel = 'Book Package',
}) {
    return (
        <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_6px_28px_rgba(9,30,62,0.07)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#06A3DA]/40 hover:shadow-[0_20px_44px_rgba(6,163,218,0.14)] sm:rounded-[20px]">
            {/* Image + price badge */}
            <div className="relative shrink-0">
                <div className="relative h-[135px] overflow-hidden bg-slate-100 sm:h-[200px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={img || FALLBACK_PKG_IMG}
                        alt={title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = FALLBACK_PKG_IMG
                        }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#091E3E]/5 to-[#091E3E]/45" />
                </div>

                {/* Price badge */}
                <div className="absolute -bottom-7 left-1/2 z-[2] flex h-14 w-14 -translate-x-1/2 flex-col items-center justify-center rounded-full border-[2.5px] border-[#06A3DA] bg-white shadow-[0_6px_16px_rgba(9,30,62,0.14)] sm:-bottom-9 sm:h-[72px] sm:w-[72px] sm:border-[3px]">
                    <span className="font-['Jost',sans-serif] text-[0.82rem] font-black leading-none text-[#06A3DA] sm:text-[1.08rem]">
                        {price}
                    </span>
                </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col px-3.5 pb-4 pt-9 sm:px-6 sm:pb-6 sm:pt-12">
                <h4 className="mb-3 truncate text-center font-['Jost',sans-serif] text-[0.92rem] font-extrabold text-[#091E3E] sm:mb-4 sm:text-[1.15rem]">
                    {title}
                </h4>

                <div className="flex-1">
                    {features.map((f) => (
                        <FeatureRow key={f} label={f} />
                    ))}
                </div>

                <Link
                    href={href}
                    className="mt-4 block rounded-full bg-gradient-to-r from-[#06A3DA] to-[#0484B8] px-3 py-2 text-center text-[0.75rem] font-bold text-white no-underline shadow-sm shadow-[#06A3DA]/25 transition-all duration-200 hover:from-[#F57E57] hover:to-[#d05c35] sm:mt-5 sm:py-2.5 sm:text-[0.86rem]"
                >
                    {buttonLabel}
                </Link>
            </div>
        </div>
    )
}
