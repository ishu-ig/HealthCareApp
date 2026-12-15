'use client'

import React from 'react'
import Link from 'next/link'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination, Autoplay, A11y } from 'swiper/modules'
import { ArrowRight } from 'lucide-react'

import 'swiper/css'
import 'swiper/css/pagination'

// Full class strings so Tailwind can detect them
const THEMES = {
    sky: {
        badge: 'bg-[#06a3da]/10 text-[#06a3da] border-[#06a3da]/25',
        arrow: 'border-[#06a3da]/30 text-[#06a3da] hover:bg-[#06a3da] hover:text-white',
        link: 'text-[#06a3da] hover:text-[#f57e57]',
        bullet:
            '[&_.swiper-pagination-bullet]:!bg-[#06a3da]/30 [&_.swiper-pagination-bullet-active]:!bg-[#06a3da]',
    },
    teal: {
        badge: 'bg-teal-600/10 text-teal-700 border-teal-600/25',
        arrow: 'border-teal-600/30 text-teal-700 hover:bg-teal-600 hover:text-white',
        link: 'text-teal-700 hover:text-[#f57e57]',
        bullet:
            '[&_.swiper-pagination-bullet]:!bg-teal-600/30 [&_.swiper-pagination-bullet-active]:!bg-teal-600',
    },
}

/**
 * Reusable heading + Swiper carousel.
 */
export default function CardSlider({
    id,
    badge,
    title,
    subtitle,
    viewAllHref,
    items = [],
    Card,
    cardProps = {},
    theme = 'sky',
}) {
    const t = THEMES[theme] || THEMES.sky

    if (!items || items.length === 0) return null

    return (
        <section className="mx-auto w-full max-w-7xl px-4 py-10 md:py-14">
            {/* Heading — centered */}
            <div className="mb-6 flex flex-col items-center text-center gap-3 md:mb-8">
                <div className="mx-auto max-w-2xl">
                    {badge && (
                        <span
                            className={`mb-2 inline-block rounded-full border px-3 py-1 font-['Outfit',sans-serif] text-[0.7rem] font-bold uppercase tracking-wider ${t.badge}`}
                        >
                            {badge}
                        </span>
                    )}
                    <h2 className="m-0 font-['DM_Serif_Display',serif] text-[clamp(1.5rem,3vw,2.15rem)] leading-tight text-[#091e3e]">
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="mb-0 mt-2 text-sm leading-relaxed text-slate-500">{subtitle}</p>
                    )}
                </div>

                {viewAllHref && (
                    <div className="flex items-center justify-center pt-1">
                        <Link
                            href={viewAllHref}
                            className={`inline-flex items-center gap-1.5 font-['Outfit',sans-serif] text-xs sm:text-sm font-bold no-underline transition-colors ${t.link}`}
                        >
                            View all <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </Link>
                    </div>
                )}
            </div>

            {/* Slider */}
            <Swiper
                modules={[Pagination, Autoplay, A11y]}
                pagination={{ el: `.${id}-pagination`, clickable: true }}
                autoplay={{ delay: 4500, disableOnInteraction: false, pauseOnMouseEnter: true }}
                rewind={true}
                spaceBetween={12}
                slidesPerView={1.25}
                breakpoints={{
                    480: { slidesPerView: 2, spaceBetween: 14 },
                    768: { slidesPerView: 3, spaceBetween: 18 },
                    1024: { slidesPerView: 4, spaceBetween: 20 },
                }}
                className="!pb-2"
            >
                {items.map((item, index) => (
                    <SwiperSlide key={item._id || item.id || index} className="!h-auto">
                        <Card item={item} {...cardProps} />
                    </SwiperSlide>
                ))}
            </Swiper>

            <div
                className={`${id}-pagination mt-5 flex justify-center gap-1.5 ${t.bullet}`}
            />
        </section>
    )
}
