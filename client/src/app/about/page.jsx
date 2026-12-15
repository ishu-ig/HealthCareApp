'use client';

import React from 'react';
import {
  ShieldCheck,
  Award,
  Users,
  Building,
  HeartPulse,
  Activity,
  CheckCircle2,
  Stethoscope,
  Globe,
  Clock,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';

const STATS = [
  { value: '500+', label: 'Verified Specialists' },
  { value: '25+', label: 'Clinical Specializations' },
  { value: '15,000+', label: 'In-Patient Surgeries' },
  { value: '99.4%', label: 'Positive Patient Feedback' },
];

const VALUES = [
  {
    title: 'Evidence-Based Medicine',
    desc: 'Every treatment protocol is grounded in verified clinical research, peer-reviewed standards, and multidisciplinary tumor boards.',
    icon: Stethoscope,
  },
  {
    title: 'Patient-Centric Care',
    desc: 'Compassionate, round-the-clock bedside nursing and transparent consultation that treats every patient like family.',
    icon: HeartPulse,
  },
  {
    title: 'Zero Diagnostic Error Policy',
    desc: 'Double-verified automated digital pathology and NABL-accredited diagnostic workflows ensuring 100% precision.',
    icon: ShieldCheck,
  },
  {
    title: 'Rapid Emergency Response',
    desc: 'Under 15-minute emergency ambulance dispatch with onboard cardiac telemetry and emergency medicine physicians.',
    icon: Clock,
  },
];

const LEADERSHIP = [
  {
    name: 'Dr. Vikram Malhotra, MBBS, MD, DM',
    role: 'Chief Medical Director & Head of Cardiology',
    experience: '24+ Years Clinical Leadership',
  },
  {
    name: 'Dr. Meenakshi Sundaram, MS, MCh',
    role: 'Director of Surgical Oncology & Robotic Surgery',
    experience: '20+ Years Excellence',
  },
  {
    name: 'Dr. Rajeshwari Sharma, MD, PhD',
    role: 'Head of Diagnostic Pathology & Genomics',
    experience: '18+ Years Research',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 text-sky-800 text-xs font-semibold uppercase tracking-wider">
            <Award className="w-3.5 h-3.5 text-sky-600" />
            NABH & JCI Accredited Healthcare Network
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
            Advancing Healthcare with Clinical Excellence & Empathy
          </h1>
          <p className="text-base sm:text-lg text-slate-600">
            For over two decades, Healthcare Plus has stood as a bastion of clinical integrity, cutting-edge
            medical technology, and accessible patient care across India.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((stat, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 text-center border border-slate-200/80 shadow-sm"
            >
              <div className="text-3xl sm:text-4xl font-black text-[#06A3DA]">{stat.value}</div>
              <div className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Clinical Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#06A3DA] flex items-center justify-center">
              <HeartPulse className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Our Clinical Mission</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              To deliver seamless, compassionate, and affordable high-end healthcare through unified digital
              telemedicine, robotic surgeries, doorstep pharmacy, and world-class inpatient medical facilities.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Globe className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Our Vision for 2030</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              To be the most trusted patient-first health ecosystem in South Asia, leveraging IoT vitals telemetry
              and AI-assisted diagnostics to eliminate delays in critical acute medical interventions.
            </p>
          </div>
        </div>

        {/* Core Pillars */}
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Our Foundational Pillars</h2>
            <p className="text-sm text-slate-500 mt-1">
              Engineered around safety, transparent medical ethics, and quality outcomes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((val, i) => {
              const Icon = val.icon;
              return (
                <div
                  key={i}
                  className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-sky-600" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{val.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{val.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Clinical Leadership Team */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Clinical Advisory Board</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Distinguished department heads guiding clinical excellence across our network.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {LEADERSHIP.map((leader, i) => (
              <div key={i} className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="w-12 h-12 rounded-full bg-sky-600 text-white font-bold text-lg flex items-center justify-center">
                  {leader.name.split(' ')[1]?.[0] || 'D'}
                </div>
                <h3 className="text-sm font-bold text-slate-900 pt-1">{leader.name}</h3>
                <p className="text-xs font-semibold text-sky-700">{leader.role}</p>
                <p className="text-[11px] text-slate-500">{leader.experience}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Policy & Compliance Information (Anchors for Privacy & Terms) */}
        <div id="privacy" className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            Patient Data Privacy & Regulatory Compliance (HIPAA / DISHA)
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            All medical consultations, electronic health records (EHR), IoT bio-telemetry logs, and lab results
            are protected by end-to-end 256-bit AES encryption. Patient data is never shared with third parties
            without express clinical authorization.
          </p>
          <div id="terms" className="pt-2 text-xs text-slate-500">
            <strong>Standard Terms of Care:</strong> In emergency situations involving severe trauma or cardiac
            arrest, immediate life-saving care takes precedence under the National Good Samaritan Law.
          </div>
        </div>
      </div>
    </div>
  );
}

