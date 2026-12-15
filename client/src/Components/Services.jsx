"use client"
import React, { useState } from 'react'
import Link from 'next/link'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination, Autoplay, Navigation } from 'swiper/modules'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/navigation'
import './Services.css'

const DEFAULT_SPECIALIZATIONS = [
    { _id: 'sp-1', name: 'Cardiology' },
    { _id: 'sp-2', name: 'Dermatology' },
    { _id: 'sp-3', name: 'Pediatrics' },
    { _id: 'sp-4', name: 'Orthopedics' },
    { _id: 'sp-5', name: 'Neurology' },
    { _id: 'sp-6', name: 'Gynecology' },
    { _id: 'sp-7', name: 'Ophthalmology' },
    { _id: 'sp-8', name: 'Dentistry' },
    { _id: 'sp-9', name: 'General Physician' },
    { _id: 'sp-10', name: 'Psychiatry' },
    { _id: 'sp-11', name: 'ENT Specialist' },
    { _id: 'sp-12', name: 'Urology' },
]

const DEFAULT_MEDICINE_CATS = [
    { _id: 'mc-1', name: 'Tablets' },
    { _id: 'mc-2', name: 'Capsules' },
    { _id: 'mc-3', name: 'Syrups' },
    { _id: 'mc-4', name: 'Ayurvedic' },
    { _id: 'mc-5', name: 'Medical Devices' },
    { _id: 'mc-6', name: 'Vitamins & Supplements' },
    { _id: 'mc-7', name: 'Personal Care' },
    { _id: 'mc-8', name: 'Baby Care' },
    { _id: 'mc-9', name: 'Diabetes Care' },
]

const DEFAULT_LABTEST_CATS = [
    { _id: 'lc-1', name: 'Blood Tests' },
    { _id: 'lc-2', name: 'Thyroid Panel' },
    { _id: 'lc-3', name: 'Full Body Checkup' },
    { _id: 'lc-4', name: 'Lipid Profile' },
    { _id: 'lc-5', name: 'Diabetes Screen' },
    { _id: 'lc-6', name: 'Renal / Kidney Panel' },
    { _id: 'lc-7', name: 'Liver Function' },
    { _id: 'lc-8', name: 'COVID & Viral' },
]

function getDefaultData(title) {
    if (title?.includes('Doctor') || title?.includes('Specialization')) return DEFAULT_SPECIALIZATIONS
    if (title?.includes('Medicine')) return DEFAULT_MEDICINE_CATS
    if (title?.includes('Labtest')) return DEFAULT_LABTEST_CATS
    return DEFAULT_SPECIALIZATIONS
}

export function getTo(title, item) {
    if (title === 'Medicine Category') return `/medicine-store?mc=${item._id}`
    if (title === 'Labtest Category') return `/labtest/shop?lc=${encodeURIComponent(item.name)}`
    if (title === 'Doctor Specialization') return `/doctors?sp=${encodeURIComponent(item.name)}`
    return `/medicine/shop?br=${encodeURIComponent(item.name)}`
}

export function getCategoryImg(title, item) {
    const raw = item?.pic || item?.image
    if (raw) {
        if (raw.startsWith('http')) return raw
        const BASE = process.env.NEXT_PUBLIC_BACKEND_SERVER || ''
        return `${BASE}/${raw}`
    }
    const name = (item?.name || '').toLowerCase()
    // Doctor Specialties
    if (name.includes('cardio') || name.includes('heart')) return 'https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=400'
    if (name.includes('derma') || name.includes('skin')) return 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400'
    if (name.includes('pediat') || name.includes('child')) return 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?w=400'
    if (name.includes('ortho') || name.includes('bone')) return 'https://images.unsplash.com/photo-1583912267670-6575ad4736e6?w=400'
    if (name.includes('neuro') || name.includes('brain')) return 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=400'
    if (name.includes('dent') || name.includes('teeth')) return 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400'
    if (name.includes('gynec') || name.includes('women')) return 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=400'
    if (name.includes('ophth') || name.includes('eye')) return 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400'
    if (name.includes('ent') || name.includes('ear')) return 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=400'
    if (name.includes('psych') || name.includes('mental')) return 'https://images.unsplash.com/photo-1527137342181-19aab11a8ee8?w=400'
    if (name.includes('physician') || name.includes('general')) return 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400'

    // Medicines
    if (name.includes('tablet')) return 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400'
    if (name.includes('capsule')) return 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=400'
    if (name.includes('syrup')) return 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400'
    if (name.includes('ayurv') || name.includes('herbal')) return 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400'
    if (name.includes('device') || name.includes('equip')) return 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=400'
    if (name.includes('vitamin') || name.includes('suppl')) return 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=400'
    if (name.includes('baby') || name.includes('infant')) return 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400'
    if (name.includes('personal') || name.includes('care')) return 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400'
    if (name.includes('diabet')) return 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=400'

    // Lab tests
    if (name.includes('blood')) return 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400'
    if (name.includes('thyroid')) return 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400'
    if (name.includes('urine') || name.includes('renal')) return 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400'
    if (name.includes('mri') || name.includes('scan') || name.includes('radio') || name.includes('x-ray')) return 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=400'
    if (name.includes('covid')) return 'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=400'
    if (name.includes('full body') || name.includes('checkup') || name.includes('package')) return 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=400'

    if (title?.includes('Medicine')) return 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400'
    if (title?.includes('Labtest')) return 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400'
    return 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=400'
}

function getSectionMeta(title) {
    if (title?.includes('Medicine')) {
        return {
            icon: 'fa-pills',
            eyebrow: 'Pharmacy Categories',
            accent: '#059669',
            accentGradient: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
            glow: 'rgba(5, 150, 105, 0.22)',
            bgGradient: 'linear-gradient(180deg, #f0fdf4 0%, #ffffff 70%, #f8fafc 100%)',
            fallbackImg: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400',
        }
    }
    if (title?.includes('Labtest')) {
        return {
            icon: 'fa-flask',
            eyebrow: 'Pathology & Diagnostic Categories',
            accent: '#0284c7',
            accentGradient: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)',
            glow: 'rgba(2, 132, 199, 0.22)',
            bgGradient: 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 70%, #f8fafc 100%)',
            fallbackImg: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400',
        }
    }
    if (title?.includes('Doctor')) {
        return {
            icon: 'fa-user-md',
            eyebrow: 'Specialized Doctor Departments',
            accent: '#7c3aed',
            accentGradient: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
            glow: 'rgba(124, 58, 237, 0.22)',
            bgGradient: 'linear-gradient(180deg, #faf5ff 0%, #ffffff 70%, #f8fafc 100%)',
            fallbackImg: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=400',
        }
    }
    return {
        icon: 'fa-heartbeat',
        eyebrow: 'Explore Health Categories',
        accent: '#06a3da',
        accentGradient: 'linear-gradient(135deg, #06a3da 0%, #38bdf8 100%)',
        glow: 'rgba(6, 163, 218, 0.22)',
        bgGradient: 'linear-gradient(180deg, #f0f8ff 0%, #ffffff 70%, #f8fafc 100%)',
        fallbackImg: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400',
    }
}

export default function Services({ data, title }) {
    const meta = getSectionMeta(title)
    const [swiperInstance, setSwiperInstance] = useState(null)

    const displayTitle = title
        ?.replace(' Category', '')
        ?.replace(' Specialization', '')

    const effectiveData = data && data.length > 0 ? data : getDefaultData(title)

    let displaySlides = [...effectiveData]
    while (displaySlides.length < 12) {
        displaySlides = [...displaySlides, ...effectiveData]
    }

    const safeTitleId = title?.replace(/[^a-zA-Z0-9]/g, '') || 'service'

    const themeVars = {
        '--accent': meta.accent,
        '--accent-border': `${meta.accent}33`,
        '--glow': meta.glow,
        '--gradient': meta.accentGradient,
        '--bg': meta.bgGradient,
    }

    return (
        <section className="cat-showcase-section" style={themeVars}>
            <div className="cat-container">
                {/* Header */}
                <div className="cat-showcase-header">
                    <span className="cat-showcase-eyebrow">
                        <i className={`fa ${meta.icon}`}></i> {meta.eyebrow}
                    </span>
                    <h2 className="cat-showcase-heading">
                        Browse by <span>{displayTitle}</span>
                    </h2>
                    <p className="cat-showcase-desc">
                        Select any category below to instantly view verified specialists, products, and tests.
                    </p>
                </div>

                {/* Swiper slider */}
                <div className="cat-clean-swiper-box relative">
                    <Swiper
                        key={`${safeTitleId}-clean-${displaySlides.length}`}
                        modules={[Pagination, Autoplay, Navigation]}
                        onSwiper={setSwiperInstance}
                        pagination={{ clickable: true }}
                        navigation={{ nextEl: `.next-${safeTitleId}`, prevEl: `.prev-${safeTitleId}` }}
                        autoplay={{ delay: 3800, disableOnInteraction: false, pauseOnMouseEnter: true }}
                        loop={true}
                        watchSlidesProgress={true}
                        breakpoints={{
                            320: { slidesPerView: 3, spaceBetween: 10 },
                            480: { slidesPerView: 3.5, spaceBetween: 12 },
                            640: { slidesPerView: 4.5, spaceBetween: 14 },
                            768: { slidesPerView: 5.5, spaceBetween: 16 },
                            1024: { slidesPerView: 6.5, spaceBetween: 18 },
                            1280: { slidesPerView: 7, spaceBetween: 20 },
                        }}
                    >
                        {displaySlides.map((item, idx) => {
                            const imgSrc = getCategoryImg(title, item)

                            return (
                                <SwiperSlide key={`${item._id || item.id || 'cat'}-${idx}`}>
                                    <Link href={getTo(title, item)} className="cat-clean-card">
                                        <div className="cat-clean-img-wrap">
                                            <div className="cat-clean-img-inner">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={imgSrc}
                                                    alt={item.name}
                                                    onError={(e) => {
                                                        e.currentTarget.onerror = null
                                                        e.currentTarget.src = meta.fallbackImg
                                                    }}
                                                />
                                            </div>
                                        </div>
                                        <span className="cat-clean-title" title={item.name}>
                                            {item.name}
                                        </span>
                                    </Link>
                                </SwiperSlide>
                            )
                        })}
                    </Swiper>

                    <button
                        type="button"
                        onClick={() => swiperInstance?.slidePrev()}
                        className={`cat-clean-nav nav-prev prev-${safeTitleId}`}
                        aria-label="Previous"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => swiperInstance?.slideNext()}
                        className={`cat-clean-nav nav-next next-${safeTitleId}`}
                        aria-label="Next"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </section>
    )
}
