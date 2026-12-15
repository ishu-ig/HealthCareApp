"use client"
import React, { useState } from 'react'
import Link from 'next/link'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination, Autoplay, Navigation } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/navigation'

const whyChooseFeatures = [
    {
        icon: 'fa-user-md',
        tag: '500+ Specialists',
        title: 'Top Medical Specialists',
        desc: 'Consult leading board-certified doctors with decades of clinical experience across 20+ departments.',
        stat: '99.4%',
        statLabel: 'Patient Satisfaction',
        accent: '#7c3aed',
        accentLight: '#ede9fe',
        accentGradient: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
        glow: 'rgba(124, 58, 237, 0.22)',
        link: '/doctors',
    },
    {
        icon: 'fa-ambulance',
        tag: 'Rapid Response',
        title: '24/7 Emergency & SOS',
        desc: 'Instant GPS-tracked ambulance dispatch and emergency triage support whenever urgent care is needed.',
        stat: '<12 min',
        statLabel: 'Avg Response Time',
        accent: '#dc2626',
        accentLight: '#fee2e2',
        accentGradient: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
        glow: 'rgba(220, 38, 38, 0.22)',
        link: '/blood-bank',
    },
    {
        icon: 'fa-pills',
        tag: '100% Authentic',
        title: 'Certified Digital Pharmacy',
        desc: 'Get genuine medications delivered directly with temperature-controlled shipping and up to 25% savings.',
        stat: '10,000+',
        statLabel: 'Medicines in Stock',
        accent: '#059669',
        accentLight: '#d1fae5',
        accentGradient: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
        glow: 'rgba(5, 150, 105, 0.22)',
        link: '/medicine',
    },
    {
        icon: 'fa-microscope',
        tag: 'NABL Certified',
        title: 'Advanced Diagnostic Labs',
        desc: 'High-precision automated pathology testing with same-day digital reports and free home sample collection.',
        stat: '500+',
        statLabel: 'Diagnostic Tests',
        accent: '#0284c7',
        accentLight: '#e0f2fe',
        accentGradient: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)',
        glow: 'rgba(2, 132, 199, 0.22)',
        link: '/lab',
    },
    {
        icon: 'fa-user-nurse',
        tag: 'Home Care',
        title: 'Compassionate Nursing',
        desc: 'Dedicated registered nurses for post-operative recovery, elderly assistance, wound dressing, and vitals tracking.',
        stat: '24/7',
        statLabel: 'Bedside Support',
        accent: '#db2777',
        accentLight: '#fce7f3',
        accentGradient: 'linear-gradient(135deg, #db2777 0%, #f472b6 100%)',
        glow: 'rgba(219, 39, 119, 0.22)',
        link: '/nurses',
    },
    {
        icon: 'fa-tint',
        tag: 'Live Matching',
        title: 'Emergency Blood Network',
        desc: 'Real-time blood bank inventory matrix connecting donors and hospitals instantly in life-critical emergencies.',
        stat: '8 Groups',
        statLabel: 'Real-time Stock',
        accent: '#e11d48',
        accentLight: '#ffe4e6',
        accentGradient: 'linear-gradient(135deg, #e11d48 0%, #f43f5e 100%)',
        glow: 'rgba(225, 29, 72, 0.22)',
        link: '/blood-bank',
    },
    {
        icon: 'fa-shield-alt',
        tag: 'HIPAA Encrypted',
        title: 'Secure Health Records',
        desc: 'Bank-grade 256-bit encryption ensuring your diagnostic history and prescriptions remain completely private.',
        stat: '100%',
        statLabel: 'Data Privacy',
        accent: '#0891b2',
        accentLight: '#cffafe',
        accentGradient: 'linear-gradient(135deg, #0891b2 0%, #06b6d4 100%)',
        glow: 'rgba(8, 145, 178, 0.22)',
        link: '/profile',
    },
    {
        icon: 'fa-hand-holding-usd',
        tag: 'Zero Hidden Fees',
        title: 'Affordable Transparent Pricing',
        desc: 'Fair, upfront pricing on all hospital visits, pharmacy packages, and routine health checkups.',
        stat: 'Save 30%',
        statLabel: 'On Health Plans',
        accent: '#d97706',
        accentLight: '#fef3c7',
        accentGradient: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)',
        glow: 'rgba(217, 119, 6, 0.22)',
        link: '/appointment',
    },
]

const trustBadges = [
    { icon: 'fa-certificate', text: 'ISO 9001:2015 Certified' },
    { icon: 'fa-shield-alt', text: 'HIPAA Compliant & Encrypted' },
    { icon: 'fa-vial', text: 'NABL Accredited Labs' },
    { icon: 'fa-user-md', text: '24/7 Verified Doctor Network' },
    { icon: 'fa-star', text: '5-Star Patient Satisfaction' },
]

const navBtn =
    "hidden sm:grid absolute top-[calc(50%-28px)] z-10 h-[44px] w-[44px] cursor-pointer place-items-center rounded-full border-[1.5px] border-slate-200 bg-white text-[0.9rem] text-slate-800 shadow-[0_6px_22px_rgba(15,23,42,0.12)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-[1.12] hover:border-transparent hover:bg-gradient-to-br hover:from-[#06a3da] hover:to-[#7c3aed] hover:text-white hover:shadow-[0_10px_28px_rgba(6,163,218,0.3)]"

export default function Features() {
    const [swiperInstance, setSwiperInstance] = useState(null)
    return (
        <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-sky-50 py-14 md:py-20 font-['Plus_Jakarta_Sans',sans-serif]">
            {/* Glowing background orbs */}
            <div className="pointer-events-none absolute -left-[8%] top-[10%] h-[380px] w-[380px] animate-pulse rounded-full bg-[#06a3da]/[0.10] blur-[100px]" />
            <div className="pointer-events-none absolute -right-[8%] bottom-[10%] h-[380px] w-[380px] animate-pulse rounded-full bg-[#7c3aed]/[0.10] blur-[100px]" />

            <div className="relative z-[2] mx-auto w-full max-w-7xl px-4">
                {/* Header */}
                <div className="relative z-[2] mb-10 text-center md:mb-12">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#06a3da]/25 bg-white px-5 py-1.5 text-[0.75rem] font-extrabold uppercase tracking-[0.1em] text-[#06a3da] shadow-[0_4px_18px_rgba(6,163,218,0.10)]">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-[#06a3da]" />
                        Why Choose HealthCare
                        <span className="h-2 w-2 animate-pulse rounded-full bg-[#06a3da]" />
                    </div>

                    <h2 className="mb-3 font-['Outfit',sans-serif] text-[clamp(1.75rem,4vw,2.85rem)] font-extrabold leading-[1.18] tracking-[-0.025em] text-slate-900">
                        Patient-Centered Healthcare, <br className="hidden sm:block" />
                        <span className="bg-gradient-to-br from-[#06a3da] to-[#7c3aed] bg-clip-text text-transparent">
                            Built on Excellence &amp; Trust
                        </span>
                    </h2>

                    <p className="mx-auto max-w-[600px] text-sm leading-[1.65] text-slate-500 sm:text-[1rem]">
                        We integrate clinical mastery with cutting-edge medical technology and heartfelt care, ensuring your treatment experience is seamless, safe, and transparent.
                    </p>
                </div>

                {/* Swiper carousel */}
                <div
                    className="
            relative px-0 sm:px-12
            [&_.swiper]:!pb-12
            [&_.swiper-pagination-bullet]:!h-2 [&_.swiper-pagination-bullet]:!w-2
            [&_.swiper-pagination-bullet]:!bg-slate-300 [&_.swiper-pagination-bullet]:!opacity-100
            [&_.swiper-pagination-bullet]:transition-all [&_.swiper-pagination-bullet]:duration-300
            [&_.swiper-pagination-bullet-active]:!w-7 [&_.swiper-pagination-bullet-active]:!rounded-md
            [&_.swiper-pagination-bullet-active]:!bg-[#06a3da]
          "
                >
                    <Swiper
                        key={`why-choose-swiper-${whyChooseFeatures.length}`}
                        modules={[Pagination, Autoplay, Navigation]}
                        onSwiper={setSwiperInstance}
                        pagination={{ clickable: true }}
                        navigation={{ nextEl: '.why-next', prevEl: '.why-prev' }}
                        autoplay={{ delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true }}
                        slidesPerView={1}
                        spaceBetween={16}
                        loop={true}
                        watchSlidesProgress={true}
                        breakpoints={{
                            640: { slidesPerView: 2, spaceBetween: 20 },
                            1024: { slidesPerView: 3, spaceBetween: 24 },
                        }}
                    >
                        {whyChooseFeatures.map((item, idx) => (
                            <SwiperSlide key={idx}>
                                <Link
                                    href={item.link}
                                    style={{ '--card-accent': item.accent, '--card-glow': item.glow }}
                                    className="
                    group relative flex h-[320px] sm:h-[360px] flex-col justify-between overflow-hidden
                    rounded-3xl border border-slate-200/90 bg-white p-5 sm:px-6 sm:py-7 no-underline
                    shadow-[0_6px_26px_rgba(15,23,42,0.05)]
                    transition-all duration-[400ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]
                    hover:-translate-y-2 hover:scale-[1.01]
                    hover:border-[color:var(--card-accent)] hover:shadow-[0_20px_48px_var(--card-glow)]
                    after:pointer-events-none after:absolute after:-left-1/2 after:-top-1/2 after:z-[5]
                    after:h-[200%] after:w-[200%] after:-translate-x-full after:rotate-45
                    after:bg-[linear-gradient(60deg,transparent_40%,rgba(255,255,255,0.4)_50%,transparent_60%)]
                    after:transition-transform after:duration-[900ms] after:ease-out
                    hover:after:translate-x-[200%]
                  "
                                >
                                    <div>
                                        {/* Icon + tag */}
                                        <div className="mb-[22px] flex items-center justify-between">
                                            <div
                                                className="grid h-[58px] w-[58px] place-items-center rounded-2xl text-[1.45rem] text-white shadow-[0_8px_20px_var(--card-glow)] transition-transform duration-300 group-hover:rotate-[5deg] group-hover:scale-110"
                                                style={{ background: item.accentGradient }}
                                            >
                                                <i className={`fa ${item.icon}`}></i>
                                            </div>
                                            <span
                                                className="rounded-full border px-3.5 py-[5px] text-[0.74rem] font-extrabold tracking-[0.04em]"
                                                style={{
                                                    color: item.accent,
                                                    background: item.accentLight,
                                                    borderColor: `${item.accent}33`,
                                                }}
                                            >
                                                {item.tag}
                                            </span>
                                        </div>

                                        <h3 className="mb-2.5 font-['Outfit',sans-serif] text-[1.25rem] font-bold leading-[1.3] text-slate-900 transition-colors duration-200 group-hover:text-[color:var(--card-accent)]">
                                            {item.title}
                                        </h3>

                                        <p className="mb-5 line-clamp-3 text-[0.9rem] leading-[1.6] text-slate-500">
                                            {item.desc}
                                        </p>
                                    </div>

                                    {/* Footer: stat + arrow */}
                                    <div className="flex items-center justify-between border-t border-slate-100 pt-[18px]">
                                        <div>
                                            <span className="block font-['Outfit',sans-serif] text-[1.25rem] font-extrabold leading-none text-[color:var(--card-accent)]">
                                                {item.stat}
                                            </span>
                                            <span className="mt-0.5 block text-[0.72rem] font-semibold text-slate-400">
                                                {item.statLabel}
                                            </span>
                                        </div>

                                        <div className="grid h-[38px] w-[38px] place-items-center rounded-full border border-slate-200 bg-slate-50 text-[0.85rem] text-slate-600 transition-all duration-[250ms] group-hover:translate-x-1 group-hover:border-transparent group-hover:bg-[color:var(--card-accent)] group-hover:text-white group-hover:shadow-[0_4px_14px_var(--card-glow)]">
                                            <i className="fa fa-arrow-right"></i>
                                        </div>
                                    </div>
                                </Link>
                            </SwiperSlide>
                        ))}
                    </Swiper>

                    {/* Navigation arrows */}
                    <button
                        type="button"
                        onClick={() => swiperInstance?.slidePrev()}
                        className={`why-prev left-0 ${navBtn}`}
                        aria-label="Previous Feature"
                    >
                        <i className="fa fa-chevron-left"></i>
                    </button>
                    <button
                        type="button"
                        onClick={() => swiperInstance?.slideNext()}
                        className={`why-next right-0 ${navBtn}`}
                        aria-label="Next Feature"
                    >
                        <i className="fa fa-chevron-right"></i>
                    </button>
                </div>

                {/* Bottom trust strip */}
                <div className="mt-[clamp(28px,5vw,50px)] rounded-3xl border-[1.5px] border-slate-200/90 bg-white px-[clamp(16px,3vw,24px)] py-[clamp(14px,3vw,20px)] shadow-[0_8px_30px_rgba(15,23,42,0.05)]">
                    <div className="flex flex-wrap items-center justify-center gap-[clamp(8px,1.8vw,14px)]">
                        {trustBadges.map((badge, i) => (
                            <div
                                key={i}
                                className="inline-flex items-center gap-1.5 whitespace-normal rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-[0.72rem] font-bold text-slate-700 transition-all duration-[250ms] hover:-translate-y-0.5 hover:border-emerald-500 hover:bg-white hover:text-slate-900 hover:shadow-[0_4px_14px_rgba(16,185,129,0.15)] sm:gap-2 sm:whitespace-nowrap sm:px-4 sm:py-2 sm:text-[clamp(0.74rem,1.8vw,0.84rem)]"
                            >
                                <i className={`fa ${badge.icon} shrink-0 text-[0.85rem] text-emerald-500 sm:text-[0.95rem]`}></i>
                                <span>{badge.text}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}