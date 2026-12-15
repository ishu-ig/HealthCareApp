'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { getDoctorAppointment } from '@/Redux/ActionCreators/DoctorAppointmentActionCreators';
import { getNurseAppointment } from '@/Redux/ActionCreators/NurseAppointmentActionCreators';
import { getMedicineCheckout } from '@/Redux/ActionCreators/MedicineCheckoutActionCreators';
import { getLabtestCheckout } from '@/Redux/ActionCreators/LabtestCheckoutActionCreators';
import axios from 'axios';
import {
  User,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Mail,
  Edit2,
  CheckCircle2,
  AlertCircle,
  FileText,
  Pill,
  FlaskConical,
  Stethoscope,
  HeartPulse,
  Shield,
  Layers,
  ShoppingBag,
  Video,
  LogOut,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';

function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();

  const tabParam = searchParams.get('tab') || 'profile';
  const [selectedTab, setSelectedTab] = useState('');
  const activeTab = selectedTab || tabParam;

  const [userId] = useState(() => (typeof window !== 'undefined' ? localStorage.getItem('userid') : null));
  const [token] = useState(() => (typeof window !== 'undefined' ? localStorage.getItem('token') : null));
  const [userProfile, setUserProfile] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pin: '',
    bloodGroup: 'O+',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Redux store selectors
  const doctorAppointments = useSelector((state) => state.DoctorAppointmentStateData || []);
  const nurseAppointments = useSelector((state) => state.NurseAppointmentStateData || []);
  const medicineOrders = useSelector((state) => state.MedicineCheckoutStateData || []);
  const labtestOrders = useSelector((state) => state.LabtestCheckoutStateData || []);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_SERVER || 'http://localhost:8000';

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const uid = localStorage.getItem('userid');
      const tkn = localStorage.getItem('token');
      const storedName = localStorage.getItem('name') || '';

      if (uid) {
        axios
          .get(`${backendUrl}/api/user/${uid}`, {
            headers: tkn ? { authorization: tkn } : {},
          })
          .then((res) => {
            if (res.data?.data) {
              setUserProfile((prev) => ({
                ...prev,
                ...res.data.data,
              }));
            }
          })
          .catch(() => {
            // Fallback to local storage values if API fails
            setUserProfile((prev) => ({
              ...prev,
              name: storedName || 'Registered Patient',
              email: localStorage.getItem('email') || 'patient@healthcareplus.com',
              phone: localStorage.getItem('phone') || '+91 9876543210',
            }));
          });
      } else {
        queueMicrotask(() => {
          setUserProfile((prev) => ({
            ...prev,
            name: storedName || 'Guest Patient',
          }));
        });
      }

      // Fetch Redux lists
      dispatch(getDoctorAppointment());
      dispatch(getNurseAppointment());
      dispatch(getMedicineCheckout());
      dispatch(getLabtestCheckout());
    }
  }, [dispatch, backendUrl]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setUserProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!userId) {
      alert('Please log in to save your profile.');
      return;
    }

    try {
      await axios.put(`${backendUrl}/api/user/${userId}`, userProfile, {
        headers: token ? { authorization: token } : {},
      });
      if (typeof window !== 'undefined' && userProfile.name) {
        localStorage.setItem('name', userProfile.name);
      }
      setIsEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch {
      alert('Could not update profile on the server. Please check your connection.');
    }
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.clear();
      router.push('/');
      window.location.reload();
    }
  };

  // Filter records for current user
  const myDoctorApps = Array.isArray(doctorAppointments)
    ? doctorAppointments.filter((item) => !userId || item?.user === userId || item?.user?._id === userId)
    : [];

  const myNurseApps = Array.isArray(nurseAppointments)
    ? nurseAppointments.filter((item) => !userId || item?.user === userId || item?.user?._id === userId)
    : [];

  const myMedOrders = Array.isArray(medicineOrders)
    ? medicineOrders.filter((item) => !userId || item?.user === userId || item?.user?._id === userId)
    : [];

  const myLabOrders = Array.isArray(labtestOrders)
    ? labtestOrders.filter((item) => !userId || item?.user === userId || item?.user?._id === userId)
    : [];

  const TABS = [
    { key: 'profile', label: 'My Profile', icon: User, count: null },
    { key: 'DoctorAppointment', label: 'Doctor Appointments', icon: Stethoscope, count: myDoctorApps.length },
    { key: 'NurseAppointment', label: 'Home Nursing', icon: HeartPulse, count: myNurseApps.length },
    { key: 'MedicineOrder', label: 'Pharmacy Orders', icon: Pill, count: myMedOrders.length },
    { key: 'LabtestOrder', label: 'Lab Bookings', icon: FlaskConical, count: myLabOrders.length },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Summary Header */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#06A3DA] to-sky-400 text-white flex items-center justify-center text-2xl font-black shadow-md shadow-sky-500/20">
              {userProfile.name ? userProfile.name.charAt(0).toUpperCase() : 'P'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900">{userProfile.name || 'Patient Portal'}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Active Patient
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-0.5">
                {userProfile.email || 'Welcome to your unified clinical healthcare portal'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/video-consultation"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 text-xs font-bold border border-purple-200 transition"
            >
              <Video className="w-4 h-4" />
              Tele-Consult
            </Link>
            <Link
              href="/doctors"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 text-xs font-bold border border-sky-200 transition"
            >
              <Calendar className="w-4 h-4" />
              Book Doctor
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 text-xs font-bold border border-slate-200 hover:border-rose-200 transition"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-none border-b border-slate-200">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setSelectedTab(tab.key)}
                className={`inline-flex items-center gap-2 px-4 py-3 rounded-t-xl text-sm font-bold whitespace-nowrap transition-all border-b-2 ${
                  isActive
                    ? 'border-[#06A3DA] text-[#06A3DA] bg-white shadow-sm'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      isActive ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200/80 min-h-[400px]">
          {/* TAB 1: PROFILE */}
          {activeTab === 'profile' && (
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Personal Health Profile</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Manage patient identifiers, address and emergency data</p>
                </div>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 text-xs font-bold border border-sky-200 transition"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Edit Profile
                  </button>
                )}
              </div>

              {saveSuccess && (
                <div className="p-3.5 mb-6 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-800 text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Profile updated successfully!</span>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Patient Full Name</label>
                    <input
                      type="text"
                      name="name"
                      disabled={!isEditing}
                      value={userProfile.name || ''}
                      onChange={handleProfileChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm disabled:bg-slate-50 disabled:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-100"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      disabled={!isEditing}
                      value={userProfile.email || ''}
                      onChange={handleProfileChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm disabled:bg-slate-50 disabled:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-100"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      disabled={!isEditing}
                      value={userProfile.phone || ''}
                      onChange={handleProfileChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm disabled:bg-slate-50 disabled:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-100"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
                    <select
                      name="bloodGroup"
                      disabled={!isEditing}
                      value={userProfile.bloodGroup || 'O+'}
                      onChange={handleProfileChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm disabled:bg-slate-50 disabled:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-100 bg-white"
                    >
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Residential Street Address</label>
                    <input
                      type="text"
                      name="address"
                      disabled={!isEditing}
                      value={userProfile.address || ''}
                      onChange={handleProfileChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm disabled:bg-slate-50 disabled:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-100"
                      placeholder="Apartment, building, and street name"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                    <input
                      type="text"
                      name="city"
                      disabled={!isEditing}
                      value={userProfile.city || ''}
                      onChange={handleProfileChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm disabled:bg-slate-50 disabled:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-100"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Postal PIN Code</label>
                    <input
                      type="text"
                      name="pin"
                      disabled={!isEditing}
                      value={userProfile.pin || ''}
                      onChange={handleProfileChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm disabled:bg-slate-50 disabled:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-100"
                    />
                  </div>
                </div>

                {isEditing && (
                  <div className="flex items-center gap-3 pt-3">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-[#06A3DA] hover:bg-[#0484B8] text-white font-bold text-sm shadow transition"
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </form>
            </div>
          )}

          {/* TAB 2: DOCTOR APPOINTMENTS */}
          {activeTab === 'DoctorAppointment' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="text-xl font-bold text-slate-900">Doctor Consultations & Appointments</h2>
                <Link
                  href="/doctors"
                  className="text-xs font-bold text-sky-600 hover:underline flex items-center gap-1"
                >
                  Book New Appointment <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {myDoctorApps.length === 0 ? (
                <div className="text-center py-12">
                  <Stethoscope className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-base font-bold text-slate-700">No Doctor Appointments Scheduled</h3>
                  <p className="text-xs text-slate-400 mt-1 mb-4">Book with verified specialist physicians today.</p>
                  <Link
                    href="/doctors"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#06A3DA] text-white text-xs font-bold hover:bg-[#0484B8] transition"
                  >
                    Browse Doctors
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myDoctorApps.map((app, idx) => (
                    <div
                      key={app._id || idx}
                      className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:shadow-md transition"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <span className="text-xs font-bold text-sky-600 uppercase tracking-wider">
                            {app?.doctor?.specialization?.name || 'General Physician'}
                          </span>
                          <h4 className="text-base font-bold text-slate-900 mt-0.5">
                            {app?.doctor?.name || 'Dr. Specialist Consultant'}
                          </h4>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-800">
                          {app?.status || 'Scheduled'}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-600 my-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>Date: {app?.date ? new Date(app.date).toLocaleDateString() : 'Upcoming'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>Slot: {app?.time || '10:00 AM - 10:30 AM'}</span>
                        </div>
                        {app?.hospital && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>Clinic: {app?.hospital?.name || 'Healthcare Main Hospital'}</span>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">
                          Fee: ₹{app?.amount || app?.doctor?.fee || 500}
                        </span>
                        <Link
                          href="/video-consultation"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 hover:text-purple-800 bg-purple-50 px-3 py-1.5 rounded-lg border border-purple-200"
                        >
                          <Video className="w-3.5 h-3.5" />
                          Join Call
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: NURSE APPOINTMENTS */}
          {activeTab === 'NurseAppointment' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="text-xl font-bold text-slate-900">Home Nursing & Care Visits</h2>
                <Link
                  href="/nurses"
                  className="text-xs font-bold text-teal-600 hover:underline flex items-center gap-1"
                >
                  Book Home Care Nurse <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {myNurseApps.length === 0 ? (
                <div className="text-center py-12">
                  <HeartPulse className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-base font-bold text-slate-700">No Home Care Bookings Yet</h3>
                  <p className="text-xs text-slate-400 mt-1 mb-4">
                    Book certified nurses for post-operative recovery, injections, and elderly assistance.
                  </p>
                  <Link
                    href="/nurses"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 transition"
                  >
                    Explore Nurses
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myNurseApps.map((nurseApp, idx) => (
                    <div
                      key={nurseApp._id || idx}
                      className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:shadow-md transition"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">
                            {nurseApp?.nurse?.specialization || 'Clinical Care Attendant'}
                          </span>
                          <h4 className="text-base font-bold text-slate-900 mt-0.5">
                            {nurseApp?.nurse?.name || 'Verified Attendant'}
                          </h4>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
                          {nurseApp?.status || 'Confirmed'}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-600 my-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            Visit Date:{' '}
                            {nurseApp?.date ? new Date(nurseApp.date).toLocaleDateString() : 'Scheduled'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>Shift: {nurseApp?.shift || 'Full Day (8 Hours)'}</span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800">Total: ₹{nurseApp?.total || 1200}</span>
                        <span className="text-slate-500">Service: Home Visit</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: MEDICINE ORDERS */}
          {activeTab === 'MedicineOrder' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="text-xl font-bold text-slate-900">Pharmacy & Prescription Orders</h2>
                <Link
                  href="/medicine"
                  className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1"
                >
                  Order Medicines <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {myMedOrders.length === 0 ? (
                <div className="text-center py-12">
                  <Pill className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-base font-bold text-slate-700">No Pharmacy Orders Placed</h3>
                  <p className="text-xs text-slate-400 mt-1 mb-4">
                    Explore generic and brand medicines with doorstep delivery.
                  </p>
                  <Link
                    href="/medicine"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
                  >
                    Go to Pharmacy Store
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {myMedOrders.map((ord, idx) => (
                    <div
                      key={ord._id || idx}
                      className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-slate-400">
                            #{ord?._id ? ord._id.slice(-8) : `MED-${idx + 101}`}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                            {ord?.orderStatus || 'Processing'}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mt-1">
                          {ord?.medicines?.length
                            ? `${ord.medicines.length} Medicine Item(s)`
                            : 'Healthcare Pharmacy Package'}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Ordered on {ord?.createdAt ? new Date(ord.createdAt).toLocaleDateString() : 'Recent'}
                        </p>
                      </div>

                      <div className="text-right sm:self-center">
                        <div className="text-base font-black text-slate-900">₹{ord?.total || 450}</div>
                        <span className="text-xs text-emerald-600 font-semibold">
                          Payment: {ord?.paymentStatus || 'Completed'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: LAB TEST BOOKINGS */}
          {activeTab === 'LabtestOrder' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="text-xl font-bold text-slate-900">Diagnostic Pathology & Lab Bookings</h2>
                <Link
                  href="/lab"
                  className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  Book New Test <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {myLabOrders.length === 0 ? (
                <div className="text-center py-12">
                  <FlaskConical className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-base font-bold text-slate-700">No Lab Tests Booked</h3>
                  <p className="text-xs text-slate-400 mt-1 mb-4">
                    Book certified health checkups with free home sample collection.
                  </p>
                  <Link
                    href="/lab"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition"
                  >
                    View Diagnostic Packages
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {myLabOrders.map((labOrd, idx) => (
                    <div
                      key={labOrd._id || idx}
                      className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-slate-400">
                            #{labOrd?._id ? labOrd._id.slice(-8) : `LAB-${idx + 101}`}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                            {labOrd?.bookingStatus || 'Sample Scheduled'}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mt-1">
                          Diagnostic Pathology Screening
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Collection Slot:{' '}
                          {labOrd?.slotDate ? new Date(labOrd.slotDate).toLocaleDateString() : 'Confirmed Slot'}
                        </p>
                      </div>

                      <div className="text-right sm:self-center">
                        <div className="text-base font-black text-slate-900">₹{labOrd?.total || 799}</div>
                        <span className="text-xs text-blue-600 font-semibold">Home Collection Free</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
          <div className="w-8 h-8 border-4 border-[#06A3DA] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
