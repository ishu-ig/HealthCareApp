import React from 'react'
import Link from 'next/link'

export default function Offers() {
  return (
    <div
      style={{
        background:
          'linear-gradient(135deg, rgba(9,30,62,0.90) 0%, rgba(6,163,218,0.82) 100%), url(/img/carousel-1.jpg) center/cover no-repeat',
      }}
      className="relative overflow-hidden py-16 sm:py-20 md:py-24"
    >
      {/* Decorative rings */}
      {[220, 320].map((s, i) => (
        <div
          key={i}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.07]"
          style={{ width: s, height: s }}
        />
      ))}

      {/* Content — fully centered */}
      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center px-4 text-center">

        {/* Badge */}
        <span className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-orange-400/40 bg-orange-400/20 px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-widest text-orange-300">
          <i className="fa fa-clock" />
          Limited Time Offer
        </span>

        {/* Heading */}
        <h2
          className="mb-4 font-['Jost',sans-serif] font-extrabold leading-tight text-white"
          style={{ fontSize: 'clamp(1.7rem, 4vw, 2.8rem)' }}
        >
          Save <span className="text-orange-400">30%</span> On Your First{' '}
          <span className="text-white">Dental Checkup</span>
        </h2>

        {/* Sub-text */}
        <p className="mb-8 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
          Book your first dental appointment through our platform and enjoy an exclusive 30% discount on consultation, cleaning, and X-ray — no coupon needed.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/appointment"
            className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/40 transition-all duration-200 hover:bg-orange-600 hover:-translate-y-0.5 no-underline"
          >
            <i className="fa fa-calendar-check" />
            Book Appointment
          </Link>
          <Link
            href="/about"
            className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-7 py-3 text-sm font-bold text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/20 hover:-translate-y-0.5 no-underline"
          >
            <i className="fa fa-info-circle" />
            Read More
          </Link>
        </div>

      </div>
    </div>
  )
}
