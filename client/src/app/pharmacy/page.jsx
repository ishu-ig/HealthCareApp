'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useDispatch, useSelector } from 'react-redux'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination, Autoplay } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'

import Services from '@/Components/Services'
import Offers from '@/Components/Offers'
import PriceSection from '@/Components/PriceSection'
import Testimonials from '@/Components/Testimonials'
import CardSlider from '@/Components/CardSlider'
import MedicineCard from '@/Components/MedicineCard'
import LabtestCard from '@/Components/LabtestCard'
import Features from '@/Components/Features'

import { getMedicineCategory } from '@/Redux/ActionCreators/MedicineCategoryActionCreators'
import { getLabtestCategory } from '@/Redux/ActionCreators/LabtestCategoryActionCreators'
import { getMedicine } from '@/Redux/ActionCreators/MedicineActionCreators'
import { getLabtest } from '@/Redux/ActionCreators/LabtestActionCreators'

/* ───────────── Fallback data (used when backend is offline) ───────────── */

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

const DEFAULT_MEDICINES = [
    {
        _id: 'med-1',
        name: 'Dolo 650mg Paracetamol Tablets',
        medicineCategory: { name: 'Tablets' },
        manufacturer: { name: 'Micro Labs Ltd' },
        basePrice: 35,
        finalPrice: 29,
        discount: 17,
        pic: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60',
        active: true,
    },
    {
        _id: 'med-2',
        name: 'Augmentin 625 Duo Tablet',
        medicineCategory: { name: 'Antibiotics' },
        manufacturer: { name: 'GSK Pharma' },
        basePrice: 220,
        finalPrice: 185,
        discount: 16,
        pic: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=500&auto=format&fit=crop&q=60',
        active: true,
    },
    {
        _id: 'med-3',
        name: 'Limcee 500mg Vitamin C Chewable',
        medicineCategory: { name: 'Supplements' },
        manufacturer: { name: 'Abbott Healthcare' },
        basePrice: 110,
        finalPrice: 88,
        discount: 20,
        pic: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=500&auto=format&fit=crop&q=60',
        active: true,
    },
    {
        _id: 'med-4',
        name: 'Pan 40 Gastro-Resistant Tablets',
        medicineCategory: { name: 'Antacids' },
        manufacturer: { name: 'Alkem Laboratories' },
        basePrice: 160,
        finalPrice: 132,
        discount: 18,
        pic: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=500&auto=format&fit=crop&q=60',
        active: true,
    },
    {
        _id: 'med-5',
        name: 'Accu-Chek Active Test Strips (50s)',
        medicineCategory: { name: 'Medical Devices' },
        manufacturer: { name: 'Roche Diagnostics' },
        basePrice: 1049,
        finalPrice: 879,
        discount: 16,
        pic: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=500&auto=format&fit=crop&q=60',
        active: true,
    },
    {
        _id: 'med-6',
        name: 'Becadexamin Multivitamin Capsules',
        medicineCategory: { name: 'Vitamins' },
        manufacturer: { name: 'GlaxoSmithKline' },
        basePrice: 65,
        finalPrice: 52,
        discount: 20,
        pic: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60',
        active: true,
    },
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

const DEFAULT_LABTESTS = [
    {
        _id: 'lab-1',
        name: 'Comprehensive Full Body Checkup (75+ Parameters)',
        labtestCategory: { name: 'Full Body Checkup' },
        lab: { name: 'Metropolis Diagnostics' },
        basePrice: 2499,
        finalPrice: 1199,
        discount: 52,
        sampleType: 'Blood & Urine',
        reportTime: 'Same Day (12 Hrs)',
        pic: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=500&auto=format&fit=crop&q=60',
        active: true,
    },
    {
        _id: 'lab-2',
        name: 'Complete Blood Count (CBC) with ESR',
        labtestCategory: { name: 'Blood Tests' },
        lab: { name: 'Thyrocare Labs' },
        basePrice: 450,
        finalPrice: 299,
        discount: 33,
        sampleType: 'Blood',
        reportTime: '6 Hours',
        pic: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=500&auto=format&fit=crop&q=60',
        active: true,
    },
    {
        _id: 'lab-3',
        name: 'Thyroid Profile Total (T3, T4, TSH)',
        labtestCategory: { name: 'Thyroid Panel' },
        lab: { name: 'Dr. Lal PathLabs' },
        basePrice: 650,
        finalPrice: 399,
        discount: 38,
        sampleType: 'Blood',
        reportTime: '12 Hours',
        pic: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=500&auto=format&fit=crop&q=60',
        active: true,
    },
    {
        _id: 'lab-4',
        name: 'Lipid Profile Comprehensive Screen',
        labtestCategory: { name: 'Cardiac Diagnostics' },
        lab: { name: 'Apollo Diagnostics' },
        basePrice: 850,
        finalPrice: 499,
        discount: 41,
        sampleType: 'Fasting Blood',
        reportTime: '12 Hours',
        pic: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=500&auto=format&fit=crop&q=60',
        active: true,
    },
    {
        _id: 'lab-5',
        name: 'HbA1c Glycated Hemoglobin & Fasting Sugar',
        labtestCategory: { name: 'Diabetes Screen' },
        lab: { name: 'Max Healthcare Labs' },
        basePrice: 600,
        finalPrice: 399,
        discount: 34,
        sampleType: 'Blood',
        reportTime: '8 Hours',
        pic: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=500&auto=format&fit=crop&q=60',
        active: true,
    },
]

/* ───────────── Static content ───────────── */

// const TABS = [
//     { key: 'all', label: 'Medicines + Lab Tests', icon: 'fa-layer-group' },
//     { key: 'medicine', label: 'Medicines', icon: 'fa-pills' },
//     { key: 'lab', label: 'Lab Tests', icon: 'fa-flask' },
// ]

const actionCards = [
    { title: 'Order Medicines', desc: 'Doorstep pharmacy with up to 25% off', icon: 'fa-pills', link: '/medicine', gradient: 'linear-gradient(135deg, #059669, #10b981)', glow: 'rgba(5, 150, 105, 0.25)', accent: '#059669' },
    { title: 'Book Lab Tests', desc: 'Pathology & diagnostic scans', icon: 'fa-flask', link: '/lab', gradient: 'linear-gradient(135deg, #0284c7, #38bdf8)', glow: 'rgba(2, 132, 199, 0.25)', accent: '#0284c7' },
    { title: 'Upload Prescription', desc: 'We pick the medicines & tests for you', icon: 'fa-file-medical', link: '/medicine?upload=1', gradient: 'linear-gradient(135deg, #7c3aed, #6366f1)', glow: 'rgba(124, 58, 237, 0.25)', accent: '#7c3aed' },
    // { title: 'Full Body Checkup', desc: '75+ parameters from ₹1,199', icon: 'fa-heartbeat', link: '/lab?cat=Full%20Body%20Checkup', gradient: 'linear-gradient(135deg, #dc2626, #ef4444)', glow: 'rgba(220, 38, 38, 0.25)', accent: '#dc2626' },
    // { title: 'Diabetes Care', desc: 'Test strips, medicines & HbA1c', icon: 'fa-tint', link: '/medicine?cat=Diabetes%20Care', gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)', glow: 'rgba(245, 158, 11, 0.25)', accent: '#f59e0b' },
    // { title: 'Home Sample Pickup', desc: 'Free phlebotomist visit at your door', icon: 'fa-house-medical', link: '/lab', gradient: 'linear-gradient(135deg, #0669a1, #0a84c8)', glow: 'rgba(6, 105, 161, 0.25)', accent: '#0669a1' },
    // { title: 'Vitamins & Supplements', desc: 'Daily wellness essentials', icon: 'fa-capsules', link: '/medicine?cat=Vitamins%20%26%20Supplements', gradient: 'linear-gradient(135deg, #db2777, #f472b6)', glow: 'rgba(219, 39, 119, 0.25)', accent: '#db2777' },
    // { title: 'Reports Online', desc: 'Download digital reports in hours', icon: 'fa-file-waveform', link: '/lab/reports', gradient: 'linear-gradient(135deg, #0f766e, #14b8a6)', glow: 'rgba(15, 118, 110, 0.25)', accent: '#0f766e' },
]

// Medicine + lab test bundles that make sense together
const BUNDLES = [
    {
        title: 'Diabetes Monitor Pack',
        medicine: 'Accu-Chek Test Strips + Metformin',
        lab: 'HbA1c & Fasting Sugar',
        save: 22,
        icon: 'fa-tint',
        color: '#f59e0b',
        link: '/medicine?cat=Diabetes%20Care',
    },
    {
        title: 'Heart Health Pack',
        medicine: 'Omega-3 & Cardiac Supplements',
        lab: 'Lipid Profile Comprehensive',
        save: 18,
        icon: 'fa-heartbeat',
        color: '#ef4444',
        link: '/lab?cat=Lipid%20Profile',
    },
    {
        title: 'Immunity Boost Pack',
        medicine: 'Vitamin C, D3 & Multivitamins',
        lab: 'CBC + Vitamin Panel',
        save: 25,
        icon: 'fa-shield-virus',
        color: '#059669',
        link: '/medicine?cat=Vitamins%20%26%20Supplements',
    },
    {
        title: 'Thyroid Care Pack',
        medicine: 'Thyroid Support & Selenium',
        lab: 'TSH, Free T3 & T4 Profile',
        save: 20,
        icon: 'fa-notes-medical',
        color: '#0284c7',
        link: '/lab?cat=Thyroid%20Panel',
    },
    {
        title: 'Bone & Joint Pack',
        medicine: 'Calcium + Vitamin D3 Tablets',
        lab: 'Calcium, Phosphorus & Vit-D',
        save: 15,
        icon: 'fa-bone',
        color: '#7c3aed',
        link: '/medicine?cat=Vitamins%20%26%20Supplements',
    },
]

const containerCls = 'mx-auto w-full max-w-7xl px-4'

const matches = (text, q) => (text || '').toLowerCase().includes(q.toLowerCase())

/* ───────────── Page ───────────── */

export default function PharmacyAndDiagnosticsPage() {
    const router = useRouter()
    const dispatch = useDispatch()

    const MedicineCategoryStateData = useSelector(s => s.MedicineCategoryStateData) || []
    const LabtestCategoryStateData = useSelector(s => s.LabtestCategoryStateData) || []
    const MedicineStateData = useSelector(s => s.MedicineStateData) || []
    const LabtestStateData = useSelector(s => s.LabtestStateData) || []

    const pick = (live, fallback) => {
        const active = live.filter(x => x.active !== false)
        return active.length > 0 ? active : fallback
    }

    const medicineCats = pick(MedicineCategoryStateData, DEFAULT_MEDICINE_CATS)
    const medicines = pick(MedicineStateData, DEFAULT_MEDICINES)
    const labtestCats = pick(LabtestCategoryStateData, DEFAULT_LABTEST_CATS)
    const labtests = pick(LabtestStateData, DEFAULT_LABTESTS)

    const [tab, setTab] = useState('all')
    const [query, setQuery] = useState('')

    useEffect(() => { dispatch(getMedicineCategory()) }, [dispatch])
    useEffect(() => { dispatch(getLabtestCategory()) }, [dispatch])
    useEffect(() => { dispatch(getMedicine()) }, [dispatch])
    useEffect(() => { dispatch(getLabtest()) }, [dispatch])

    // Live search across both catalogues
    const q = query.trim()
    const medicineHits = useMemo(
        () => (q ? medicines.filter(m => matches(m.name, q) || matches(m.medicineCategory?.name, q) || matches(m.manufacturer?.name, q)) : []),
        [q, medicines]
    )
    const labHits = useMemo(
        () => (q ? labtests.filter(l => matches(l.name, q) || matches(l.labtestCategory?.name, q) || matches(l.lab?.name, q)) : []),
        [q, labtests]
    )

    const showMedicine = tab === 'all' || tab === 'medicine'
    const showLab = tab === 'all' || tab === 'lab'

    const handleSearchSubmit = (e) => {
        e.preventDefault()
        if (!q) return
        // Send the user to whichever catalogue has the most hits (respecting the active tab)
        const target =
            tab === 'medicine' ? 'medicine'
                : tab === 'lab' ? 'lab'
                    : labHits.length > medicineHits.length ? 'lab' : 'medicine'
        router.push(`/${target}?q=${encodeURIComponent(q)}`)
    }

    const placeholder =
        tab === 'medicine' ? 'Search medicines, brands, manufacturers...'
            : tab === 'lab' ? 'Search lab tests, packages, labs...'
                : 'Search medicines or lab tests...'

    return (
        <div className="patient-portal-home animate-slide-up bg-slate-50 text-[var(--dark,#0C1B2E)]">
            <style>{`
        @keyframes liveBlink {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.85); }
        }
      `}</style>

            {/* ══ 1. HERO ══ */}
            <div className="relative overflow-hidden bg-[linear-gradient(135deg,#06261f_0%,#0a4a6e_55%,#0a84c8_100%)] pt-[68px] pb-[95px] text-white">
                <div className="pointer-events-none absolute -top-20 -right-20 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.3)_0%,transparent_70%)]" />
                <div className="pointer-events-none absolute -bottom-24 -left-16 h-[320px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(10,132,200,0.35)_0%,transparent_70%)]" />

                <div className={`${containerCls} relative z-[2]`}>
                    <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                        {/* Left */}
                        <div className="lg:col-span-7">
                            <div className="mb-4 flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.12] px-4 py-1.5 text-[0.78rem] font-bold tracking-wider text-white backdrop-blur-sm">
                                    <span className="h-2 w-2 animate-[liveBlink_1.5s_ease-in-out_infinite] rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
                                    Pharmacy &amp; Diagnostics
                                </span>
                                <span className="rounded-full border border-white/25 bg-white/[0.18] px-3 py-1 text-[0.72rem] font-bold text-white backdrop-blur-sm">
                                    Licensed pharmacists · NABL-certified labs
                                </span>
                            </div>

                            <h1 className="mb-2 font-['DM_Serif_Display',serif] text-4xl leading-[1.18] text-white md:text-5xl">
                                Medicines and lab tests, one order.
                            </h1>
                            <p className="mb-6 max-w-[560px] text-base leading-relaxed text-white/75">
                                Order genuine medicines and book diagnostic tests in the same place. Free home sample pickup, doorstep delivery and reports on your phone.
                            </p>

                            {/* Tabs */}
                            {/* <div className="mb-3 inline-flex max-w-full flex-wrap gap-1 rounded-full bg-white/10 p-1 backdrop-blur-sm">
                                {TABS.map(t => (
                                    <button
                                        key={t.key}
                                        type="button"
                                        onClick={() => setTab(t.key)}
                                        aria-pressed={tab === t.key}
                                        className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-[0.8rem] font-bold transition ${tab === t.key
                                            ? 'bg-white text-[#0a4a6e] shadow'
                                            : 'text-white/80 hover:bg-white/10'
                                            }`}
                                    >
                                        <i className={`fa ${t.icon} text-xs`} />
                                        {t.label}
                                    </button>
                                ))}
                            </div> */}

                            {/* Unified search */}
                            <form
                                onSubmit={handleSearchSubmit}
                                className="relative flex max-w-[600px] items-center gap-2 rounded-full bg-white p-2 shadow-lg"
                            >
                                <div className="flex grow items-center pl-3">
                                    <i className="fa fa-search mr-2 text-[#0A84C8]" />
                                    <input
                                        type="text"
                                        className="w-full border-0 bg-transparent p-0 text-[0.9rem] text-[#0c1b2e] outline-none placeholder:text-slate-400"
                                        placeholder={placeholder}
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        aria-label="Search medicines and lab tests"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-br from-[#059669] to-[#0A84C8] px-6 py-2 font-bold text-white shadow-sm transition hover:brightness-110"
                                >
                                    <span>Search</span>
                                    <i className="fa fa-arrow-right text-xs" />
                                </button>

                                {/* Live results dropdown */}
                                {q && (
                                    <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 max-h-[340px] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 text-left text-slate-800 shadow-xl">
                                        {showMedicine && (
                                            <SearchGroup
                                                label="Medicines"
                                                icon="fa-pills"
                                                color="#059669"
                                                items={medicineHits.slice(0, 4)}
                                                sub={(m) => m.medicineCategory?.name}
                                                price={(m) => m.finalPrice}
                                                href={(m) => `/medicine?q=${encodeURIComponent(m.name)}`}
                                                moreHref={`/medicine?q=${encodeURIComponent(q)}`}
                                                total={medicineHits.length}
                                            />
                                        )}
                                        {showLab && (
                                            <SearchGroup
                                                label="Lab tests"
                                                icon="fa-flask"
                                                color="#0284c7"
                                                items={labHits.slice(0, 4)}
                                                sub={(l) => l.lab?.name}
                                                price={(l) => l.finalPrice}
                                                href={(l) => `/lab?q=${encodeURIComponent(l.name)}`}
                                                moreHref={`/lab?q=${encodeURIComponent(q)}`}
                                                total={labHits.length}
                                            />
                                        )}
                                        {((showMedicine ? medicineHits.length : 0) + (showLab ? labHits.length : 0)) === 0 && (
                                            <p className="m-0 px-2 py-3 text-sm text-slate-500">
                                                No matches for “{q}”. Try a brand name, a test name or a category.
                                            </p>
                                        )}
                                    </div>
                                )}
                            </form>
                        </div>

                        {/* Right: prescription + trust card */}
                        <div className="lg:col-span-5">
                            <div className="relative overflow-hidden rounded-3xl border-[1.5px] border-white/[0.22] bg-[linear-gradient(135deg,rgba(16,185,129,0.2)_0%,rgba(7,25,47,0.72)_100%)] p-[clamp(18px,3vw,24px)] shadow-[0_16px_40px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
                                <div className="mb-4 flex items-center gap-3 border-b border-white/15 pb-4">
                                    <div className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 text-xl text-white shadow-[0_0_0_4px_rgba(16,185,129,0.25)]">
                                        <i className="fa fa-file-medical" />
                                    </div>
                                    <div>
                                        <strong className="block text-base font-bold text-white">Have a prescription?</strong>
                                        <small className="text-xs text-white/70">Upload it once. We handle medicines and tests.</small>
                                    </div>
                                </div>

                                <div className="mb-4 flex flex-row gap-2">
                                    <Link
                                        href="/medicine?upload=1"
                                        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[14px] border border-white/25 bg-gradient-to-br from-emerald-500 to-emerald-600 px-3.5 py-3 text-white no-underline shadow-[0_6px_18px_rgba(16,185,129,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:from-emerald-600 hover:to-emerald-700"
                                    >
                                        <div className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[10px] bg-white/20 text-base">
                                            <i className="fa fa-upload" />
                                        </div>
                                        <div className="min-w-0">
                                            <strong className="block truncate text-[0.86rem]">Upload</strong>
                                            <small className="block truncate text-[0.68rem] text-white/75">Photo or PDF</small>
                                        </div>
                                    </Link>
                                    <Link
                                        href="/lab"
                                        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[14px] border border-white/25 bg-gradient-to-br from-[#0A84C8] to-[#0669A1] px-3.5 py-3 text-white no-underline shadow-[0_6px_18px_rgba(10,132,200,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#0669A1] hover:to-[#044e78]"
                                    >
                                        <div className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[10px] bg-white/20 text-base">
                                            <i className="fa fa-calendar-check" />
                                        </div>
                                        <div className="min-w-0">
                                            <strong className="block truncate text-[0.86rem]">Book test</strong>
                                            <small className="block truncate text-[0.68rem] text-white/75">Pick a slot</small>
                                        </div>
                                    </Link>
                                </div>

                                <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 text-[0.76rem] font-semibold text-white">
                                    {[
                                        ['fa-truck-fast', 'Delivery in 2–4 hrs'],
                                        ['fa-user-doctor', 'Pharmacist on call'],
                                        ['fa-house-medical', 'Free sample pickup'],
                                        ['fa-file-waveform', 'Reports in 6–12 hrs'],
                                    ].map(([icon, text]) => (
                                        <li key={text} className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.1] px-3 py-2">
                                            <i className={`fa ${icon} text-emerald-300`} />
                                            {text}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ══ 2. ACTION CARDS ══ */}
            <div className={`${containerCls} relative z-10 -mt-[38px] sm:-mt-[55px]`}>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
                    {actionCards.map((card) => (
                        <Link
                            key={card.title}
                            href={card.link}
                            style={{ '--card-accent': card.accent, '--card-glow': card.glow }}
                            className="group flex h-full flex-col items-start gap-2.5 rounded-2xl border border-[#0A84C8]/[0.12] bg-white p-3.5 no-underline shadow-[0_6px_20px_rgba(12,27,46,0.05)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-[var(--card-accent)] hover:shadow-[0_16px_36px_var(--card-glow)] sm:flex-row sm:items-center sm:gap-4 sm:rounded-[18px] sm:px-[18px] sm:py-5"
                        >
                            <div
                                style={{ background: card.gradient, boxShadow: `0 6px 16px ${card.glow}` }}
                                className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[10px] text-[1.1rem] text-white sm:h-12 sm:w-12 sm:rounded-[14px] sm:text-xl"
                            >
                                <i className={`fa ${card.icon}`} />
                            </div>
                            <div>
                                <h4 className="mb-0.5 mt-0 font-['Plus_Jakarta_Sans',sans-serif] text-[0.88rem] font-bold text-[#0c1b2e] transition-colors group-hover:text-[var(--card-accent)] sm:text-[0.98rem]">
                                    {card.title}
                                </h4>
                                <p className="m-0 text-[0.7rem] leading-snug text-slate-500 sm:text-[0.76rem]">{card.desc}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* ══ 3. COMBINED BUNDLES ══ */}
            <div className={`${containerCls} my-8 md:my-12`}>
                <div className="rounded-3xl border border-[#0A84C8]/[0.12] bg-white p-5 sm:p-6 shadow-[0_8px_30px_rgba(10,132,200,0.05)] lg:p-10">
                    <div className="mb-6 text-center max-w-2xl mx-auto">
                        <h3 className="mb-1 font-['DM_Serif_Display',serif] text-[clamp(1.4rem,2.5vw,1.85rem)] font-bold text-slate-900">
                            Order together and save more
                        </h3>
                        <p className="m-0 text-sm text-slate-500">
                            Condition-based packs that pair the medicines you take with the tests you need to track them.
                        </p>
                    </div>

                    <Swiper
                        modules={[Pagination, Autoplay]}
                        slidesPerView={1.15}
                        spaceBetween={14}
                        autoplay={{ delay: 4200, disableOnInteraction: false, pauseOnMouseEnter: true }}
                        pagination={{ clickable: true, dynamicBullets: true }}
                        breakpoints={{
                            640: { slidesPerView: 2, spaceBetween: 16 },
                            1024: { slidesPerView: 3, spaceBetween: 20 },
                        }}
                        className="!pb-10"
                    >
                        {BUNDLES.map((b) => (
                            <SwiperSlide key={b.title} className="!h-auto">
                                <Link
                                    href={b.link}
                                    className="group flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 no-underline transition hover:-translate-y-1 hover:border-[#0A84C8]/40 hover:bg-white hover:shadow-lg"
                                >
                                    <div className="flex items-center justify-between">
                                        <div
                                            className="grid h-11 w-11 place-items-center rounded-full text-white"
                                            style={{ background: b.color }}
                                        >
                                            <i className={`fa ${b.icon}`} />
                                        </div>
                                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-[0.72rem] font-bold text-emerald-700">
                                            Extra {b.save}% off
                                        </span>
                                    </div>
                                    <h4 className="m-0 font-['Plus_Jakarta_Sans',sans-serif] text-base font-bold text-slate-900">{b.title}</h4>
                                    <div className="space-y-1.5 text-[0.8rem] text-slate-600">
                                        <div className="flex items-start gap-2">
                                            <i className="fa fa-pills mt-0.5 w-4 text-emerald-600" />
                                            <span>{b.medicine}</span>
                                        </div>
                                        <div className="flex items-start gap-2">
                                            <i className="fa fa-flask mt-0.5 w-4 text-sky-600" />
                                            <span>{b.lab}</span>
                                        </div>
                                    </div>
                                    <span className="mt-auto text-sm font-bold text-[#0A84C8] group-hover:underline">
                                        View pack <i className="fa fa-arrow-right ml-1 text-xs" />
                                    </span>
                                </Link>
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>
            </div>

            {/* ══ 4. MEDICINE SECTION ══ */}
            {showMedicine && (
                <>
                    <Services title="Medicine Category" data={medicineCats} />

                    <CardSlider
                        id="medicine-slider"
                        badge="Online Pharmacy"
                        title="Top Selling Medicines"
                        subtitle="Genuine medicines from verified manufacturers, delivered to your doorstep at great prices."
                        viewAllHref="/medicine"
                        items={(q ? medicineHits : medicines).slice(0, 12)}
                        Card={MedicineCard}
                        theme="sky"
                    />
                </>
            )}

            {/* ══ 5. OFFERS ══ */}
            <Offers />
            <PriceSection />

            {/* ══ 6. LAB TEST SECTION ══ */}
            {showLab && (
                <>
                    <Services title="Labtest Category" data={labtestCats} />

                    <CardSlider
                        id="labtest-slider"
                        badge="Pathology & Diagnostics"
                        title="Popular Diagnostic Lab Tests"
                        subtitle="Book certified health packages and lab tests with home sample pickup and rapid digital reports."
                        viewAllHref="/lab"
                        items={(q ? labHits : labtests).slice(0, 12)}
                        Card={LabtestCard}
                        theme="sky"
                    />
                </>
            )}

            {/* ══ 7. FEATURES & TESTIMONIALS ══ */}
            <Features />
            <Testimonials />
        </div>
    )
}

/* ───────────── Small helper for the search dropdown ───────────── */

function SearchGroup({ label, icon, color, items, sub, price, href, moreHref, total }) {
    if (items.length === 0) return null
    return (
        <div className="mb-2 last:mb-0">
            <div className="mb-1 flex items-center gap-2 px-2 text-[0.72rem] font-bold text-slate-500">
                <i className={`fa ${icon}`} style={{ color }} />
                {label} ({total})
            </div>
            {items.map((it) => (
                <Link
                    key={it._id}
                    href={href(it)}
                    className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 text-sm text-slate-800 no-underline hover:bg-slate-100"
                >
                    <span className="min-w-0">
                        <span className="block truncate font-semibold">{it.name}</span>
                        <span className="block truncate text-xs text-slate-500">{sub(it)}</span>
                    </span>
                    <span className="shrink-0 font-bold" style={{ color }}>₹{price(it)}</span>
                </Link>
            ))}
            {total > items.length && (
                <Link href={moreHref} className="block px-2 py-1 text-xs font-bold text-[#0A84C8] no-underline hover:underline">
                    See all {total} {label.toLowerCase()}
                </Link>
            )}
        </div>
    )
}