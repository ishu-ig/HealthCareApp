'use client';

import React, { useState } from 'react';
import {
  Droplet,
  HeartPulse,
  Search,
  MapPin,
  Phone,
  ShieldCheck,
  AlertTriangle,
  Users,
  CheckCircle2,
  Calendar,
  Send,
  Building,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';

const BLOOD_INVENTORY = [
  { group: 'O+', units: 28, urgency: 'Sufficient', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { group: 'O-', units: 4, urgency: 'Critical Low', color: 'text-rose-700 bg-rose-50 border-rose-200' },
  { group: 'A+', units: 22, urgency: 'Sufficient', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { group: 'A-', units: 6, urgency: 'Moderate', color: 'text-amber-700 bg-amber-50 border-amber-200' },
  { group: 'B+', units: 31, urgency: 'Sufficient', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { group: 'B-', units: 5, urgency: 'Critical Low', color: 'text-rose-700 bg-rose-50 border-rose-200' },
  { group: 'AB+', units: 18, urgency: 'Sufficient', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { group: 'AB-', units: 3, urgency: 'Critical Low', color: 'text-rose-700 bg-rose-50 border-rose-200' },
];

const DONORS_LIST = [
  { name: 'Dr. Vikram Malhotra', group: 'O+', city: 'Noida, Sector 62', lastDonated: '4 months ago', verified: true, phone: '+91 98110-XXXXX' },
  { name: 'Ananya Deshmukh', group: 'A+', city: 'South Delhi', lastDonated: '6 months ago', verified: true, phone: '+91 98711-XXXXX' },
  { name: 'Rohan Mehra', group: 'B+', city: 'Gurugram, Cyber City', lastDonated: '3 months ago', verified: true, phone: '+91 99100-XXXXX' },
  { name: 'Pooja Iyer', group: 'O-', city: 'Noida, Sector 18', lastDonated: '5 months ago', verified: true, phone: '+91 98105-XXXXX' },
  { name: 'Manish Verma', group: 'AB+', city: 'East Delhi', lastDonated: '2 months ago', verified: true, phone: '+91 98200-XXXXX' },
  { name: 'Simran Kaur', group: 'A-', city: 'Faridabad', lastDonated: '7 months ago', verified: true, phone: '+91 98765-XXXXX' },
];

export default function BloodBankPage() {
  const [selectedGroup, setSelectedGroup] = useState('All');
  const [searchCity, setSearchCity] = useState('');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showDonorModal, setShowDonorModal] = useState(false);
  const [reqSuccess, setReqSuccess] = useState(false);
  const [donorSuccess, setDonorSuccess] = useState(false);

  const [reqForm, setReqForm] = useState({
    patientName: '',
    bloodGroup: 'O+',
    units: 1,
    hospitalName: '',
    phone: '',
  });

  const [donorForm, setDonorForm] = useState({
    donorName: '',
    bloodGroup: 'O+',
    age: '',
    city: '',
    phone: '',
  });

  const handleRequestSubmit = (e) => {
    e.preventDefault();
    setReqSuccess(true);
    setTimeout(() => {
      setReqSuccess(false);
      setShowRequestModal(false);
      setReqForm({ patientName: '', bloodGroup: 'O+', units: 1, hospitalName: '', phone: '' });
    }, 2500);
  };

  const handleDonorSubmit = (e) => {
    e.preventDefault();
    setDonorSuccess(true);
    setTimeout(() => {
      setDonorSuccess(false);
      setShowDonorModal(false);
      setDonorForm({ donorName: '', bloodGroup: 'O+', age: '', city: '', phone: '' });
    }, 2500);
  };

  const filteredDonors = DONORS_LIST.filter((d) => {
    const matchGroup = selectedGroup === 'All' || d.group === selectedGroup;
    const matchCity = !searchCity || d.city.toLowerCase().includes(searchCity.toLowerCase());
    return matchGroup && matchCity;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-rose-700 via-red-600 to-rose-800 rounded-3xl p-6 sm:p-10 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-3xl space-y-3 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-wider text-rose-100">
              <Droplet className="w-3.5 h-3.5 fill-current" />
              National Blood Transfusion Network
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
              Emergency Blood Bank & Voluntary Donor Registry
            </h1>
            <p className="text-sm sm:text-base text-rose-100">
              Instant matching for emergency transfusions, plasma, and platelets. 100% NABH certified,
              leukodepleted, and tested units available 24/7.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowRequestModal(true)}
                className="px-6 py-3 rounded-xl bg-white text-rose-700 hover:bg-rose-50 font-bold text-sm shadow-lg transition"
              >
                Request Urgent Blood Unit
              </button>
              <button
                onClick={() => setShowDonorModal(true)}
                className="px-6 py-3 rounded-xl bg-rose-900/60 hover:bg-rose-900/80 text-white font-bold text-sm border border-rose-300/30 transition flex items-center gap-2"
              >
                <HeartPulse className="w-4 h-4" />
                Register as Voluntary Donor
              </button>
            </div>
          </div>
        </div>

        {/* Quick Navigation Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { href: '/find-blood', title: 'Find Blood', desc: 'Search stock by group & city', icon: Search, cls: 'bg-rose-50 text-rose-600' },
            { href: '/donate-blood', title: 'Donate Blood', desc: 'Register & view camps', icon: HeartPulse, cls: 'bg-emerald-50 text-emerald-600' },
            { href: '/request-blood', title: 'Request Blood', desc: '24/7 urgent unit dispatch', icon: Droplet, cls: 'bg-red-50 text-red-600' },
            { href: '/blood-banks', title: 'Blood Banks', desc: 'Verified transfusion centers', icon: Building, cls: 'bg-sky-50 text-sky-600' },
          ].map(({ href, title, desc, icon: Icon, cls }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 no-underline shadow-xs transition hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-md"
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cls}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <strong className="block text-sm font-extrabold text-slate-900 truncate">{title}</strong>
                <span className="block text-[11px] text-slate-500 truncate">{desc}</span>
              </div>
            </Link>
          ))}
        </div>

        {/* Live Inventory Status */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Droplet className="w-5 h-5 text-rose-600" />
                Live Blood Stock Inventory
              </h2>
              <p className="text-xs text-slate-500">Real-time units stored at Central Medical Cold Storage</p>
            </div>
            <span className="text-xs font-semibold text-slate-500">Updated 5 mins ago</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {BLOOD_INVENTORY.map((item) => (
              <div
                key={item.group}
                className={`p-3.5 rounded-xl border text-center transition hover:shadow-sm ${item.color}`}
              >
                <span className="text-2xl font-black block">{item.group}</span>
                <span className="text-xs font-bold block mt-1">{item.units} Units</span>
                <span className="text-[10px] font-semibold opacity-90 block mt-0.5">{item.urgency}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Donor Directory & Search */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-rose-600" />
                Active Voluntary Donors Directory
              </h2>
              <p className="text-xs text-slate-500">
                Contact registered life-savers ready for direct emergency donation.
              </p>
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-200"
              >
                <option value="All">All Blood Groups</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>

              <div className="relative">
                <input
                  type="text"
                  placeholder="Filter by city..."
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  className="px-3.5 py-2 pl-8 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-rose-200 w-44"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>
            </div>
          </div>

          {/* Donors Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDonors.map((donor, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:shadow-md transition space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 font-black text-sm flex items-center justify-center">
                      {donor.group}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{donor.name}</h4>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{donor.city}</span>
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    Verified
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                  <span className="text-slate-500 text-[11px]">Last Donated: {donor.lastDonated}</span>
                  <a
                    href="tel:+919875643210"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-xs transition"
                  >
                    <Phone className="w-3 h-3" />
                    Call Donor
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Request Modal */}
        {showRequestModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative">
              <h3 className="text-xl font-bold text-slate-900 mb-1">Emergency Blood Request</h3>
              <p className="text-xs text-slate-500 mb-5">
                Our emergency response coordinator will verify hospital prescription and dispatch units.
              </p>

              {reqSuccess ? (
                <div className="p-6 text-center bg-emerald-50 rounded-2xl border border-emerald-200">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                  <h4 className="font-bold text-emerald-900">Request Registered Immediately!</h4>
                  <p className="text-xs text-emerald-700 mt-1">
                    Emergency Blood Coordinator is contacting you right away.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleRequestSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Patient Name</label>
                    <input
                      type="text"
                      required
                      value={reqForm.patientName}
                      onChange={(e) => setReqForm({ ...reqForm, patientName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                      placeholder="Full name of patient"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
                      <select
                        value={reqForm.bloodGroup}
                        onChange={(e) => setReqForm({ ...reqForm, bloodGroup: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200 bg-white"
                      >
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Required Units</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={reqForm.units}
                        onChange={(e) => setReqForm({ ...reqForm, units: Number(e.target.value) })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Hospital Name & City</label>
                    <input
                      type="text"
                      required
                      value={reqForm.hospitalName}
                      onChange={(e) => setReqForm({ ...reqForm, hospitalName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                      placeholder="e.g. AIIMS / Max Healthcare"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Attendant Contact Phone</label>
                    <input
                      type="tel"
                      required
                      value={reqForm.phone}
                      onChange={(e) => setReqForm({ ...reqForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                      placeholder="10-digit mobile number"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowRequestModal(false)}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md"
                    >
                      Submit Emergency Request
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Donor Registration Modal */}
        {showDonorModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative">
              <h3 className="text-xl font-bold text-slate-900 mb-1">Register as a Voluntary Donor</h3>
              <p className="text-xs text-slate-500 mb-5">
                Join our network of registered donors and help save lives during critical emergencies.
              </p>

              {donorSuccess ? (
                <div className="p-6 text-center bg-emerald-50 rounded-2xl border border-emerald-200">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                  <h4 className="font-bold text-emerald-900">Registered as Life Saver!</h4>
                  <p className="text-xs text-emerald-700 mt-1">Thank you for pledging to donate.</p>
                </div>
              ) : (
                <form onSubmit={handleDonorSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Donor Full Name</label>
                    <input
                      type="text"
                      required
                      value={donorForm.donorName}
                      onChange={(e) => setDonorForm({ ...donorForm, donorName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
                      <select
                        value={donorForm.bloodGroup}
                        onChange={(e) => setDonorForm({ ...donorForm, bloodGroup: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200 bg-white"
                      >
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Age (18-65)</label>
                      <input
                        type="number"
                        min="18"
                        max="65"
                        required
                        value={donorForm.age}
                        onChange={(e) => setDonorForm({ ...donorForm, age: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">City / Locality</label>
                    <input
                      type="text"
                      required
                      value={donorForm.city}
                      onChange={(e) => setDonorForm({ ...donorForm, city: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                      placeholder="e.g. Noida Sector 62"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Phone</label>
                    <input
                      type="tel"
                      required
                      value={donorForm.phone}
                      onChange={(e) => setDonorForm({ ...donorForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowDonorModal(false)}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md"
                    >
                      Join Donor Registry
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

