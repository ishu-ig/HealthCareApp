'use client'

import React, { useEffect, useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination, Autoplay } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'

const DEFAULT_TESTIMONIALS = [
  {
    _id: 't-1',
    name: 'Ananya Sharma',
    role: 'Verified Patient',
    pic: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
    message:
      'The video consultation was effortless. Within 10 minutes I was speaking with a top cardiologist who reviewed my ECG and prescribed medicine that arrived the same evening.',
    rating: 5,
  },
  {
    _id: 't-2',
    name: 'Rahul Mehta',
    role: 'Cardiac Patient',
    pic: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
    message:
      'Emergency ambulance SOS feature works flawlessly. The driver called immediately and reached our location with full paramedic support in under 12 minutes.',
    rating: 5,
  },
  {
    _id: 't-3',
    name: 'Priya Verma',
    role: 'Home Care Client',
    pic: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200',
    message:
      'We booked a home nurse for post-op elderly care for my grandmother. The nursing staff was polite, professional, and took care of all IV injections and dressings.',
    rating: 5,
  },
  {
    _id: 't-4',
    name: 'Suresh Nair',
    role: 'Lab Test Customer',
    pic: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
    message:
      'Booked a home blood collection at 7 AM — the phlebotomist arrived on time, was professional, and my reports were available online within 6 hours. Excellent service!',
    rating: 5,
  },
  {
    _id: 't-5',
    name: 'Meena Joshi',
    role: 'Blood Bank Donor',
    pic: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
    message:
      'Found a rare blood type for my father within hours using the blood bank portal. The team coordinated with the nearest donor and arranged everything seamlessly.',
    rating: 5,
  },
]

const BACKEND = (process.env.NEXT_PUBLIC_BACKEND_SERVER || 'http://localhost:8000').replace(/\/+$/, '')

function StarRating({ count = 5 }) {
  return (
    <div className="flex items-center gap-0.5 text-amber-400 text-sm">
      {[...Array(count)].map((_, i) => (
        <i key={i} className="fa fa-star" />
      ))}
    </div>
  )
}

function TestimonialCard({ rev }) {
  const rawPic = rev.pic || rev.image
  const picSrc = rawPic
    ? rawPic.startsWith('http')
      ? rawPic
      : `${BACKEND}/${rawPic}`
    : DEFAULT_TESTIMONIALS[0].pic

  return (
    <div className="group relative flex flex-col justify-between h-full rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-[0_8px_30px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#06A3DA]/40 hover:shadow-[0_16px_36px_rgba(6,163,218,0.12)]">
      {/* Stars */}
      <div className="mb-3">
        <StarRating count={rev.rating || 5} />
      </div>

      {/* Message */}
      <p className="mb-5 flex-1 text-xs sm:text-sm leading-relaxed text-slate-600 italic line-clamp-4">
        &ldquo;{rev.message}&rdquo;
      </p>

      {/* Author */}
      <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={picSrc}
          alt={rev.name}
          className="h-10 w-10 sm:h-12 sm:w-12 rounded-full object-cover border-2 border-[#06A3DA] shrink-0"
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src = DEFAULT_TESTIMONIALS[0].pic
          }}
        />
        <div className="min-w-0">
          <h4 className="font-['Outfit',sans-serif] text-sm font-bold text-slate-900 m-0 truncate">
            {rev.name}
          </h4>
          <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
            <i className="fa fa-circle-check text-[10px]" />
            {rev.role || 'Verified Patient'}
          </span>
        </div>
      </div>
    </div>
  )
}

export default function Testimonials() {
  const [reviews, setReviews] = useState(DEFAULT_TESTIMONIALS)

  useEffect(() => {
    fetch(`${BACKEND}/api/testimonial`)
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
          ? data.data
          : []
        const filtered = list.filter((x) => x.active !== false)
        if (filtered.length > 0) setReviews(filtered)
      })
      .catch(() => {})
  }, [])

  return (
    <section className="relative overflow-hidden bg-white py-14 md:py-20 border-t border-slate-100">
      {/* Soft background blobs */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-sky-50 opacity-60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-blue-50 opacity-50 blur-3xl" />

      <div className="mx-auto w-full max-w-7xl px-4 relative z-10">
        {/* Section Header */}
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 font-['Outfit',sans-serif] text-xs font-bold uppercase tracking-wider text-[#06A3DA]">
            <i className="fa fa-quote-left" /> Real Patient Feedback
          </span>
          <h2 className="font-['Outfit','DM_Serif_Display',sans-serif] text-3xl font-extrabold text-slate-900 md:text-4xl mt-2">
            Trusted by Thousands of <span className="text-[#06A3DA]">Patients</span>
          </h2>
          <p className="mt-2 text-sm text-slate-600 md:text-base">
            Read authentic reviews from individuals and families who rely on our NABH-accredited healthcare network.
          </p>
        </div>

        {/* Swiper Carousel */}
        <Swiper
          modules={[Pagination, Autoplay]}
          slidesPerView={1.1}
          spaceBetween={16}
          centeredSlides={false}
          autoplay={{ delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: true }}
          pagination={{ clickable: true, dynamicBullets: true }}
          breakpoints={{
            480: { slidesPerView: 2, spaceBetween: 16, centeredSlides: false },
            1024: { slidesPerView: 3, spaceBetween: 24, centeredSlides: false },
          }}
          className="!pb-10"
        >
          {reviews.map((rev) => (
            <SwiperSlide key={rev._id || rev.name} className="h-auto">
              <TestimonialCard rev={rev} />
            </SwiperSlide>
          ))}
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
