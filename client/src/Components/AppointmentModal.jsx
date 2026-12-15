'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useDispatch, useSelector } from 'react-redux'
import { getSpecialization } from '@/Redux/ActionCreators/SpecializationActionCreators'
import { getDoctor } from '@/Redux/ActionCreators/DoctorActionCreators'
import { getNurse } from '@/Redux/ActionCreators/NurseActionCreators'
import { getHospital } from '@/Redux/ActionCreators/HospitalActionCreators'
import { getDoctorAppointment } from '@/Redux/ActionCreators/DoctorAppointmentActionCreators'
import { getNurseAppointment } from '@/Redux/ActionCreators/NurseAppointmentActionCreators'

const BACKEND = (process.env.NEXT_PUBLIC_BACKEND_SERVER || 'http://localhost:8000').replace(/\/+$/, '')

const TIME_SLOTS = [
  '09:30 AM', '10:15 AM', '11:00 AM', '11:45 AM',
  '02:00 PM', '02:45 PM', '03:30 PM', '04:15 PM',
  '05:00 PM', '06:00 PM'
]

// ── Tailwind class recipes ───────────────────────────────────────────────────
const LABEL = 'm-0 text-[0.8rem] font-bold text-[#091E3E]'
const FIELD =
  'w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3.5 py-2.5 text-[0.88rem] text-[#091e3e] outline-none transition-colors duration-200 focus:border-[#06a3da]'
const ROW = 'mb-1.5 flex justify-between text-[0.8rem]'

const typeBtn = active =>
  'flex flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-[14px] border-[1.5px] px-3.5 py-3 text-[0.88rem] font-bold transition-all duration-200 ' +
  (active
    ? 'border-[#06a3da] bg-[linear-gradient(135deg,#06a3da_0%,#0880a0_100%)] text-white shadow-[0_4px_14px_rgba(6,163,218,.35)]'
    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-[#06a3da] hover:bg-sky-50 hover:text-[#091e3e]')

const modeCard = active =>
  'min-w-[100px] flex-1 cursor-pointer rounded-xl border-[1.5px] px-3 py-2.5 text-center transition-all duration-200 ' +
  (active
    ? 'border-[#06a3da] bg-sky-50 ring-2 ring-[#06a3da]/20'
    : 'border-slate-200 bg-white hover:border-[#06a3da] hover:bg-sky-50')

const slotChip = active =>
  'cursor-pointer rounded-lg border px-3 py-[7px] text-[0.8rem] font-semibold transition-all duration-150 ' +
  (active
    ? 'border-[#06a3da] bg-[#06a3da] text-white'
    : 'border-slate-200 bg-white text-slate-700 hover:border-[#06a3da] hover:text-[#06a3da]')

const quickDate = active =>
  'cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-150 ' +
  (active ? 'border-[#091e3e] bg-[#091e3e] text-white' : 'border-slate-300 bg-white text-slate-600')

const payOption = active =>
  'flex flex-1 cursor-pointer items-center gap-2 rounded-[10px] border-[1.5px] px-3 py-2 text-[0.8rem] font-semibold text-[#091E3E] ' +
  (active ? 'border-[#06A3DA] bg-sky-50' : 'border-slate-200 bg-white')

const SUB_OVERLAY =
  'absolute inset-0 z-10 grid animate-apptSubFade place-items-center bg-[rgba(9,30,62,.6)] p-4 backdrop-blur-[4px]'
const SUB_CARD =
  'w-full max-w-[420px] animate-apptSubSlide rounded-[20px] bg-white p-6 text-center shadow-[0_20px_50px_rgba(0,0,0,.25)]'
const SUB_ICON = 'mx-auto mb-3 grid h-[54px] w-[54px] place-items-center rounded-full text-[22px]'
const GHOST_BTN =
  'flex-1 cursor-pointer rounded-full border-[1.5px] border-slate-300 bg-white px-2.5 py-2.5 text-[0.85rem] font-bold text-slate-600 disabled:cursor-not-allowed disabled:opacity-60'
const PRIMARY_GRAD = 'bg-[linear-gradient(135deg,#06A3DA_0%,#0880A0_100%)]'

export default function AppointmentModal({ isOpen, onClose, initialType = 'Doctor' }) {
  const dispatch = useDispatch()
  const router = useRouter()

  const [todayStr] = useState(() => new Date().toISOString().split('T')[0])
  const [tomorrowStr] = useState(() => {
    const t = new Date()
    t.setDate(t.getDate() + 1)
    return t.toISOString().split('T')[0]
  })
  const [dayAfterStr] = useState(() => {
    const da = new Date()
    da.setDate(da.getDate() + 2)
    return da.toISOString().split('T')[0]
  })

  // Redux States
  const SpecializationStateData = useSelector(s => s.SpecializationStateData) || []
  const DoctorStateData = useSelector(s => s.DoctorStateData) || []
  const NurseStateData = useSelector(s => s.NurseStateData) || []
  const HospitalStateData = useSelector(s => s.HospitalStateData) || []
  const DoctorAppointmentStateData = useSelector(s => s.DoctorAppointmentStateData) || []

  const [appointeeType, setAppointeeType] = useState(initialType)
  const [appointmentMode, setAppointmentMode] = useState('Offline')
  const [selectedSlot, setSelectedSlot] = useState('09:30 AM')
  const [userdata, setUserData] = useState({ name: '', email: '', phone: '' })
  const [booking, setBooking] = useState(false)
  const [showErrors, setShowErrors] = useState(false)
  // localStorage is browser-only, so keep login status in state (SSR/hydration safe)
  const [isGuest, setIsGuest] = useState(true)

  // Sub-dialog states
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [alertModal, setAlertModal] = useState({ open: false, title: '', message: '', type: 'info' })

  const [data, setData] = useState({
    specializationId: '',
    doctor: '',
    department: '',
    nurse: '',
    date: new Date().toISOString().split('T')[0],
    paymentMode: 'Cash',
  })

  // Sync initial type & fetch fresh Redux state when opened
  useEffect(() => {
    if (isOpen) {
      if (initialType) setAppointeeType(initialType)
      setIsGuest(!localStorage.getItem('login'))
      dispatch(getSpecialization())
      dispatch(getDoctor())
      dispatch(getNurse())
      dispatch(getHospital())
      dispatch(getDoctorAppointment())
      dispatch(getNurseAppointment())
    }
  }, [isOpen, initialType, dispatch])

  // Fetch logged-in user profile
  useEffect(() => {
    if (!isOpen) return
    const userId = localStorage.getItem('userid')
    if (!userId) return;

    (async () => {
      try {
        const res = await fetch(`${BACKEND}/api/user/${userId}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            authorization: localStorage.getItem('token') || '',
          },
        })
        const result = await res.json()
        if (res.ok && (result.result === 'Done' || result.data)) {
          const u = result.data || result
          setUserData({
            name: u.name || '',
            email: u.email || '',
            phone: u.phone || '',
          })
        }
      } catch (err) {
        console.log('Error fetching user profile:', err)
      }
    })()
  }, [isOpen])

  // Active Specializations with active doctor counts
  const activeSpecializations = useMemo(() => {
    return SpecializationStateData.filter(s => s.active !== false).map(spec => {
      const count = DoctorStateData.filter(d => {
        if (!d.active) return false
        const sId = d.specialization?._id || d.specialization
        return String(sId) === String(spec._id)
      }).length
      return { ...spec, doctorCount: count }
    })
  }, [SpecializationStateData, DoctorStateData])

  // Filtered doctors
  const filteredDoctors = useMemo(() => {
    return DoctorStateData.filter(d => {
      if (d.active === false) return false
      if (!data.specializationId) return true
      const specId = d.specialization?._id || d.specialization
      return String(specId) === String(data.specializationId)
    }).map(d => {
      const specName = SpecializationStateData.find(s => String(s._id) === String(d.specialization?._id || d.specialization))?.name || d.specialization?.name || 'Specialist'
      const hospName = HospitalStateData.find(h => String(h._id) === String(d.hospital?._id || d.hospital))?.name || d.hospital?.name || 'Apollo Medical Center'
      return {
        ...d,
        resolvedSpecialization: specName,
        resolvedHospital: hospName,
      }
    })
  }, [DoctorStateData, data.specializationId, SpecializationStateData, HospitalStateData])

  // Departments extracted from NurseStateData
  const allDepartments = useMemo(() => {
    const set = new Set()
    NurseStateData.filter(n => n.active !== false).forEach(n => {
      if (n.department) set.add(n.department)
      if (Array.isArray(n.departments)) {
        n.departments.forEach(d => {
          if (typeof d === 'string') set.add(d)
          else if (d?.name) set.add(d.name)
        })
      }
      if (n.specialization) set.add(n.specialization)
    })
    return Array.from(set).map(dept => {
      const count = NurseStateData.filter(n => {
        if (n.active === false) return false
        return n.department === dept ||
          (Array.isArray(n.departments) && n.departments.some(d => (typeof d === 'string' ? d : d?.name) === dept)) ||
          n.specialization === dept
      }).length
      return { name: dept, nurseCount: count }
    })
  }, [NurseStateData])

  // Filtered nurses
  const filteredNurses = useMemo(() => {
    return NurseStateData.filter(n => {
      if (n.active === false) return false
      if (!data.department) return true
      return n.department === data.department ||
        (Array.isArray(n.departments) && n.departments.some(d => (typeof d === 'string' ? d : d?.name) === data.department)) ||
        n.specialization === data.department
    }).map(n => {
      const hospName = HospitalStateData.find(h => String(h._id) === String(n.hospital?._id || n.hospital))?.name || n.hospital?.name || 'Care Nursing Center'
      return {
        ...n,
        resolvedDepartment: n.department || n.specialization || (Array.isArray(n.departments) && n.departments[0]?.name) || 'General Care',
        resolvedHospital: hospName,
      }
    })
  }, [NurseStateData, data.department, HospitalStateData])

  const selectedDoctorObj = useMemo(() => {
    if (!data.doctor) return filteredDoctors[0] || null
    return filteredDoctors.find(d => d.name === data.doctor || d._id === data.doctor) || filteredDoctors[0] || null
  }, [data.doctor, filteredDoctors])

  const selectedNurseObj = useMemo(() => {
    if (!data.nurse) return filteredNurses[0] || null
    return filteredNurses.find(n => n.name === data.nurse || n._id === data.nurse) || filteredNurses[0] || null
  }, [data.nurse, filteredNurses])

  const activeSpecialist = appointeeType === 'Doctor' ? selectedDoctorObj : selectedNurseObj
  const feeAmount = activeSpecialist?.fees || (appointeeType === 'Doctor' ? 500 : 400)

  // Auto-select first specialization/department
  useEffect(() => {
    if (appointeeType === 'Doctor' && activeSpecializations.length > 0 && !data.specializationId) {
      setData(prev => ({ ...prev, specializationId: activeSpecializations[0]._id }))
    } else if (appointeeType === 'Nurse' && allDepartments.length > 0 && !data.department) {
      setData(prev => ({ ...prev, department: allDepartments[0].name }))
    }
  }, [appointeeType, activeSpecializations, allDepartments, data.specializationId, data.department])

  // Auto-select first specialist in list
  useEffect(() => {
    if (appointeeType === 'Doctor') {
      if (filteredDoctors.length > 0 && (!data.doctor || !filteredDoctors.some(d => d.name === data.doctor))) {
        setData(prev => ({ ...prev, doctor: filteredDoctors[0].name }))
      }
    } else {
      if (filteredNurses.length > 0 && (!data.nurse || !filteredNurses.some(n => n.name === data.nurse))) {
        setData(prev => ({ ...prev, nurse: filteredNurses[0].name }))
      }
    }
  }, [appointeeType, filteredDoctors, filteredNurses, data.doctor, data.nurse])

  const handleTypeChange = (type) => {
    setAppointeeType(type)
    setData(prev => ({
      ...prev,
      specializationId: '',
      doctor: '',
      department: '',
      nurse: '',
    }))
    setShowErrors(false)
  }

  const handleProceed = (e) => {
    e.preventDefault()

    if (!localStorage.getItem('login')) {
      setShowLoginModal(true)
      return
    }

    if (appointeeType === 'Doctor' && !selectedDoctorObj) {
      setShowErrors(true)
      setAlertModal({ open: true, title: 'Doctor Required', message: 'Please select a specialist doctor from our medical staff.', type: 'warning' })
      return
    }

    if (appointeeType === 'Nurse' && !selectedNurseObj) {
      setShowErrors(true)
      setAlertModal({ open: true, title: 'Nurse Required', message: 'Please select a nurse specialist from our care staff.', type: 'warning' })
      return
    }

    if (!data.date) {
      setShowErrors(true)
      setAlertModal({ open: true, title: 'Date Required', message: 'Please pick a preferred appointment date.', type: 'warning' })
      return
    }

    // Sitting time rule for today's offline doctor appointment
    if (appointeeType === 'Doctor' && appointmentMode === 'Offline') {
      const now = new Date()
      const isToday = data.date === todayStr
      if (isToday) {
        const currentMinutes = now.getHours() * 60 + now.getMinutes()
        const sittingMinutes = 9 * 60 + 30 // 09:30 AM
        if (currentMinutes >= sittingMinutes) {
          setAlertModal({
            open: true,
            title: "Today's Clinic Queue Closed",
            message: "In-clinic bookings for today must be scheduled before 09:30 AM. You can book for tomorrow or choose 'Live Video Consultation' for today.",
            type: 'warning',
          })
          return
        }
      }
    }

    // Duplicate slot check
    if (appointeeType === 'Doctor' && selectedDoctorObj) {
      const isBooked = DoctorAppointmentStateData.some(
        a => (a.doctor?.name === data.doctor || (a.doctor?._id || a.doctor) === selectedDoctorObj._id) &&
          (a.date ? new Date(a.date).toISOString().split('T')[0] : '') === data.date &&
          a.appointmentTime === selectedSlot
      )
      if (isBooked) {
        setAlertModal({
          open: true,
          title: 'Time Slot Occupied',
          message: `${selectedDoctorObj.name} already has a confirmed booking on ${data.date} at ${selectedSlot}. Please choose a different time slot or date.`,
          type: 'warning',
        })
        return
      }
    }

    setShowConfirmModal(true)
  }

  const handleFinalConfirm = async () => {
    setBooking(true)
    try {
      if (appointeeType === 'Doctor') {
        const res = await fetch(`${BACKEND}/api/doctor-appointment`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: localStorage.getItem('token') || '',
          },
          body: JSON.stringify({
            user: localStorage.getItem('userid'),
            doctor: selectedDoctorObj._id,
            date: data.date,
            fees: Number(selectedDoctorObj.fees || 500),
            appointmentTime: selectedSlot || selectedDoctorObj.availableTime || '09:30 AM',
            appointmentStatus: true,
            paymentStatus: 'Pending',
            paymentMode: data.paymentMode || 'Cash',
            appointmentMode: appointmentMode || 'Offline',
          }),
        })
        const json = await res.json()
        if (res.ok && (json.result === 'Done' || json.data || json._id)) {
          const newId = json?.data?._id || json?._id
          await dispatch(getDoctorAppointment())
          setBooking(false)
          setShowConfirmModal(false)
          onClose()
          router.push(`/confirmation/doctor/${newId}`)
        } else {
          throw new Error(json.reason || json.message || 'Booking request failed')
        }
      } else {
        const res = await fetch(`${BACKEND}/api/nurse-appointment`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: localStorage.getItem('token') || '',
          },
          body: JSON.stringify({
            user: localStorage.getItem('userid'),
            nurse: selectedNurseObj._id,
            date: data.date,
            fees: Number(selectedNurseObj.fees || 400),
            appointmentTime: selectedSlot || '10:00 AM',
            appointmentStatus: true,
            paymentStatus: 'Pending',
            paymentMode: data.paymentMode || 'Cash',
            serviceType: data.department || 'General Care',
          }),
        })
        const json = await res.json()
        if (res.ok && (json.result === 'Done' || json.data || json._id)) {
          const newId = json?.data?._id || json?._id
          await dispatch(getNurseAppointment())
          setBooking(false)
          setShowConfirmModal(false)
          onClose()
          router.push(`/confirmation/nurse/${newId}`)
        } else {
          throw new Error(json.reason || json.message || 'Booking request failed')
        }
      }
    } catch (err) {
      setBooking(false)
      setShowConfirmModal(false)
      setAlertModal({
        open: true,
        title: 'Booking Notice',
        message: err.message || 'Unable to schedule appointment. Please check details and try again.',
        type: 'error',
      })
    }
  }

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !booking) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, booking, onClose])

  if (!isOpen) return null

  const closeAlert = () => setAlertModal({ open: false, title: '', message: '', type: 'info' })
  const doctorCount = DoctorStateData.filter(d => d.active !== false).length
  const nurseCount = NurseStateData.filter(n => n.active !== false).length

  return (
    <div
      className="fixed inset-0 z-[99999] flex animate-apptFade items-center justify-center bg-[rgba(9,30,62,.75)] p-4 backdrop-blur-[10px]"
      onClick={() => !booking && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Book Appointment Modal"
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-[960px] animate-apptSlide flex-col overflow-hidden rounded-[26px] bg-white shadow-[0_25px_70px_rgba(9,30,62,.35),0_0_0_1px_rgba(6,163,218,.15)]"
        onClick={e => e.stopPropagation()}
      >

        {/* ══ HEADER ══ */}
        <div className="relative flex items-center justify-between bg-[linear-gradient(135deg,#091E3E_0%,#0D2C54_60%,#06A3DA_100%)] px-6 py-5 text-white">
          <div className="flex items-center gap-3.5">
            <div className="grid h-[46px] w-[46px] place-items-center rounded-[14px] bg-white/15 text-xl text-white shadow-[0_4px_15px_rgba(0,0,0,.15)] backdrop-blur-[8px]">
              <i className="fa fa-calendar-check" />
            </div>
            <div>
              <div className="mb-0.5 flex items-center gap-2">
                <span className="rounded-[20px] border border-white/30 bg-[rgba(6,163,218,.3)] px-2 py-0.5 text-[0.68rem] font-extrabold uppercase tracking-[.06em] text-white">
                  Quick Booking
                </span>
                <span className="text-[0.72rem] text-blue-300">
                  <i className="fa fa-shield-alt" /> NABH Certified
                </span>
              </div>
              <h4 className="m-0 text-xl font-extrabold tracking-[-.01em]">
                Book an <span className="text-sky-400">Appointment</span>
              </h4>
            </div>
          </div>

          <button
            type="button"
            onClick={() => !booking && onClose()}
            aria-label="Close modal"
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0 bg-white/[.12] text-base text-white transition-all duration-200 hover:rotate-90 hover:bg-red-500/85"
          >
            <i className="fa fa-times" />
          </button>
        </div>

        {/* ══ BODY (2 COLUMNS) ══ */}
        <div className="grid grid-cols-1 gap-5 overflow-y-auto px-4 py-[18px] min-[821px]:grid-cols-[1.15fr_.85fr] min-[821px]:gap-6 min-[821px]:p-6 [&::-webkit-scrollbar-thumb]:rounded-[10px] [&::-webkit-scrollbar-thumb]:bg-[rgba(6,163,218,.25)] [&::-webkit-scrollbar]:w-1.5">

          {/* ── LEFT: FORM & CONTROLS ── */}
          <div>
            {/* Type Switcher */}
            <div className="mb-[18px] flex gap-2.5">
              <button type="button" className={typeBtn(appointeeType === 'Doctor')} onClick={() => handleTypeChange('Doctor')}>
                <i className="fa fa-user-md text-lg" />
                <span>Doctor Consult ({doctorCount})</span>
              </button>
              <button type="button" className={typeBtn(appointeeType === 'Nurse')} onClick={() => handleTypeChange('Nurse')}>
                <i className="fa fa-user-nurse text-lg" />
                <span>Nurse Home Care ({nurseCount})</span>
              </button>
            </div>

            {/* Speciality / Department */}
            {appointeeType === 'Doctor' ? (
              <div className="mb-4">
                <div className="mb-1.5 flex items-center justify-between">
                  <label className={LABEL}>Medical Speciality <span className="text-red-500">*</span></label>
                  <span className="text-[0.72rem] text-slate-500">{activeSpecializations.length} specialities available</span>
                </div>
                <select
                  className={FIELD}
                  value={data.specializationId}
                  onChange={e => setData(prev => ({ ...prev, specializationId: e.target.value }))}
                >
                  <option value="">-- All Specialities ({doctorCount} Doctors) --</option>
                  {activeSpecializations.map(s => (
                    <option key={s._id} value={s._id}>
                      {s.name} {s.doctorCount > 0 ? `(${s.doctorCount} Doctors)` : ''}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="mb-4">
                <div className="mb-1.5 flex items-center justify-between">
                  <label className={LABEL}>Nursing Department <span className="text-red-500">*</span></label>
                  <span className="text-[0.72rem] text-slate-500">{allDepartments.length} departments available</span>
                </div>
                <select
                  className={FIELD}
                  value={data.department}
                  onChange={e => setData(prev => ({ ...prev, department: e.target.value }))}
                >
                  <option value="">-- All Departments ({nurseCount} Nurses) --</option>
                  {allDepartments.map((dept, i) => (
                    <option key={i} value={dept.name}>
                      {dept.name} {dept.nurseCount > 0 ? `(${dept.nurseCount} Nurses)` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Specialist selection */}
            <div className="mb-4">
              <div className="mb-1.5 flex items-center justify-between">
                <label className={LABEL}>
                  {appointeeType === 'Doctor' ? 'Select Doctor' : 'Select Nurse'} <span className="text-red-500">*</span>
                </label>
                <span className="text-[0.72rem] font-semibold text-[#06A3DA]">
                  {appointeeType === 'Doctor' ? `${filteredDoctors.length} available` : `${filteredNurses.length} available`}
                </span>
              </div>
              {appointeeType === 'Doctor' ? (
                <select className={FIELD} value={data.doctor} onChange={e => setData(prev => ({ ...prev, doctor: e.target.value }))}>
                  <option value="">-- Select a Doctor --</option>
                  {filteredDoctors.map(doc => (
                    <option key={doc._id} value={doc.name}>
                      Dr. {doc.name} — ₹{doc.fees || 500} ({doc.resolvedSpecialization} • {doc.resolvedHospital})
                    </option>
                  ))}
                </select>
              ) : (
                <select className={FIELD} value={data.nurse} onChange={e => setData(prev => ({ ...prev, nurse: e.target.value }))}>
                  <option value="">-- Select a Nurse --</option>
                  {filteredNurses.map(nurse => (
                    <option key={nurse._id} value={nurse.name}>
                      {nurse.name} — ₹{nurse.fees || 400} ({nurse.resolvedDepartment} • {nurse.resolvedHospital})
                    </option>
                  ))}
                </select>
              )}
              {showErrors && !data.doctor && appointeeType === 'Doctor' && (
                <p className="mt-1 text-xs text-red-500">Please select a doctor.</p>
              )}
              {showErrors && !data.nurse && appointeeType === 'Nurse' && (
                <p className="mt-1 text-xs text-red-500">Please select a nurse.</p>
              )}
            </div>

            {/* Consultation Mode */}
            <div className="mb-4">
              <label className={LABEL + ' mb-1.5 block'}>Consultation Mode</label>
              <div className="flex gap-2">
                <div className={modeCard(appointmentMode === 'Offline')} onClick={() => setAppointmentMode('Offline')}>
                  <i className="fa fa-hospital mb-1 block text-base text-[#06A3DA]" />
                  <div className="text-[0.78rem] font-bold text-[#091E3E]">In-Clinic</div>
                  <div className="text-[0.68rem] text-slate-500">Physical Visit</div>
                </div>
                <div className={modeCard(appointmentMode === 'Online')} onClick={() => setAppointmentMode('Online')}>
                  <i className="fa fa-video mb-1 block text-base text-violet-600" />
                  <div className="text-[0.78rem] font-bold text-[#091E3E]">Live Video</div>
                  <div className="text-[0.68rem] text-slate-500">HD Telehealth</div>
                </div>
                <div className={modeCard(appointmentMode === 'Chat')} onClick={() => setAppointmentMode('Chat')}>
                  <i className="fa fa-comments mb-1 block text-base text-emerald-600" />
                  <div className="text-[0.78rem] font-bold text-[#091E3E]">Chat Consult</div>
                  <div className="text-[0.68rem] text-slate-500">Text &amp; Reports</div>
                </div>
              </div>
            </div>

            {/* Date */}
            <div className="mb-4">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label className={LABEL}>Appointment Date <span className="text-red-500">*</span></label>
                <div className="flex gap-1.5">
                  <button type="button" className={quickDate(data.date === todayStr)} onClick={() => setData(prev => ({ ...prev, date: todayStr }))}>Today</button>
                  <button type="button" className={quickDate(data.date === tomorrowStr)} onClick={() => setData(prev => ({ ...prev, date: tomorrowStr }))}>Tomorrow</button>
                  <button type="button" className={quickDate(data.date === dayAfterStr)} onClick={() => setData(prev => ({ ...prev, date: dayAfterStr }))}>+2 Days</button>
                </div>
              </div>
              <input
                type="date"
                min={todayStr}
                className={FIELD}
                value={data.date}
                onChange={e => setData(prev => ({ ...prev, date: e.target.value }))}
              />
            </div>

            {/* Time slots */}
            <div className="mb-4">
              <label className={LABEL + ' mb-1.5 block'}>Preferred Time Slot</label>
              <div className="flex flex-wrap gap-1.5">
                {TIME_SLOTS.map(slot => (
                  <button key={slot} type="button" className={slotChip(selectedSlot === slot)} onClick={() => setSelectedSlot(slot)}>
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Payment */}
            <div className="mb-2.5">
              <label className={LABEL + ' mb-1.5 block'}>Payment Preference</label>
              <div className="flex gap-2.5">
                <label className={payOption(data.paymentMode === 'Cash')}>
                  <input
                    type="radio" name="paymentMode" value="Cash"
                    checked={data.paymentMode === 'Cash'}
                    onChange={() => setData(prev => ({ ...prev, paymentMode: 'Cash' }))}
                    className="accent-[#06A3DA]"
                  />
                  <span>Pay at Clinic (Cash)</span>
                </label>
                <label className={payOption(data.paymentMode === 'Net Banking')}>
                  <input
                    type="radio" name="paymentMode" value="Net Banking"
                    checked={data.paymentMode === 'Net Banking'}
                    onChange={() => setData(prev => ({ ...prev, paymentMode: 'Net Banking' }))}
                    className="accent-[#06A3DA]"
                  />
                  <span>UPI / Online Banking</span>
                </label>
              </div>
            </div>
          </div>

          {/* ── RIGHT: LIVE SUMMARY & SUBMIT ── */}
          <div className="flex flex-col gap-3.5">

            {/* Specialist profile card */}
            <div className="rounded-[18px] border border-slate-200 bg-[linear-gradient(135deg,#f8fafc_0%,#f0fdf4_100%)] p-4">
              <div className="mb-3 flex items-center gap-3">
                <div
                  className={
                    'grid h-[52px] w-[52px] shrink-0 place-items-center rounded-[14px] text-[22px] text-white shadow-[0_4px_12px_rgba(6,163,218,.25)] ' +
                    (appointeeType === 'Doctor' ? 'bg-[#06A3DA]' : 'bg-emerald-600')
                  }
                >
                  <i className={`fa ${appointeeType === 'Doctor' ? 'fa-user-md' : 'fa-user-nurse'}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="mb-[3px] inline-block rounded-[10px] bg-sky-100 px-2 py-0.5 text-[0.68rem] font-bold text-sky-700">
                    {appointeeType} Consultation
                  </span>
                  <h6 className="m-0 truncate text-[0.95rem] font-extrabold text-[#091E3E]">
                    {activeSpecialist?.name
                      ? (appointeeType === 'Doctor' ? `Dr. ${activeSpecialist.name}` : activeSpecialist.name)
                      : `Select a ${appointeeType}`}
                  </h6>
                  <div className="mt-0.5 text-[0.72rem] text-slate-500">
                    {appointeeType === 'Doctor'
                      ? (activeSpecialist?.resolvedSpecialization || 'Verified Specialist')
                      : (activeSpecialist?.resolvedDepartment || 'Certified Home Care Nurse')}
                  </div>
                  {activeSpecialist?.resolvedHospital && (
                    <div className="mt-0.5 text-[0.7rem] text-sky-600">
                      <i className="fa fa-hospital" /> {activeSpecialist.resolvedHospital}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 border-t border-black/[.06] pt-2.5 text-[0.72rem] text-slate-600">
                <div><i className="fa fa-star text-yellow-500" /> 4.9 (Verified)</div>
                <div>•</div>
                <div>{activeSpecialist?.experience ? `${activeSpecialist.experience} yrs exp` : 'Experienced'}</div>
                <div>•</div>
                <div><i className="fa fa-check-circle text-emerald-500" /> Active</div>
              </div>
            </div>

            {/* Booking summary */}
            <div className="rounded-2xl border-[1.5px] border-slate-200 bg-white p-3.5">
              <div className="mb-2.5 text-[0.78rem] font-extrabold uppercase tracking-[.04em] text-[#091E3E]">Booking Details</div>

              <div className={ROW}>
                <span className="text-slate-500">Date:</span>
                <strong className="text-[#091E3E]">
                  {data.date
                    ? new Date(data.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
                    : '—'}
                </strong>
              </div>
              <div className={ROW}>
                <span className="text-slate-500">Time Slot:</span>
                <strong className="text-[#06A3DA]">{selectedSlot}</strong>
              </div>
              <div className={ROW}>
                <span className="text-slate-500">Mode:</span>
                <strong className="text-[#091E3E]">{appointmentMode}</strong>
              </div>
              <div className={ROW}>
                <span className="text-slate-500">Patient:</span>
                <strong className="text-[#091E3E]">{userdata.name || (isGuest ? 'Guest (Login needed)' : 'Patient')}</strong>
              </div>

              <div className="mt-2.5 border-t border-dashed border-slate-300 pt-2.5">
                <div className="mb-1 flex justify-between text-[0.8rem]">
                  <span className="text-slate-500">Consultation Fee:</span>
                  <strong className="text-[#091E3E]">₹{feeAmount}</strong>
                </div>
                <div className={ROW}>
                  <span className="text-slate-500">Platform Booking Fee:</span>
                  <span className="font-bold text-emerald-500">FREE</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-[0.95rem] font-extrabold">
                  <span className="text-[#091E3E]">Total Payable:</span>
                  <span className="text-red-500">₹{feeAmount}</span>
                </div>
              </div>
            </div>

            {/* Guest warning */}
            {isGuest && (
              <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                <span><i className="fa fa-info-circle" /> Sign in required to confirm</span>
                <button
                  type="button"
                  onClick={() => { onClose(); router.push('/login') }}
                  className="cursor-pointer rounded-md border-0 bg-amber-600 px-2 py-[3px] text-[0.7rem] font-bold text-white"
                >
                  Login
                </button>
              </div>
            )}

            {/* Submit */}
            <button
              type="button"
              onClick={handleProceed}
              className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 ${PRIMARY_GRAD} p-3.5 text-[0.95rem] font-extrabold text-white shadow-[0_8px_25px_rgba(6,163,218,.35)] transition-all duration-200 hover:-translate-y-px`}
            >
              <i className="fa fa-calendar-check" />
              <span>Proceed to Book</span>
            </button>

            <div className="text-center text-[0.7rem] text-slate-500">
              <i className="fa fa-lock" /> 100% Secure • Instant SMS Confirmation
            </div>
          </div>
        </div>

        {/* ══ SUBMODAL: CONFIRMATION SUMMARY ══ */}
        {showConfirmModal && (
          <div className={SUB_OVERLAY} onClick={() => !booking && setShowConfirmModal(false)}>
            <div className={SUB_CARD} onClick={e => e.stopPropagation()}>
              <div className={`${SUB_ICON} bg-sky-100 text-sky-600 text-2xl`}>
                <i className="fa fa-clipboard-check" />
              </div>
              <h5 className="m-0 mb-1.5 text-base font-extrabold text-[#091E3E]">Confirm Appointment</h5>
              <p className="m-0 mb-4 text-[0.8rem] text-slate-500">
                Please review your scheduled visit details before final submission.
              </p>

              <div className="mb-[18px] rounded-[14px] border border-slate-200 bg-slate-50 p-3 text-left text-[0.8rem]">
                <div className={ROW}>
                  <span className="text-slate-500">Specialist:</span>
                  <strong className="text-[#091E3E]">{appointeeType === 'Doctor' ? `Dr. ${selectedDoctorObj?.name}` : selectedNurseObj?.name}</strong>
                </div>
                <div className={ROW}>
                  <span className="text-slate-500">Date &amp; Slot:</span>
                  <strong className="text-[#06A3DA]">{data.date} ({selectedSlot})</strong>
                </div>
                <div className={ROW}>
                  <span className="text-slate-500">Mode:</span>
                  <strong className="text-[#091E3E]">{appointmentMode}</strong>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-1.5">
                  <span className="font-bold text-slate-500">Total Fee:</span>
                  <strong className="text-[0.9rem] text-red-500">₹{feeAmount}</strong>
                </div>
              </div>

              <div className="flex gap-2.5">
                <button type="button" disabled={booking} onClick={() => setShowConfirmModal(false)} className={GHOST_BTN}>
                  Back
                </button>
                <button
                  type="button"
                  disabled={booking}
                  onClick={handleFinalConfirm}
                  className={`flex flex-[1.4] cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 ${PRIMARY_GRAD} px-2.5 py-2.5 text-[0.85rem] font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-70`}
                >
                  {booking ? (
                    <>
                      <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Scheduling...
                    </>
                  ) : (
                    <>
                      <i className="fa fa-check-circle" /> Confirm &amp; Book
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ══ SUBMODAL: LOGIN REQUIRED ══ */}
        {showLoginModal && (
          <div className={SUB_OVERLAY} onClick={() => setShowLoginModal(false)}>
            <div className={SUB_CARD} onClick={e => e.stopPropagation()}>
              <div className={`${SUB_ICON} bg-amber-100 text-amber-600`}>
                <i className="fa fa-user-lock" />
              </div>
              <h5 className="m-0 mb-1.5 text-base font-extrabold text-[#091E3E]">Sign In Required</h5>
              <p className="m-0 mb-[18px] text-[0.82rem] text-slate-500">
                Please sign in to your patient account to confirm and track your medical appointment.
              </p>
              <div className="flex gap-2.5">
                <button type="button" onClick={() => setShowLoginModal(false)} className={GHOST_BTN}>
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => { setShowLoginModal(false); onClose(); router.push('/login') }}
                  className="flex-[1.2] cursor-pointer rounded-full border-0 bg-[#06A3DA] px-2.5 py-2.5 text-[0.85rem] font-extrabold text-white"
                >
                  Sign In Now
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ══ SUBMODAL: ALERT / ERROR ══ */}
        {alertModal.open && (
          <div className={SUB_OVERLAY} onClick={closeAlert}>
            <div className={SUB_CARD} onClick={e => e.stopPropagation()}>
              <div className={`${SUB_ICON} ${alertModal.type === 'error' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                <i className={`fa ${alertModal.type === 'error' ? 'fa-exclamation-triangle' : 'fa-info-circle'}`} />
              </div>
              <h5 className="m-0 mb-1.5 text-base font-extrabold text-[#091E3E]">{alertModal.title || 'Notice'}</h5>
              <p className="m-0 mb-[18px] text-[0.82rem] text-slate-500">{alertModal.message}</p>
              <button
                type="button"
                onClick={closeAlert}
                className="w-full cursor-pointer rounded-full border-0 bg-[#091E3E] px-2.5 py-2.5 text-[0.85rem] font-extrabold text-white"
              >
                Got It
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}