'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { useDispatch, useSelector } from 'react-redux'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination, Autoplay } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'
import HealthPackageCard from './HealthPackageCard'
import { getHealthPackage } from '../Redux/ActionCreators/HealthPackageActionCreators'

const BACKEND = (process.env.NEXT_PUBLIC_BACKEND_SERVER || 'http://localhost:8000').replace(/\/+$/, '')

const DEFAULT_PACKAGES = [
  {
    _id: 'pkg-1',
    name: 'Basic Health Checkup',
    price: '₹999',
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500',
    features: ['Complete Blood Count (CBC)', 'Blood Sugar Fasting', 'Lipid Profile Screen', 'Free Doctor Tele-Consultation'],
  },
  {
    _id: 'pkg-2',
    name: 'Advanced Cardiac Screen',
    price: '₹1,999',
    image: 'https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=500',
    features: ['Lipid Profile Extensive', 'ECG (Lead-II) Test', 'Cardiac Risk Biomarkers', 'Cardiologist Consultation'],
  },
  {
    _id: 'pkg-3',
    name: 'Comprehensive Full Body',
    price: '₹2,999',
    image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=500',
    features: ['85+ Essential Body Tests', 'Liver & Kidney Function Tests', 'Thyroid Profile (T3, T4, TSH)', 'Digital Report in 12 Hours'],
  },
  {
    _id: 'pkg-4',
    name: 'Women\'s Wellness Package',
    price: '₹1,499',
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=500',
    features: ['Hemoglobin & Iron Panel', 'Vitamin D & B12 Levels', 'Thyroid Function Test', 'Pap Smear Screening'],
  },
  {
    _id: 'pkg-5',
    name: 'Diabetes Management',
    price: '₹1,199',
    image: 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=500',
    features: ['HbA1c (3-Month Average)', 'Fasting & PP Blood Sugar', 'Kidney Function Panel', 'Diabetologist Consultation'],
  },
]

export default function PriceSection() {
  const dispatch = useDispatch()
  const HealthPackageStateData = useSelector((s) => s.HealthPackageStateData) || []

  useEffect(() => {
    if (dispatch && getHealthPackage) dispatch(getHealthPackage())
  }, [dispatch])

  const packagesToDisplay =
    HealthPackageStateData && HealthPackageStateData.length > 0
      ? HealthPackageStateData.filter((x) => x.active !== false)
      : DEFAULT_PACKAGES

  return (
    <section className="relative overflow-hidden bg-slate-50 py-14 md:py-20">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-sky-100 opacity-50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-blue-100 opacity-40 blur-3xl" />

      <div className="mx-auto w-full max-w-7xl px-4 relative z-10">
        {/* Section Header */}
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#06A3DA]/25 bg-[#06A3DA]/10 px-3.5 py-1 font-['Outfit',sans-serif] text-xs font-bold uppercase tracking-wider text-[#06A3DA]">
            <i className="fa fa-shield-heart" /> Preventive Care Plans
          </span>
          <h2 className="font-['Outfit','DM_Serif_Display',sans-serif] text-3xl font-extrabold text-slate-900 md:text-4xl mt-2">
            Popular <span className="text-[#06A3DA]">Health Packages</span>
          </h2>
          <p className="mt-2 text-sm text-slate-600 md:text-base">
            Affordable diagnostic health screenings tailored for individuals, executives, and families.
          </p>
          <div className="mt-4">
            <Link
              href="/packages"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#06A3DA]/30 bg-white px-4 py-1.5 text-xs font-bold text-[#06A3DA] shadow-xs transition hover:bg-[#06A3DA] hover:text-white no-underline"
            >
              <span>View All Packages &amp; Filters</span>
              <i className="fa fa-arrow-right text-[10px]" />
            </Link>
          </div>
        </div>

        {/* Swiper Carousel */}
        <Swiper
          modules={[Pagination, Autoplay]}
          slidesPerView={1.1}
          spaceBetween={16}
          centeredSlides={false}
          autoplay={{ delay: 4500, disableOnInteraction: false, pauseOnMouseEnter: true }}
          pagination={{ clickable: true, dynamicBullets: true }}
          breakpoints={{
            480: { slidesPerView: 2, spaceBetween: 16 },
            1024: { slidesPerView: 3, spaceBetween: 24 },
          }}
          className="!pb-10"
        >
          {packagesToDisplay.map((pkg) => {
            const rawImg = pkg.image || pkg.pic
            const imgSrc = rawImg
              ? rawImg.startsWith('http')
                ? rawImg
                : `${BACKEND}/${rawImg}`
              : DEFAULT_PACKAGES[0].image

            const formattedPrice = pkg.price
              ? String(pkg.price).startsWith('₹') || String(pkg.price).startsWith('$')
                ? pkg.price
                : `₹${pkg.price}`
              : '₹999'

            const features =
              pkg.features && Array.isArray(pkg.features) && pkg.features.length > 0
                ? pkg.features
                : pkg.tests && Array.isArray(pkg.tests) && pkg.tests.length > 0
                  ? pkg.tests.map((t) => (typeof t === 'string' ? t : t.name || 'Clinical Test'))
                  : DEFAULT_PACKAGES[0].features

            return (
              <SwiperSlide key={pkg._id || pkg.name} className="h-auto">
                <HealthPackageCard
                  img={imgSrc}
                  title={pkg.name}
                  price={formattedPrice}
                  features={features.slice(0, 4)}
                  href={`/appointment?pkg=${encodeURIComponent(pkg.name)}`}
                  buttonLabel="Book Package"
                />
              </SwiperSlide>
            )
          })}
        </Swiper>
      </div>

      <style>{`
        .swiper-pagination-bullet {
          background: #06A3DA;
          opacity: 0.3;
          width: 8px;
          height: 8px;
        }
        .swiper-pagination-bullet-active {
          opacity: 1;
          width: 20px;
          border-radius: 4px;
        }
      `}</style>
    </section>
  )
}
