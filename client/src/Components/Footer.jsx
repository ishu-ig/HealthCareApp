'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  HeartPulse,
  Mail,
  Phone,
  MapPin,
  Clock,
  ChevronRight,
  Send,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Stethoscope,
  Calendar,
  Video,
  ShoppingBag,
  FlaskConical,
  Droplet,
  Activity,
  ArrowUp,
  Smartphone,
  Loader2,
} from 'lucide-react';

// Custom clean SVG Social Icons
function FacebookIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

function TwitterIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function LinkedInIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
    </svg>
  );
}

function YouTubeIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

const QUICK_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Our Doctors', href: '/doctors' },
  { label: 'Nursing Staff', href: '/nurses' },
  { label: 'Pharmacy & Medicines', href: '/medicine' },
  { label: 'Diagnostic Lab Tests', href: '/lab' },
  { label: '24/7 Contact Helpline', href: '/contactus' },
];

const HEALTHCARE_SERVICES = [
  { label: 'Find a Specialist', href: '/doctors', icon: Stethoscope },
  { label: 'Book Appointment', href: '/doctors', icon: Calendar },
  { label: 'Online Tele-Consult', href: '/video-consultation', icon: Video },
  { label: 'Online Pharmacy Store', href: '/medicine', icon: ShoppingBag },
  { label: 'Diagnostic Lab Tests', href: '/lab', icon: FlaskConical },
  { label: 'Emergency Blood Bank', href: '/blood-bank', icon: Droplet },
  { label: 'Bio-Telemetry & Vitals', href: '/my-health', icon: Activity },
];

const SOCIAL_LINKS = [
  { icon: FacebookIcon, href: 'https://facebook.com', label: 'Facebook', color: '#1877F2' },
  { icon: TwitterIcon, href: 'https://twitter.com', label: 'Twitter / X', color: '#1DA1F2' },
  { icon: InstagramIcon, href: 'https://instagram.com', label: 'Instagram', color: '#E1306C' },
  { icon: LinkedInIcon, href: 'https://linkedin.com', label: 'LinkedIn', color: '#0077B5' },
  { icon: YouTubeIcon, href: 'https://youtube.com', label: 'YouTube', color: '#FF0000' },
];

const STATS = [
  { value: '15,000+', label: 'Patients Cared' },
  { value: '120+', label: 'Verified Doctors' },
  { value: '99.4%', label: 'Satisfaction' },
];

export default function Footer() {
  const [year, setYear] = useState(2026);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const handle = requestAnimationFrame(() => {
      setYear(new Date().getFullYear());
    });
    return () => cancelAnimationFrame(handle);
  }, []);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
      setErrorMessage('Unable to subscribe at this moment. Please try again.');
    }
  };

  const handleBookAppointmentClick = (e) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('open-appointment-modal', { detail: { type: 'Doctor' } })
      );
    }
  };

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="hf-root text-slate-300 font-dm border-t border-slate-800/80">
      {/* Decorative ambient glowing backdrops */}
      <div className="hf-glow-top-left" aria-hidden="true" />
      <div className="hf-glow-bottom-right" aria-hidden="true" />

      <div className="relative z-10 max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        {/* ── Top Newsletter Section ── */}
        <section
          aria-labelledby="footer-newsletter-heading"
          className="hf-newsletter-card mb-12 p-6 sm:p-8 lg:p-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-6">
              <div className="flex items-start sm:items-center gap-3.5 mb-2">
                <div className="h-11 w-11 shrink-0 rounded-xl bg-gradient-to-tr from-[#06A3DA] to-[#0484B8] text-white flex items-center justify-center shadow-lg shadow-[#06A3DA]/30">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    id="footer-newsletter-heading"
                    className="font-outfit text-xl sm:text-2xl font-extrabold text-white tracking-tight"
                  >
                    Stay Updated with Healthcare Insights
                  </h3>
                  <p className="text-slate-300 text-xs sm:text-sm mt-0.5">
                    Preventive health tips, seasonal alerts, and exclusive consultation offers.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              {status === 'success' ? (
                <div
                  role="status"
                  className="flex items-center gap-3 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl text-sm font-medium animate-in fade-in"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
                  <span>Thank you for subscribing! We&apos;ve added you to our health newsletter.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} noValidate className="space-y-2">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <input
                        type="email"
                        id="footer-email-input"
                        name="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (status === 'error') setStatus('idle');
                        }}
                        placeholder="Enter your email address"
                        aria-label="Email address for newsletter"
                        disabled={status === 'loading'}
                        className={`w-full h-12 rounded-xl bg-white/[0.07] border ${
                          status === 'error'
                            ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20'
                            : 'border-white/15 focus:border-[#06A3DA] focus:ring-[#06A3DA]/25'
                        } px-4 text-sm text-white placeholder-slate-400 outline-none transition-all duration-200 focus:bg-white/10 focus:ring-4`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={status === 'loading'}
                      className="h-12 px-6 rounded-xl bg-gradient-to-r from-[#06A3DA] to-[#0484B8] text-white font-outfit text-sm font-bold tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-[#06A3DA]/30 hover:shadow-[#06A3DA]/50 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shrink-0"
                    >
                      {status === 'loading' ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Subscribing…</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Subscribe</span>
                        </>
                      )}
                    </button>
                  </div>

                  {status === 'error' && (
                    <p className="flex items-center gap-1.5 text-xs text-red-400 font-medium pl-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errorMessage}</span>
                    </p>
                  )}

                  <p className="text-[11px] text-slate-400 pl-1">
                    We respect your privacy. No spam ever — unsubscribe at any moment.
                  </p>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* ── Main Footer Columns Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12">
          {/* Column 1: Brand & Profile (4 cols on lg) */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              href="/"
              className="inline-flex items-center gap-3 no-underline group"
              aria-label="HealthCare Home"
            >
              <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-[#06A3DA] to-[#0484B8] flex items-center justify-center text-white shadow-lg shadow-[#06A3DA]/25 group-hover:scale-105 group-hover:-rotate-3 transition-transform duration-200">
                <HeartPulse className="w-6 h-6" />
              </div>
              <span className="font-outfit font-extrabold text-2xl text-white tracking-tight">
                Health<span className="text-[#F57E57]">Care</span>
              </span>
            </Link>

            <p className="text-sm text-slate-300/80 leading-relaxed">
              NABH-accredited integrated healthcare platform connecting patients with top-tier
              doctors, licensed nurses, verified diagnostics, certified medicines, and emergency
              ambulance response.
            </p>

            {/* Achievement / Trust Statistics Strip */}
            <div className="hf-stat-pill grid grid-cols-3 divide-x divide-white/[0.08] py-2.5 px-1">
              {STATS.map(({ value, label }) => (
                <div key={label} className="text-center px-2">
                  <div className="font-outfit font-extrabold text-[#06A3DA] text-base sm:text-lg">
                    {value}
                  </div>
                  <div className="text-[11px] text-slate-400 font-medium">{label}</div>
                </div>
              ))}
            </div>

            {/* Accreditation Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-xs text-slate-300 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>NABH Certified & ISO 9001 Compliant Network</span>
            </div>

            {/* Social Media Icons */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                Connect With Us
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                {SOCIAL_LINKS.map(({ icon: Icon, href, label, color }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit our ${label} page`}
                    className="hf-social-btn"
                    style={{ '--social-color': color }}
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links (2.5 cols on lg) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="hf-section-heading font-outfit">Quick Links</h4>
            <ul className="space-y-2.5 list-none p-0 m-0">
              {QUICK_LINKS.map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} className="hf-link group">
                    <ChevronRight className="w-3.5 h-3.5 text-[#06A3DA] group-hover:translate-x-0.5 transition-transform" />
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Healthcare Services (3 cols on lg) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="hf-section-heading font-outfit">Our Services</h4>
            <ul className="space-y-2.5 list-none p-0 m-0">
              {HEALTHCARE_SERVICES.map(({ label, href, isModal, icon: Icon }) => (
                <li key={label}>
                  {isModal ? (
                    <button
                      type="button"
                      onClick={handleBookAppointmentClick}
                      className="hf-link group w-full text-left bg-transparent border-0 p-0 cursor-pointer"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#06A3DA] group-hover:scale-110 transition-transform" />
                      <span className="flex-1">{label}</span>
                    </button>
                  ) : (
                    <Link href={href} className="hf-link group">
                      <Icon className="w-3.5 h-3.5 text-[#06A3DA] group-hover:scale-110 transition-transform" />
                      <span>{label}</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Information & Mobile App (3.5 cols on lg) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="hf-section-heading font-outfit">Contact &amp; Help</h4>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-[#06A3DA]/10 border border-[#06A3DA]/25 flex items-center justify-center shrink-0 text-[#06A3DA] mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <span className="text-slate-300/80 leading-snug">
                  123 HealthCare Plaza, Medical District, New York, NY 10001
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-[#06A3DA]/10 border border-[#06A3DA]/25 flex items-center justify-center shrink-0 text-[#06A3DA]">
                  <Phone className="w-4 h-4" />
                </div>
                <a
                  href="tel:+919875643210"
                  className="text-slate-200 hover:text-[#06A3DA] font-semibold transition-colors no-underline"
                >
                  +91-9875643210 <span className="text-xs text-emerald-400 font-normal">(24/7)</span>
                </a>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-[#06A3DA]/10 border border-[#06A3DA]/25 flex items-center justify-center shrink-0 text-[#06A3DA]">
                  <Mail className="w-4 h-4" />
                </div>
                <a
                  href="mailto:info@healthcareplus.com"
                  className="text-slate-200 hover:text-[#06A3DA] transition-colors no-underline"
                >
                  info@healthcareplus.com
                </a>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-[#06A3DA]/10 border border-[#06A3DA]/25 flex items-center justify-center shrink-0 text-[#06A3DA]">
                  <Clock className="w-4 h-4" />
                </div>
                <span className="text-slate-300/80 text-xs">
                  Emergency: 24/7 Support | OPD: 08:00 AM – 09:00 PM
                </span>
              </div>
            </div>

            {/* Mobile App Download Badges */}
            <div className="pt-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Download Patient App
              </div>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href="#"
                  aria-label="Download HealthCare on the iOS App Store"
                  className="hf-app-badge flex-1 min-w-[130px]"
                >
                  <Smartphone className="w-5 h-5 text-[#06A3DA] shrink-0" />
                  <div className="text-left">
                    <div className="text-[10px] text-slate-400 leading-none">Download on</div>
                    <div className="text-xs font-bold text-white font-outfit mt-0.5 leading-none">
                      App Store
                    </div>
                  </div>
                </a>
                <a
                  href="#"
                  aria-label="Download HealthCare on Google Play"
                  className="hf-app-badge flex-1 min-w-[130px]"
                >
                  <Smartphone className="w-5 h-5 text-[#059669] shrink-0" />
                  <div className="text-left">
                    <div className="text-[10px] text-slate-400 leading-none">Get it on</div>
                    <div className="text-xs font-bold text-white font-outfit mt-0.5 leading-none">
                      Google Play
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom Copyright & Legal Links Bar ── */}
        <div className="pt-8 border-t border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p className="m-0 text-center md:text-left">
            &copy; {year}{' '}
            <Link href="/" className="text-[#06A3DA] font-semibold hover:underline no-underline">
              Health<span className="text-[#F57E57]">Care</span>
            </Link>
            . All Rights Reserved. NABH Certified Healthcare System.
          </p>

          <div className="flex items-center flex-wrap justify-center gap-x-6 gap-y-2">
            <Link href="/privacy" className="hover:text-[#06A3DA] transition-colors no-underline">
              Privacy Policy
            </Link>
            <span className="text-white/20">•</span>
            <Link href="/terms" className="hover:text-[#06A3DA] transition-colors no-underline">
              Terms &amp; Conditions
            </Link>
            <span className="text-white/20">•</span>
            <Link href="/patient-rights" className="hover:text-[#06A3DA] transition-colors no-underline">
              Patient Rights
            </Link>
            <span className="text-white/20">•</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#06A3DA] font-semibold bg-white/[0.05] hover:bg-white/10 px-2.5 py-1 rounded-md transition-colors border border-white/10 cursor-pointer"
              aria-label="Back to top of page"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
