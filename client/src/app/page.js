'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useDispatch, useSelector } from 'react-redux'

import Services from '../Components/Services'
import Offers from '../Components/Offers'
import PriceSection from '../Components/PriceSection'
import Testimonials from '../Components/Testimonials'
import CardSlider from '../Components/CardSlider'
import DoctorCard from '../Components/DoctorCard'
import MedicineCard from '../Components/MedicineCard'
import NurseCard from '../Components/NurseCard'
import Features from '../Components/Features'
import LabtestCard from '../Components/LabtestCard'
import PatientTelemetryModal from '../Components/PatientTelemetrymodal'

import { getDoctor } from '../Redux/ActionCreators/DoctorActionCreators'
import { getNurse } from '../Redux/ActionCreators/NurseActionCreators'
import { getSpecialization } from '../Redux/ActionCreators/SpecializationActionCreators'
import { getMedicineCategory } from '../Redux/ActionCreators/MedicineCategoryActionCreators'
import { getLabtestCategory } from '../Redux/ActionCreators/LabtestCategoryActionCreators'
import { getMedicine } from '../Redux/ActionCreators/MedicineActionCreators'
import { getLabtest } from '../Redux/ActionCreators/LabtestActionCreators'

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

const DEFAULT_DOCTORS = [
  {
    _id: 'doc-1',
    name: 'Dr. Aarav Sharma',
    specialization: { name: 'Cardiology' },
    experience: 14,
    fees: 800,
    rating: '4.9',
    pic: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=500&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    _id: 'doc-2',
    name: 'Dr. Priya Patel',
    specialization: { name: 'Dermatology' },
    experience: 11,
    fees: 700,
    rating: '4.8',
    pic: 'https://images.unsplash.com/photo-1594824813511-2b6b553e144a?w=500&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    _id: 'doc-3',
    name: 'Dr. Rajesh Verma',
    specialization: { name: 'Orthopedics' },
    experience: 16,
    fees: 900,
    rating: '4.9',
    pic: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=500&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    _id: 'doc-4',
    name: 'Dr. Ananya Sen',
    specialization: { name: 'Pediatrics' },
    experience: 9,
    fees: 600,
    rating: '4.9',
    pic: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=500&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    _id: 'doc-5',
    name: 'Dr. Vikram Malhotra',
    specialization: { name: 'Neurology' },
    experience: 18,
    fees: 1200,
    rating: '5.0',
    pic: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=500&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    _id: 'doc-6',
    name: 'Dr. Neha Gupta',
    specialization: { name: 'Gynecology' },
    experience: 12,
    fees: 750,
    rating: '4.8',
    pic: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=500&auto=format&fit=crop&q=80',
    active: true,
  },
]

const DEFAULT_NURSES = [
  {
    _id: 'nurse-1',
    name: 'Sister Maya Devi',
    department: 'Post-Surgery & ICU Care',
    experience: 8,
    fees: 900,
    pic: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=500&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    _id: 'nurse-2',
    name: 'Sister Sunita Rao',
    department: 'Elderly & Bedside Care',
    experience: 6,
    fees: 750,
    pic: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?w=500&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    _id: 'nurse-3',
    name: 'Brother Rohan Kumar',
    department: 'Critical Trauma Care',
    experience: 7,
    fees: 850,
    pic: 'https://images.unsplash.com/photo-1622902046580-2b47f47f5471?w=500&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    _id: 'nurse-4',
    name: 'Sister Kavita Mehra',
    department: 'Mother & Infant Care',
    experience: 10,
    fees: 950,
    pic: 'https://images.unsplash.com/photo-1590611936760-eeb9bc59302d?w=500&auto=format&fit=crop&q=80',
    active: true,
  },
  {
    _id: 'nurse-5',
    name: 'Sister Pooja Nair',
    department: 'Palliative Home Care',
    experience: 5,
    fees: 700,
    pic: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=500&auto=format&fit=crop&q=80',
    active: true,
  },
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

const symptoms = [
  { name: 'Fever & Cough', dept: 'General Physician', spec: 'General Medicine', icon: 'fa-thermometer-half', color: '#0A84C8' },
  { name: 'Chest & Heart', dept: 'Cardiology', spec: 'Cardiologist', icon: 'fa-heartbeat', color: '#EF4444' },
  { name: 'Skin & Rash', dept: 'Dermatology', spec: 'Dermatologist', icon: 'fa-allergies', color: '#F59E0B' },
  { name: 'Joint & Back Pain', dept: 'Orthopedics', spec: 'Orthopedic Surgeon', icon: 'fa-bone', color: '#7C3AED' },
  { name: 'Dental & Teeth', dept: 'Dentistry', spec: 'Dentist', icon: 'fa-tooth', color: '#059669' },
  { name: 'Child Health', dept: 'Pediatrics', spec: 'Pediatrician', icon: 'fa-baby', color: '#EC4899' },
  { name: 'Eye & Vision', dept: 'Ophthalmology', spec: 'Ophthalmologist', icon: 'fa-eye', color: '#0284C7' },
  { name: 'Mental Wellness', dept: 'Psychiatry', spec: 'Psychiatrist', icon: 'fa-brain', color: '#8B5CF6' },
]

const actionCards = [
  { title: 'Book Doctor Appointment', desc: 'Consult top specialized doctors in clinic', icon: 'fa-user-md', link: '/doctors', accent: '#7c3aed', glow: 'rgba(124, 58, 237, 0.25)', gradient: 'linear-gradient(135deg, #7c3aed, #6366f1)' },
  { title: 'Order Medicines', desc: 'Doorstep pharmacy with up to 25% off', icon: 'fa-pills', link: '/medicine', accent: '#059669', glow: 'rgba(5, 150, 105, 0.25)', gradient: 'linear-gradient(135deg, #059669, #10b981)' },
  { title: 'Book Lab Tests', desc: 'Diagnostic scans & pathology tests', icon: 'fa-flask', link: '/lab', accent: '#0284c7', glow: 'rgba(2, 132, 199, 0.25)', gradient: 'linear-gradient(135deg, #0284c7, #38bdf8)' },
  { title: 'Home Care Nurse', desc: 'Elderly care & bedside clinical support', icon: 'fa-user-nurse', link: '/nurses', accent: '#db2777', glow: 'rgba(219, 39, 119, 0.25)', gradient: 'linear-gradient(135deg, #db2777, #f472b6)' },
  { title: 'Blood Bank SOS', desc: 'Check live unit availability and donors', icon: 'fa-tint', link: '/blood-bank', accent: '#dc2626', glow: 'rgba(220, 38, 38, 0.25)', gradient: 'linear-gradient(135deg, #dc2626, #ef4444)' },
  // { title: 'My Health IoT Hub', desc: 'Real-time telemetry, ECG & vitals stream', icon: 'fa-heart-pulse', link: '/my-health', accent: '#0669a1', glow: 'rgba(6, 105, 161, 0.25)', gradient: 'linear-gradient(135deg, #0669a1, #0a84c8)' },
]

const HERO_PATTERN =
  "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.035'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")"

const containerCls = 'mx-auto w-full max-w-7xl px-4'

export default function HomePage() {
  const router = useRouter()
  const dispatch = useDispatch()

  const DoctorStateData = useSelector(s => s.DoctorStateData) || []
  const NurseStateData = useSelector(s => s.NurseStateData) || []
  const SpecializationStateData = useSelector(s => s.SpecializationStateData) || []
  const MedicineCategoryStateData = useSelector(s => s.MedicineCategoryStateData) || []
  const LabtestCategoryStateData = useSelector(s => s.LabtestCategoryStateData) || []
  const MedicineStateData = useSelector(s => s.MedicineStateData) || []
  const LabtestStateData = useSelector(s => s.LabtestStateData) || []

  // Ensure rich data display with fallback mock items when backend is offline
  const activeDoctors = DoctorStateData.filter(x => x.active !== false)
  const displayDoctors = activeDoctors.length > 0 ? activeDoctors : DEFAULT_DOCTORS

  const activeNurses = NurseStateData.filter(x => x.active !== false)
  const displayNurses = activeNurses.length > 0 ? activeNurses : DEFAULT_NURSES

  const activeSpecializations = SpecializationStateData.filter(x => x.active !== false)
  const displaySpecializations = activeSpecializations.length > 0 ? activeSpecializations : DEFAULT_SPECIALIZATIONS

  const activeMedicineCats = MedicineCategoryStateData.filter(x => x.active !== false)
  const displayMedicineCats = activeMedicineCats.length > 0 ? activeMedicineCats : DEFAULT_MEDICINE_CATS

  const activeMedicines = MedicineStateData.filter(x => x.active !== false)
  const displayMedicines = activeMedicines.length > 0 ? activeMedicines : DEFAULT_MEDICINES

  const activeLabtestCats = LabtestCategoryStateData.filter(x => x.active !== false)
  const displayLabtestCats = activeLabtestCats.length > 0 ? activeLabtestCats : DEFAULT_LABTEST_CATS

  const activeLabtests = LabtestStateData.filter(x => x.active !== false)
  const displayLabtests = activeLabtests.length > 0 ? activeLabtests : DEFAULT_LABTESTS

  const [selectedSymptom, setSelectedSymptom] = useState(null)
  const [quickDoctorSearch, setQuickDoctorSearch] = useState('')
  const [selectedSpecialty, setSelectedSpecialty] = useState('')
  const [showTelemetryModal, setShowTelemetryModal] = useState(false)

  // SSR-safe patient name
  const [patientName, setPatientName] = useState('Valued Patient')
  useEffect(() => {
    const handle = requestAnimationFrame(() => {
      const stored = localStorage.getItem('name')
      if (stored) setPatientName(stored)
    })
    return () => cancelAnimationFrame(handle)
  }, [])

  useEffect(() => { dispatch(getDoctor()) }, [dispatch])
  useEffect(() => { dispatch(getNurse()) }, [dispatch])
  useEffect(() => { dispatch(getSpecialization()) }, [dispatch])
  useEffect(() => { dispatch(getMedicineCategory()) }, [dispatch])
  useEffect(() => { dispatch(getLabtestCategory()) }, [dispatch])
  useEffect(() => { dispatch(getMedicine()) }, [dispatch])
  useEffect(() => { dispatch(getLabtest()) }, [dispatch])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (selectedSpecialty && selectedSpecialty !== 'All') {
      router.push(`/doctors?sp=${encodeURIComponent(selectedSpecialty)}`)
    } else if (quickDoctorSearch.trim()) {
      router.push(`/doctors?q=${encodeURIComponent(quickDoctorSearch.trim())}`)
    } else {
      router.push('/doctors')
    }
  }

  return (
    <div className="patient-portal-home animate-slide-up bg-slate-50 text-[var(--dark,#0C1B2E)]">
      {/* Keyframes only — everything else is Tailwind */}
      <style>{`
        @keyframes liveBlink {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.85); }
        }
        @keyframes emergencySiren {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.5); }
          50% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
        }
      `}</style>

      {/* ══ 1. HERO ══ */}
      <div className="relative overflow-hidden bg-[linear-gradient(135deg,#07192f_0%,#0c2b5c_52%,#0a84c8_100%)] pt-10 pb-20 sm:pt-[64px] sm:pb-[95px] text-white">
        <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: HERO_PATTERN }} />
        <div className="pointer-events-none absolute -top-20 -right-20 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(10,132,200,0.3)_0%,transparent_70%)]" />

        <div className={`${containerCls} relative z-[2]`}>
          <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-12">
            {/* Left */}
            <div className="lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.12] px-3.5 py-1 text-[0.74rem] font-bold tracking-wider text-white backdrop-blur-sm sm:px-4 sm:py-1.5 sm:text-[0.78rem]">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] animate-[liveBlink_1.5s_ease-in-out_infinite]" />
                  Patient Healthcare Portal
                </span>
                <span className="rounded-full border border-white/25 bg-white/[0.18] px-3 py-1 text-[0.68rem] font-bold uppercase text-white backdrop-blur-sm sm:text-[0.72rem]">
                  24/7 Active Care Desk
                </span>
              </div>

              <h1 className="mb-2.5 font-['DM_Serif_Display',serif] text-3xl leading-[1.16] text-white sm:text-4xl md:text-5xl">
                Welcome, {patientName}!
              </h1>
              <p className="mb-6 max-w-[560px] text-sm leading-relaxed text-white/75 sm:text-base">
                Manage your appointments, request medicine refills, book home diagnostic tests, and access emergency hospital care from your personal health dashboard.
              </p>

              {/* Quick search */}
              <form
                onSubmit={handleSearchSubmit}
                className="flex max-w-[580px] items-center gap-1.5 rounded-2xl bg-white p-1.5 shadow-xl shadow-[#07192f]/25 sm:gap-2 sm:rounded-full sm:p-2"
              >
                <div className="flex grow items-center pl-2.5 sm:pl-3">
                  <i className="fa fa-search mr-2 text-[#0A84C8]" />
                  <input
                    type="text"
                    className="w-full border-0 bg-transparent p-0 text-xs sm:text-[0.9rem] text-[#0c1b2e] outline-none placeholder:text-slate-400"
                    placeholder="Search doctors, symptoms, medicines..."
                    value={quickDoctorSearch}
                    onChange={(e) => setQuickDoctorSearch(e.target.value)}
                  />
                </div>
                <select
                  className="hidden w-[165px] rounded-full border-0 bg-slate-100 px-3 py-2 text-[0.82rem] font-semibold text-slate-900 outline-none sm:block"
                  value={selectedSpecialty}
                  onChange={(e) => setSelectedSpecialty(e.target.value)}
                >
                  <option value="All">All Specialties</option>
                  {displaySpecializations.map((s) => (
                    <option key={s._id} value={s.name}>{s.name}</option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-br from-[#0A84C8] to-[#0669A1] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110 cursor-pointer sm:rounded-full sm:px-6 sm:text-sm"
                >
                  <span>Find Care</span>
                  <i className="fa fa-arrow-right text-xs" />
                </button>
              </form>

              {/* Quick Hero Trust Stats */}
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/80">
                <div className="flex items-center gap-1.5">
                  <i className="fa fa-shield-heart text-emerald-400" />
                  <span><strong className="text-white">NABH</strong> Accredited Network</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <i className="fa fa-user-doctor text-cyan-300" />
                  <span><strong className="text-white">500+</strong> Verified Specialists</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <i className="fa fa-clock text-amber-300" />
                  <span><strong className="text-white">&lt;12 min</strong> Emergency SOS</span>
                </div>
              </div>
            </div>

            {/* Right: Emergency card */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border-[1.5px] border-white/[0.22] bg-[linear-gradient(135deg,rgba(220,38,38,0.22)_0%,rgba(12,27,46,0.72)_100%)] p-[clamp(18px,3vw,24px)] shadow-[0_16px_40px_rgba(0,0,0,0.35),0_0_0_1px_rgba(239,68,68,0.25)] backdrop-blur-2xl">
                <div className="pointer-events-none absolute -top-10 -right-10 h-[140px] w-[140px] bg-[radial-gradient(circle,rgba(239,68,68,0.35)_0%,transparent_70%)]" />

                {/* Header */}
                <div className="relative mb-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-white/15 pb-3.5 sm:pb-4">
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <div className="grid h-10 w-10 sm:h-[46px] sm:w-[46px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-red-500 to-red-700 text-lg sm:text-xl text-white shadow-[0_0_0_4px_rgba(239,68,68,0.25)] animate-[emergencySiren_2s_infinite]">
                      <i className="fa fa-ambulance" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <strong className="text-sm sm:text-base font-bold text-white truncate">Emergency Dispatch</strong>
                        <span className="rounded-full bg-red-600 px-2 py-0.5 text-[0.62rem] font-semibold text-white shrink-0">
                          24/7 Active
                        </span>
                      </div>
                      <small className="block truncate text-[11px] sm:text-xs text-white/70">Live Ambulance &amp; Specialist Triage</small>
                    </div>
                  </div>

                  <a
                    href="tel:108"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-red-500 px-3 py-1.5 text-xs sm:text-[0.78rem] font-bold text-white shadow-sm transition hover:bg-red-600"
                  >
                    <i className="fa fa-phone-alt" />
                    <span>Call 108</span>
                  </a>
                </div>

                {/* Main actions */}
                <div className="relative mb-3.5 sm:mb-4 flex flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('open-sos-modal'))}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 sm:gap-2.5 rounded-[14px] border border-white/25 bg-gradient-to-br from-red-500 to-red-600 px-2.5 py-2.5 sm:px-3.5 sm:py-3 text-left font-['Plus_Jakarta_Sans',sans-serif] text-white shadow-[0_6px_18px_rgba(239,68,68,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:from-red-600 hover:to-red-700 hover:shadow-[0_10px_24px_rgba(239,68,68,0.5)]"
                  >
                    <div className="grid h-8 w-8 sm:h-[38px] sm:w-[38px] shrink-0 place-items-center rounded-full border-[1.5px] border-white/40 bg-white/25 text-sm sm:text-base">
                      <i className="fa fa-ambulance text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <strong className="block truncate text-xs sm:text-[0.86rem] text-white">Ambulance</strong>
                      <small className="block truncate text-[0.65rem] sm:text-[0.68rem] text-white/70">Live SOS GPS</small>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('open-appointment-modal', { detail: { type: 'Doctor' } }))}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 sm:gap-2.5 rounded-[14px] border border-white/25 bg-gradient-to-br from-[#0A84C8] to-[#0669A1] px-2.5 py-2.5 sm:px-3.5 sm:py-3 text-left font-['Plus_Jakarta_Sans',sans-serif] text-white shadow-[0_6px_18px_rgba(10,132,200,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#0669A1] hover:to-[#044e78] hover:shadow-[0_10px_24px_rgba(10,132,200,0.5)]"
                  >
                    <div className="grid h-8 w-8 sm:h-[38px] sm:w-[38px] shrink-0 place-items-center rounded-[10px] bg-white/20 text-sm sm:text-base">
                      <i className="fa fa-calendar-check text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <strong className="block truncate text-xs sm:text-[0.86rem] text-white">Appointment</strong>
                      <small className="block truncate text-[0.65rem] sm:text-[0.68rem] text-white/70">Doctor &amp; Nurse</small>
                    </div>
                  </button>
                </div>

                {/* Sub links */}
                <div className="relative grid grid-cols-2 gap-2 text-center">
                  <Link
                    href="/blood-bank"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.12] px-3 py-2 text-[0.76rem] font-bold text-white no-underline transition hover:-translate-y-px hover:bg-white/[0.22]"
                  >
                    <i className="fa fa-tint text-red-500" />
                    <span>Blood Bank SOS</span>
                  </Link>
                  <Link
                    href="/video-consultation"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.12] px-3 py-2 text-[0.76rem] font-bold text-white no-underline transition hover:-translate-y-px hover:bg-white/[0.22]"
                  >
                    <i className="fa fa-video text-cyan-400" />
                    <span>Tele-Consult</span>
                  </Link>
                </div>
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

      {/* ══ 3. TELEMETRY LAUNCHER BAR ══ */}
      <div className={`${containerCls} my-6 md:my-10`}>
        <div
          onClick={() => setShowTelemetryModal(true)}
          className="relative flex min-h-[68px] cursor-pointer flex-wrap items-center justify-between gap-3 overflow-hidden rounded-2xl border-[1.5px] border-[#0A84C8]/45 bg-[linear-gradient(90deg,#07152b_0%,#0d284f_45%,#083366_75%,#0a84c8_100%)] px-4 py-3.5 text-white shadow-[0_12px_32px_-4px_rgba(10,132,200,0.28),0_4px_14px_rgba(0,0,0,0.2)] transition-all duration-[250ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-4px_rgba(10,132,200,0.4)] sm:px-6 lg:flex-nowrap lg:rounded-full lg:px-10"
        >
          <div className="pointer-events-none absolute -top-[30px] right-20 h-[120px] w-[220px] rounded-full bg-[radial-gradient(ellipse,rgba(10,132,200,0.28)_0%,transparent_70%)]" />

          {/* Left */}
          <div className="relative my-1 flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border-[1.2px] border-emerald-500/55 bg-emerald-500/20 px-3 py-1 text-[0.74rem] font-extrabold tracking-wider text-emerald-400">
              <span className="h-[7px] w-[7px] rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] animate-[liveBlink_1.5s_infinite]" />
              LIVE
            </span>

            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-2">
              <span className="whitespace-nowrap font-['Outfit','Plus_Jakarta_Sans',sans-serif] text-[clamp(1rem,2.2vw,1.15rem)] font-bold tracking-tight text-white">
                Patient Bio-Telemetry IoT
              </span>
            </div>
          </div>

          {/* Center chips */}
          <div className="relative my-1 hidden items-center gap-2.5 lg:flex xl:gap-3">
            <div className="flex items-center gap-2 rounded-full border border-red-500/40 bg-red-500/[0.16] px-3 py-1.5 text-[0.86rem]">
              <i className="fa fa-heart-pulse text-red-500" />
              <span className="text-sm font-medium text-white/50">HR:</span>
              <strong className="font-mono text-white">74</strong>
              <small className="text-[0.7rem] font-bold text-red-500">BPM</small>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-[#0A84C8]/40 bg-[#0A84C8]/[0.16] px-3 py-1.5 text-[0.86rem]">
              <i className="fa fa-droplet text-cyan-400" />
              <span className="text-sm font-medium text-white/50">BP:</span>
              <strong className="font-mono text-white">118/78</strong>
              <small className="text-[0.7rem] font-bold text-cyan-400">mmHg</small>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/[0.16] px-3 py-1.5 text-[0.86rem]">
              <i className="fa fa-lungs text-emerald-500" />
              <span className="text-sm font-medium text-white/50">SpO₂:</span>
              <strong className="font-mono text-white">99%</strong>
            </div>

            <div className="hidden h-6 w-[65px] overflow-hidden opacity-75 xl:block">
              <svg viewBox="0 0 65 24" className="h-full w-full">
                <path
                  d="M0,12 L15,12 L18,4 L22,20 L25,2 L29,18 L33,12 L65,12"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Right buttons */}
          <div className="relative my-1 flex w-full sm:w-auto shrink-0 items-center justify-between sm:justify-end gap-2">
            <div className="flex items-center gap-2 text-[11px] font-mono text-white/80 lg:hidden">
              <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 border border-red-400/30">
                <i className="fa fa-heart-pulse text-red-400" /> 74
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 border border-emerald-400/30">
                <i className="fa fa-lungs text-emerald-400" /> 99%
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setShowTelemetryModal(true)
                }}
                className="inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap rounded-full border-0 bg-white px-3.5 py-1.5 sm:py-2 font-['Plus_Jakarta_Sans',sans-serif] text-xs sm:text-[0.84rem] font-bold text-[#07152b] shadow-[0_4px_14px_rgba(0,0,0,0.15)] transition duration-200 hover:scale-[1.03] hover:shadow-[0_6px_18px_rgba(255,255,255,0.4)] md:px-5 cursor-pointer"
              >
                <i className="fa fa-expand text-xs text-[#0A84C8]" />
                <span>Open Monitor</span>
                <i className="fa fa-arrow-up-right-from-square text-[0.7rem] text-[#0A84C8]" />
              </button>

              <Link
                href="/my-health"
                onClick={(e) => e.stopPropagation()}
                className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-white/30 px-4 py-2 text-[0.8rem] font-semibold text-white no-underline transition hover:bg-white/10 sm:inline-flex"
              >
                <span>IoT Hub</span>
                <i className="fa fa-arrow-right text-[0.72rem]" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Telemetry modal */}
      <PatientTelemetryModal
        isOpen={showTelemetryModal}
        onClose={() => setShowTelemetryModal(false)}
      />

      {/* ══ 4. SYMPTOM EXPLORER ══ */}
      <div className={`${containerCls} pb-10`}>
        <div className="rounded-3xl border border-[#0A84C8]/15 bg-white p-5 shadow-[0_10px_34px_rgba(10,132,200,0.06)] sm:p-8 lg:p-10">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 text-center lg:text-left">
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#06A3DA]/25 bg-[#06A3DA]/10 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#06A3DA]">
                <i className="fa fa-stethoscope" /> AI Symptom Triage
              </span>
              <h3 className="mb-2 font-['DM_Serif_Display',serif] text-[clamp(1.35rem,2.5vw,1.85rem)] font-bold text-slate-900">
                Feeling unwell? Find the right specialist.
              </h3>
              <p className="m-0 text-sm leading-relaxed text-slate-500">
                Select your symptoms below to get matched with verified medical departments and schedule immediate consultations.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="mb-4 flex flex-wrap gap-2">
                {symptoms.map((s) => {
                  const active = selectedSymptom?.name === s.name
                  return (
                    <button
                      key={s.name}
                      type="button"
                      onClick={() => setSelectedSymptom(s)}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-4 py-2 text-[0.82rem] font-semibold transition duration-200 hover:-translate-y-0.5 ${active
                        ? '-translate-y-0.5 border-[#0c1b2e] bg-[#0c1b2e] text-white shadow-[0_4px_14px_rgba(12,27,46,0.25)]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-[#0A84C8]/40 hover:bg-[#e6f4fb] hover:text-[#0A84C8]'
                        }`}
                    >
                      <i
                        className={`fa ${s.icon} ${active ? 'text-sky-400' : ''}`}
                        style={active ? undefined : { color: s.color }}
                      />
                      {s.name}
                    </button>
                  )
                })}
              </div>

              {selectedSymptom ? (
                <div className="flex animate-slide-up flex-col justify-between gap-3 rounded-xl border border-[#0A84C8]/20 bg-slate-100 p-3.5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <div
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white shadow-sm"
                      style={{ background: selectedSymptom.color }}
                    >
                      <i className={`fa ${selectedSymptom.icon}`} />
                    </div>
                    <div>
                      <strong className="block text-slate-900">Matched: {selectedSymptom.spec}</strong>
                      <small className="text-slate-500">Clinical Department: {selectedSymptom.dept}</small>
                    </div>
                  </div>
                  <Link
                    href={`/doctors?sp=${encodeURIComponent(selectedSymptom.dept)}`}
                    style={{ background: selectedSymptom.color }}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold text-white no-underline shadow-sm transition hover:brightness-110"
                  >
                    <span>Book Specialist</span>
                    <i className="fa fa-arrow-right text-xs" />
                  </Link>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-100 p-3 text-center text-sm text-slate-500">
                  <i className="fa fa-info-circle mr-1 text-[#0A84C8]" /> Click any symptom pill above to preview instant doctor recommendations.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ══ 5. CONNECTED SERVICES SECTIONS ══ */}
      {/* 5A: Doctor Specialization Carousel */}
      <Services title="Doctor Specialization" data={displaySpecializations} />

      {/* 5B: Trusted Doctors Carousel */}
      <CardSlider
        id="doctor-slider"
        badge="Our Doctors"
        title="Meet Our Trusted Doctors"
        subtitle="Verified specialists with years of clinical experience, ready to consult in clinic or online."
        viewAllHref="/doctors"
        items={displayDoctors.slice(0, 12)}
        Card={DoctorCard}
        theme="sky"
      />

      {/* 5C: Home Care Nurses Carousel */}
      <CardSlider
        id="nurse-slider"
        badge="Home Care"
        title="Home Care Nurses"
        subtitle="Trained, background-verified nurses for elderly care, post-surgery recovery and bedside support."
        viewAllHref="/nurses"
        items={displayNurses.slice(0, 12)}
        Card={NurseCard}
        theme="teal"
      />

      {/* 5D: Medicine Category Carousel */}
      <Services title="Medicine Category" data={displayMedicineCats} />

      {/* 5E: Top Selling Medicines Carousel */}
      <CardSlider
        id="medicine-slider"
        badge="Online Pharmacy"
        title="Top Selling Medicines"
        subtitle="Genuine medicines from verified manufacturers, delivered to your doorstep at great prices."
        viewAllHref="/medicine"
        items={displayMedicines.slice(0, 12)}
        Card={MedicineCard}
        theme="sky"
      />

      {/* 5F: Special Offers & Health Packages */}
      <Offers />
      <PriceSection />

      {/* 5G: Labtest Category Carousel */}
      <Services title="Labtest Category" data={displayLabtestCats} />

      {/* 5H: Diagnostic Lab Tests Carousel */}
      <CardSlider
        id="labtest-slider"
        badge="Pathology & Diagnostics"
        title="Popular Diagnostic Lab Tests"
        subtitle="Book certified health packages and lab tests with home sample pickup and rapid digital reports."
        viewAllHref="/lab"
        items={displayLabtests.slice(0, 12)}
        Card={LabtestCard}
        theme="sky"
      />

      {/* 5I: Features & Testimonials */}
      <Features />
      <Testimonials />
    </div>
  )
}
