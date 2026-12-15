'use client';

import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
  Suspense,
} from 'react';
import NextLink from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCartData } from '@/lib/useCartData';
import AppointmentModal from './AppointmentModal';
import AuthModal from "../Components/AuthModel";
import PrescriptionUploadModal from './PrescriptionUploadModal';
import {
  HeartPulse,
  Pill,
  Droplet,
  ShieldCheck,
  Phone,
  Search,
  X,
  MapPin,
  RotateCw,
  CalendarCheck,
  User,
  LogIn,
  LogOut,
  ChevronDown,
  ChevronRight,
  Menu,
  ShoppingBag,
  Ambulance,
  Sparkles,
  Layers,
  FlaskConical,
  Stethoscope,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Users,
  Loader2,
  Upload,
  ScanLine,
  Activity,
} from 'lucide-react';

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_SERVER;

// ── Next.js Link / NavLink helpers ──────────────────────────────────────────
function Link({ to, ...rest }) {
  return <NextLink href={to} {...rest} />;
}

function NavLink({ to, end, className, style, children, ...rest }) {
  const pathname = usePathname() || '/';
  const path = to.split(/[?#]/)[0];
  const isActive = end ? pathname === path : pathname === path || pathname.startsWith(path + '/');
  const cls = typeof className === 'function' ? className({ isActive }) : className;
  const computedStyle = typeof style === 'function' ? style({ isActive }) : style;
  const content = typeof children === 'function' ? children({ isActive }) : children;
  return (
    <NextLink
      href={to}
      className={cls}
      style={computedStyle || undefined}
      aria-current={isActive ? 'page' : undefined}
      {...rest}
    >
      {content}
    </NextLink>
  );
}

// ── Navigation Section Modes ────────────────────────────────────────────────
const MODE_TABS = [
  {
    key: 'healthcare',
    to: '/',
    label: 'Healthcare',
    icon: HeartPulse,
    accent: '#06A3DA',
    accentDark: '#0484B8',
    glow: 'rgba(6,163,218,0.25)',
  },
  {
    key: 'medicine',
    to: '/pharmacy',
    label: 'Pharmacy & Lab',
    icon: Pill,
    accent: '#059669',
    accentDark: '#047857',
    glow: 'rgba(5,150,105,0.25)',
  },
  {
    key: 'bloodbank',
    to: '/blood-bank',
    label: 'Blood Bank',
    icon: Droplet,
    accent: '#dc2626',
    accentDark: '#b91c1c',
    glow: 'rgba(220,38,38,0.25)',
  },
];

const MEDICINE_LAB_ROUTES = [
  '/pharmacy',
  '/pharmacy-lab',
  '/pharmacy&lab',
  '/pharmacy & lab',
  '/pharmacy%20&%20lab',
  '/medicine-store',
  '/medicines',
  '/medicine',
  '/medicineDetail',
  '/medicineCart',
  '/lab',
  '/labDetail',
  '/labcart',
  '/categories',
  '/upload-prescription',
  '/offers',
  '/cart',
  '/order',
  '/orders',
  '/track-order',
  '/labtest',
  '/labtest-bookings',
];

const BLOOD_ROUTES = [
  '/blood-bank',
  '/find-blood',
  '/request-blood',
  '/donate-blood',
  '/blood-banks',
  '/donors',
  '/emergency-request',
  '/my-requests',
];

function ownsRoute(list, pathname) {
  return list.some((r) => pathname === r || pathname.startsWith(r + '/'));
}

function detectMode(pathname) {
  if (ownsRoute(MEDICINE_LAB_ROUTES, pathname)) return 'medicine';
  if (ownsRoute(BLOOD_ROUTES, pathname)) return 'bloodbank';
  return 'healthcare';
}

const MODE_CONFIG = {
  healthcare: {
    accent: '#06A3DA',
    accentDark: '#0484B8',
    searchPlaceholder: 'Search doctors, nurses, hospitals, specialties, clinical departments…',
    searchRoute: '/doctors',
    navLinks: [
      { to: '/', label: 'Home', icon: HeartPulse, end: true },
      { to: '/doctors', label: 'Doctors', icon: Stethoscope },
      { to: '/hospitals', label: 'Hospitals', icon: Building2 },
      { to: '/nurses', label: 'Nurses', icon: Users },
    ],
    pagesLinks: [
      { to: '/doctors', label: 'Doctor Directory', icon: Users, desc: 'Find clinical specialists' },
      { to: '/hospitals', label: 'Hospital Directory', icon: Building2, desc: 'Find partner hospitals near you' },
      { to: '/about', label: 'About Healthcare', icon: ShieldCheck, desc: 'Our clinical network' },
      { to: '/features', label: 'Our Facilities', icon: Building2, desc: 'Modern medical tech' },
      { to: '/testimonials', label: 'Patient Reviews', icon: CheckCircle2, desc: 'Verified feedback' },
      { to: '/contactus', label: '24/7 Helpline', icon: Phone, desc: 'Urgent support & inquiries' },
    ],
    cta: { to: '/doctors', label: 'Book Appointment', icon: CalendarCheck },
  },

  medicine: {
    accent: '#059669',
    accentDark: '#047857',
    searchPlaceholder: 'Search medicines, diagnostic tests, salt formulas…',
    searchRoute: '/medicine',
    navLinks: [
      { to: '/pharmacy', label: 'Home', icon: Pill, end: true },
      { to: '/medicine', label: 'Medicines', icon: ShoppingBag },
      { to: '/lab', label: 'Lab Tests', icon: FlaskConical },
    ],
    pagesLinks: [
      { to: '/medicine', label: 'Pharmacy Store', icon: ShoppingBag, desc: 'Buy medicines & healthcare supplies' },
      { to: '/lab', label: 'All Lab Tests', icon: FlaskConical, desc: 'Diagnostic pathology tests' },
      { to: '/profile?tab=MedicineOrder', label: 'Medicine Orders', icon: ShoppingBag, desc: 'Order history & status' },
      { to: '/cart?tab=medicine', label: 'Medicine Cart', icon: ShoppingBag, desc: 'Prescriptions & cart' },
      { to: '/cart?tab=labtest', label: 'Lab Test Cart', icon: FlaskConical, desc: 'Scheduled sample collections' },
      { to: '/offers', label: 'Offers & Deals', icon: Sparkles, desc: 'Discounted healthcare' },
    ],
    cta: { to: '/cart?tab=medicine', label: 'My Cart', icon: ShoppingBag },
  },

  bloodbank: {
    accent: '#dc2626',
    accentDark: '#b91c1c',
    searchPlaceholder: 'Search blood group (e.g. O+, A-), city, blood bank…',
    searchRoute: '/blood-bank/search',
    navLinks: [
      { to: '/blood-bank', label: 'Home', icon: Droplet, end: true },
      { to: '/find-blood', label: 'Find Blood', icon: Search },
      { to: '/donate-blood', label: 'Donate Blood', icon: HeartPulse },
      { to: '/blood-banks', label: 'Blood Banks', icon: Building2 },
      { to: '/emergency-request', label: 'Emergency Request', icon: AlertTriangle },
    ],
    pagesLinks: [
      { to: '/request-blood', label: 'Request Blood', icon: Droplet, desc: 'Ask for blood units' },
      { to: '/donors', label: 'Donors', icon: Users, desc: 'Browse registered donors' },
      { to: '/my-requests', label: 'My Requests', icon: FileText, desc: 'Track your requests' },
    ],
    cta: { to: '/request-blood', label: 'Request Blood', icon: Droplet },
  },
};

const ORDER_CATEGORIES = [
  { key: 'all', label: 'All Orders & Bookings', icon: Layers, to: '/profile?tab=all', dot: '#7c3aed', bg: 'rgba(124,58,237,0.1)' },
  { key: 'MedicineOrder', label: 'Medicine Orders', icon: Pill, to: '/profile?tab=MedicineOrder', dot: '#059669', bg: 'rgba(5,150,105,0.1)' },
  { key: 'LabtestOrder', label: 'Lab Test Bookings', icon: FlaskConical, to: '/profile?tab=LabtestOrder', dot: '#2563eb', bg: 'rgba(37,99,235,0.1)' },
  { key: 'DoctorAppointment', label: 'Doctor Appointments', icon: Stethoscope, to: '/profile?tab=DoctorAppointment', dot: '#7c3aed', bg: 'rgba(124,58,237,0.1)' },
  { key: 'NurseAppointment', label: 'Nurse Appointments', icon: Users, to: '/profile?tab=NurseAppointment', dot: '#db2777', bg: 'rgba(219,39,119,0.1)' },
  { key: 'BloodRequest', label: 'Blood Requests', icon: Droplet, to: '/blood-bank', dot: '#dc2626', bg: 'rgba(220,38,38,0.1)' },
];

const PROFILE_LINKS = [
  { to: '/profile', label: 'My Patient Profile', icon: User, color: '#06A3DA' },
  { to: '/vitals', label: 'My Health Vitals', icon: Activity, color: '#e11d48' },
  { to: '/cart?tab=medicine', label: 'Medicine Cart', icon: ShoppingBag, color: '#059669' },
  { to: '/cart?tab=labtest', label: 'Lab Test Cart', icon: FlaskConical, color: '#2563eb' },
];

const EMERGENCY_TYPES = [
  'Medical Emergency',
  'Accident / Trauma',
  'Cardiac Emergency',
  'Pregnancy / Maternity',
  'Other Critical Care',
];

const TRACK_STEPS = ['Booked', 'Dispatched', 'On the way', 'Arriving'];
const DRIVER_NAMES = ['Rakesh Kumar', 'Sanjay Verma', 'Imran Khan', 'Vikas Sharma', 'Manoj Tiwari'];

// Outside click hook
function useOutsideClick(refs, onClose) {
  useEffect(() => {
    const handleOutside = (e) => {
      const isOutside = refs.every((r) => r.current && !r.current.contains(e.target));
      if (isOutside) onClose();
    };
    document.addEventListener('click', handleOutside, true);
    return () => document.removeEventListener('click', handleOutside, true);
  }, [refs, onClose]);
}

// Reverse geocoding helper (OpenStreetMap Nominatim)
async function reverseGeocode(latitude, longitude) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
    { headers: { 'Accept-Language': 'en' } }
  );
  if (!res.ok) throw new Error('Reverse geocoding failed');
  const data = await res.json();
  const addr = data?.address || {};
  const parts = [
    addr.road || addr.neighbourhood || addr.suburb,
    addr.suburb && addr.suburb !== addr.road ? addr.suburb : null,
    addr.city || addr.town || addr.village,
    addr.state,
  ].filter(Boolean);
  return parts.length ? parts.join(', ') : data?.display_name || null;
}

// ── Mode Tab (shared by desktop bar and mobile drawer) ──────────────────────
function ModeTab({ tab, isActive, onClick, compact = false }) {
  const Icon = tab.icon;
  return (
    <Link
      to={tab.to}
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={`inline-flex min-w-0 items-center justify-center gap-1 sm:gap-2 rounded-xl font-outfit font-bold transition-all duration-200 no-underline px-1.5 py-1.5 sm:px-3 sm:py-2 text-[8.5px] sm:text-[13px] ${isActive
        ? 'text-white shadow-md'
        : 'text-slate-600 bg-slate-50/80 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/60'
        }`}
      style={
        isActive
          ? {
            background: `linear-gradient(135deg, ${tab.accent}, ${tab.accentDark})`,
            boxShadow: `0 4px 14px ${tab.glow}`,
          }
          : undefined
      }
    >
      <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
      <span className="truncate">{tab.label}</span>
    </Link>
  );
}

// ── Search Field Component ──────────────────────────────────────────────────
function SearchField({
  value,
  onChange,
  onSubmit,
  onClear,
  placeholder,
  variant = 'topbar',
}) {
  const isTopbar = variant === 'topbar';

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      className={
        isTopbar
          ? 'flex w-full items-center min-w-0 max-w-[560px] flex-[1_1_auto]'
          : 'w-full mb-3 mt-1'
      }
    >
      <div
        className={`group flex w-full items-center gap-2.5 rounded-full border px-3.5 transition-all duration-200 ${isTopbar
          ? 'h-9 sm:h-10 border-white/15 bg-white/[0.08] focus-within:bg-white focus-within:border-[#06A3DA] focus-within:ring-2 focus-within:ring-[#06A3DA]/30 shadow-inner'
          : 'h-10 border-slate-200 bg-slate-50 focus-within:bg-white focus-within:border-[#06A3DA] focus-within:ring-2 focus-within:ring-[#06A3DA]/20'
          }`}
      >
        <Search
          className={`w-4 h-4 shrink-0 transition-colors ${isTopbar
            ? 'text-white/60 group-focus-within:text-[#06A3DA]'
            : 'text-slate-400 group-focus-within:text-[#06A3DA]'
            }`}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Search healthcare portal"
          className={`min-w-0 flex-1 border-0 bg-transparent font-dm text-xs sm:text-sm outline-none ${isTopbar
            ? 'text-white placeholder:text-white/50 group-focus-within:text-slate-900 group-focus-within:placeholder:text-slate-400'
            : 'text-slate-900 placeholder:text-slate-400'
            }`}
        />
        {value && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="flex shrink-0 p-1 rounded-full text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </form>
  );
}

// ── SOS Emergency Ambulance Modal ───────────────────────────────────────────
function SOSModal({
  stage,
  form,
  onField,
  onLocate,
  locating,
  locationError,
  onSubmit,
  onClose,
  onCancel,
  ambulance,
}) {
  if (!stage) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-modal-title"
      className="fixed inset-0 z-[1300] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget && stage !== 'dispatching') onClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-[440px] overflow-y-auto rounded-3xl bg-white px-6 py-6 font-dm shadow-2xl shadow-red-950/30 border border-red-100">
        <button
          onClick={onClose}
          disabled={stage === 'dispatching'}
          aria-label="Close emergency modal"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <X className="w-4 h-4" />
        </button>

        {stage === 'booking' && (
          <form className="flex flex-col gap-3" onSubmit={onSubmit}>
            <div className="flex items-center gap-3.5 pr-6 pb-2 border-b border-slate-100">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600 shadow-sm border border-red-100">
                <Ambulance className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h3 id="sos-modal-title" className="font-outfit text-lg font-extrabold text-slate-900">
                  Emergency Ambulance SOS
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Instant dispatch to your exact coordinates
                </p>
              </div>
            </div>

            {/* Live Location Box */}
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                {locating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MapPin className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  {locating ? 'Detecting current GPS...' : 'Pickup Location'}
                </div>
                <div className="line-clamp-2 text-xs font-semibold text-emerald-950 mt-0.5">
                  {locating
                    ? 'Acquiring high-accuracy coordinates...'
                    : form.location || (locationError ? 'Location unavailable — enter below' : '—')}
                </div>
              </div>
              <button
                type="button"
                onClick={onLocate}
                disabled={locating}
                title="Refresh location"
                aria-label="Refresh GPS location"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-white text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
              >
                <RotateCw className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {locationError && !locating && (
              <input
                required
                value={form.location}
                onChange={(e) => onField('location', e.target.value)}
                placeholder="Enter exact address or landmark"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-500/20"
              />
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Patient Contact Phone
              </label>
              <input
                required
                type="tel"
                value={form.phone}
                onChange={(e) => onField('phone', e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Emergency Type
              </label>
              <select
                value={form.type}
                onChange={(e) => onField('type', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-500/20 cursor-pointer"
              >
                {EMERGENCY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Clinical Details <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => onField('notes', e.target.value)}
                placeholder="Any special equipment, oxygen, or stretcher required?"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-500/20 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={!form.location && !locating}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 py-3.5 font-outfit text-sm font-bold text-white shadow-lg shadow-red-600/30 hover:shadow-red-600/50 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Ambulance className="w-4 h-4" />
              <span>Request Priority Ambulance</span>
            </button>
          </form>
        )}

        {stage === 'dispatching' && (
          <div className="flex flex-col items-center py-8 text-center">
            <div className="relative flex items-center justify-center">
              <div className="h-16 w-16 rounded-full border-4 border-red-100 border-t-red-600 animate-spin" />
              <Ambulance className="absolute w-6 h-6 text-red-600" />
            </div>
            <h4 className="font-outfit text-lg font-extrabold text-slate-900 mt-5">
              Locating Nearest Trauma Ambulance…
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              Contacting emergency paramedic fleet within your 5km radius.
            </p>
          </div>
        )}

        {stage === 'tracking' && ambulance && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Ambulance Dispatched</span>
              </div>
              <div className="font-outfit text-xl font-extrabold text-slate-900">
                {ambulance.eta}{' '}
                <span className="text-xs font-semibold text-slate-400">min away</span>
              </div>
            </div>

            {/* Stepper */}
            <div className="grid grid-cols-4 gap-1 text-center py-1">
              {TRACK_STEPS.map((step, idx) => {
                const isCompleted = idx <= 1;
                const isCurrent = idx === 2;
                return (
                  <div key={step} className="flex flex-col items-center gap-1.5">
                    <span
                      className={`h-3 w-3 rounded-full border-2 border-white ${isCurrent
                        ? 'bg-red-500 ring-4 ring-red-500/20'
                        : isCompleted
                          ? 'bg-emerald-500'
                          : 'bg-slate-200'
                        }`}
                    />
                    <span
                      className={`text-[10px] font-semibold ${isCompleted || isCurrent ? 'text-slate-800' : 'text-slate-400'
                        }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Simulation track */}
            <div className="relative flex h-14 items-center overflow-hidden rounded-2xl bg-slate-50 border border-slate-100 px-3">
              <div className="absolute left-3 right-3 h-0.5 bg-slate-200" />
              <div className="absolute nb-drive-ambulance top-1/2 -translate-y-1/2 text-red-600">
                <Ambulance className="w-5 h-5 animate-bounce" />
              </div>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-800">
                <MapPin className="w-5 h-5 text-red-600" />
              </div>
            </div>

            {/* Driver Card */}
            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 border border-slate-100">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-700">
                <User className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-outfit text-sm font-bold text-slate-900">
                  {ambulance.driver}
                </div>
                <div className="text-xs text-slate-500 font-medium">{ambulance.vehicleNo}</div>
              </div>
              <a
                href={`tel:${ambulance.phone}`}
                aria-label="Call ambulance driver"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md shadow-emerald-500/30 hover:bg-emerald-600 transition-colors"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl border border-red-200 bg-white text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                Cancel Request
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 text-xs font-bold text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Navbar Inner Component ─────────────────────────────────────────────
function NavbarInner() {
  const pathname = usePathname() || '/';
  const searchParams = useSearchParams();
  const searchString = searchParams?.toString() || '';
  const router = useRouter();

  const modeKey = useMemo(() => detectMode(pathname), [pathname]);
  const mode = MODE_CONFIG[modeKey];

  const NAV_LINKS = mode.navLinks;
  const PAGES_LINKS = mode.pagesLinks;
  const CTA = mode.cta;

  const [userData, setUserData] = useState({});
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mPagesOpen, setMPagesOpen] = useState(false);
  const [mCartOpen, setMCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [appointmentModalOpen, setAppointmentModalOpen] = useState(false);
  const [appointmentInitialType, setAppointmentInitialType] = useState('Doctor');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [rxModalOpen, setRxModalOpen] = useState(false);
  const [rxModalMode, setRxModalMode] = useState('upload');

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('Guest');

  const {
    medCount: medCartCount,
    labCount: labCartCount,
    totalCount: totalCartCount,
  } = useCartData();

  // SOS state
  const [sosStage, setSosStage] = useState(null);
  const [sosForm, setSosForm] = useState({
    phone: '',
    location: '',
    type: EMERGENCY_TYPES[0],
    notes: '',
  });
  const [ambulance, setAmbulance] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState(false);
  const sosTimerRef = useRef(null);

  // Address chip
  const [userAddress, setUserAddress] = useState('');
  const [userAddressLoading, setUserAddressLoading] = useState(false);

  const profileWrapRef = useRef(null);
  const cartWrapRef = useRef(null);
  const toggle = (key) => setOpenMenu((prev) => (prev === key ? null : key));

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError(true);
      return;
    }
    setLocating(true);
    setLocationError(false);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const readable = await reverseGeocode(latitude, longitude);
          updateSOSField(
            'location',
            readable || `Lat ${latitude.toFixed(4)}, Lng ${longitude.toFixed(4)}`
          );
        } catch {
          updateSOSField('location', `Lat ${latitude.toFixed(4)}, Lng ${longitude.toFixed(4)}`);
        } finally {
          setLocating(false);
          setLocationError(false);
        }
      },
      () => {
        setLocating(false);
        setLocationError(true);
      },
      { timeout: 8000 }
    );
  }, []);

  const openSOS = useCallback(() => {
    setSosStage('booking');
    detectLocation();
  }, [detectLocation]);

  useEffect(() => {
    const syncAuth = () => {
      setIsLoggedIn(!!localStorage.getItem('login'));
      setUserName(localStorage.getItem('name') || 'Guest');
    };
    const handle = requestAnimationFrame(syncAuth);
    window.addEventListener('auth-change', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      cancelAnimationFrame(handle);
      window.removeEventListener('auth-change', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, [pathname]);

  useEffect(() => {
    const handle = requestAnimationFrame(() => {
      setSearchQuery(new URLSearchParams(searchString).get('q') || '');
    });
    return () => cancelAnimationFrame(handle);
  }, [searchString]);

  function submitSearch(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`${mode.searchRoute}?q=${encodeURIComponent(q)}`);
  }

  const clearSearch = () => setSearchQuery('');

  useOutsideClick(
    [profileWrapRef],
    useCallback(() => {
      setOpenMenu((prev) => (prev === 'profile' ? null : prev));
    }, [])
  );

  useOutsideClick(
    [cartWrapRef],
    useCallback(() => {
      setOpenMenu((prev) => (prev === 'cart' ? null : prev));
    }, [])
  );

  useEffect(() => {
    const uid = localStorage.getItem('userid');
    if (!uid) return;
    fetch(`${BACKEND}/api/user/${uid}`, {
      headers: {
        'Content-Type': 'application/json',
        authorization: localStorage.getItem('token') || '',
      },
    })
      .then((r) => r.json())
      .then(setUserData)
      .catch(() => { });
  }, []);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => {
    const handle = requestAnimationFrame(() => {
      setOpenMenu(null);
      setMobileOpen(false);
      setSidebarOpen(false);
    });
    return () => cancelAnimationFrame(handle);
  }, [pathname, searchString]);

  useEffect(() => {
    document.body.style.overflow =
      mobileOpen || sidebarOpen || sosStage || appointmentModalOpen || authModalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen, sidebarOpen, sosStage, appointmentModalOpen, authModalOpen]);

  useEffect(() => {
    const handleOpenModal = (e) => {
      const type = e.detail?.type || 'Doctor';
      setAppointmentInitialType(type);
      setAppointmentModalOpen(true);
    };
    const handleOpenSOS = () => {
      openSOS();
    };
    const handleOpenLogin = () => openAuth('login');
    const handleOpenSignup = () => openAuth('signup');
    window.addEventListener('open-appointment-modal', handleOpenModal);
    window.addEventListener('open-sos-modal', handleOpenSOS);
    window.addEventListener('open-login-modal', handleOpenLogin);
    window.addEventListener('open-signup-modal', handleOpenSignup);
    return () => {
      window.removeEventListener('open-appointment-modal', handleOpenModal);
      window.removeEventListener('open-sos-modal', handleOpenSOS);
      window.removeEventListener('open-login-modal', handleOpenLogin);
      window.removeEventListener('open-signup-modal', handleOpenSignup);
    };
  }, [openSOS]);

  useEffect(() => () => clearTimeout(sosTimerRef.current), []);

  useEffect(() => {
    if (!navigator.geolocation) return;
    const handle = requestAnimationFrame(() => {
      setUserAddressLoading(true);
    });
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const readable = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          if (readable) setUserAddress(readable);
        } catch {
          // ignore
        } finally {
          setUserAddressLoading(false);
        }
      },
      () => setUserAddressLoading(false),
      { timeout: 8000 }
    );
    return () => cancelAnimationFrame(handle);
  }, []);

  function logout() {
    localStorage.clear();
    setIsLoggedIn(false);
    setUserName('Guest');
    router.push('/');
  }

  function openAuth(authModeValue = 'login') {
    setAuthMode(authModeValue);
    setAuthModalOpen(true);
    setOpenMenu(null);
    setMobileOpen(false);
  }

  function closeSOS() {
    clearTimeout(sosTimerRef.current);
    setSosStage(null);
  }

  function cancelSOS() {
    clearTimeout(sosTimerRef.current);
    setSosStage(null);
    setAmbulance(null);
    setSosForm({ phone: '', location: '', type: EMERGENCY_TYPES[0], notes: '' });
    setLocationError(false);
  }

  function updateSOSField(field, value) {
    setSosForm((f) => ({ ...f, [field]: value }));
  }

  function submitSOS(e) {
    e.preventDefault();
    setSosStage('dispatching');
    sosTimerRef.current = setTimeout(() => {
      setAmbulance({
        vehicleNo: 'UP11 AB ' + Math.floor(1000 + Math.random() * 9000),
        driver: DRIVER_NAMES[Math.floor(Math.random() * DRIVER_NAMES.length)],
        phone: '+9198' + Math.floor(10000000 + Math.random() * 89999999),
        eta: Math.floor(5 + Math.random() * 10),
      });
      setSosStage('tracking');
    }, 2200);
  }

  const avatarSrc = userData?.pic && isLoggedIn ? `${BACKEND}/${userData.pic}` : null;
  const isApptTo = (to) => to === '/appointment' || to === '/book-appointment';
  const openAppt = (type) => {
    setAppointmentInitialType(type);
    setAppointmentModalOpen(true);
  };

  return (
    <div
      className="contents"
      style={{
        '--nb-accent': mode.accent,
        '--nb-accent-dark': mode.accentDark,
      }}
    >
      {/* Dimmed Background Overlay */}
      <div
        className={`fixed inset-0 z-[1040] bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300 ${sidebarOpen || mobileOpen
          ? 'pointer-events-auto opacity-100'
          : 'pointer-events-none opacity-0'
          }`}
        onClick={() => {
          setSidebarOpen(false);
          setMobileOpen(false);
        }}
        aria-hidden="true"
      />

      {/* ══ MY ORDERS SIDEBAR ══ */}
      <aside
        aria-label="My Orders Category Drawer"
        className={`fixed left-0 top-0 z-[1200] flex h-full w-[min(360px,88vw)] flex-col bg-white shadow-2xl shadow-slate-950/20 transition-transform duration-300 ease-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-[#06A3DA] to-[#0484B8] text-white shadow-md shadow-[#06A3DA]/30">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-outfit text-base font-bold text-slate-900 leading-tight">
                My Orders &amp; Bookings
              </h3>
              <p className="font-dm text-xs text-slate-500">Filter by service category</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto p-4">
          {ORDER_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.key}
                to={cat.to}
                onClick={() => setSidebarOpen(false)}
                className={`group flex items-center gap-3 rounded-xl px-3.5 py-3 font-outfit text-sm font-semibold transition-all ${cat.key === 'all'
                  ? 'bg-[#06A3DA]/10 text-[#06A3DA] border border-[#06A3DA]/20'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  }`}
              >
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: cat.bg, color: cat.dot }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="flex-1 truncate">{cat.label}</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all" />
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              openAppt('Doctor');
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#06A3DA] to-[#0484B8] py-3 font-outfit text-sm font-bold text-white shadow-lg shadow-[#06A3DA]/25 hover:shadow-[#06A3DA]/40 hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Book New Appointment</span>
          </button>
        </div>
      </aside>

      {/* ══ MODE SELECTOR TABS BAR (3 tabs, all screen sizes) ══ */}
      <div className="w-full bg-white border-b border-slate-100 relative z-20">
        <div className="max-w-[1340px] mx-auto px-2 sm:px-6 py-1.5 sm:py-2 flex items-center justify-between gap-2 sm:gap-3">
          <div className="grid flex-1 min-w-0 grid-cols-3 gap-1 sm:gap-2 sm:max-w-[820px]">
            {MODE_TABS.map((tab) => (
              <ModeTab key={tab.key} tab={tab} isActive={tab.key === modeKey} compact />
            ))}
          </div>

          {/* Location Chip — only on lg+ */}
          {(userAddress || userAddressLoading) && (
            <div
              title={userAddress || 'Locating current area…'}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 text-[11.5px] font-medium text-slate-600 max-w-[240px] shrink-0"
            >
              {userAddressLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#06A3DA] shrink-0" />
              ) : (
                <MapPin className="w-3.5 h-3.5 text-[#06A3DA] shrink-0" />
              )}
              <span className="truncate">{userAddressLoading ? 'Locating…' : userAddress}</span>
            </div>
          )}
        </div>
      </div>

      {/* ══ TOPBAR (Accreditation, Search & Emergency Call) ══ */}
      <div className="w-full bg-gradient-to-r from-[#071528] via-[#0B1F3F] to-[#071528] py-2 border-b border-white/[0.08] relative z-20">
        <div className="max-w-[1340px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Badge */}
          <div className="hidden sm:inline-flex items-center gap-2 text-xs font-semibold text-slate-300 pr-3 border-r border-white/10 shrink-0">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white/[0.08] text-[#06A3DA]">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span>NABH Accredited</span>
          </div>

          {/* Search bar */}
          <SearchField
            value={searchQuery}
            onChange={setSearchQuery}
            onSubmit={submitSearch}
            onClear={clearSearch}
            placeholder={mode.searchPlaceholder}
            variant="topbar"
          />

          {/* Helpline Hotline */}
          <a
            href="tel:+919875643210"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 sm:py-2 rounded-full bg-[#06A3DA] text-[#0B1F3F] font-outfit text-xs sm:text-[13px] font-extrabold no-underline shadow-md shadow-[#06A3DA]/20 hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 transition-all shrink-0"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600" />
            </span>
            <Phone className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">+91-9875643210</span>
            <span className="xs:hidden">24/7 Helpline</span>
          </a>
        </div>
      </div>

      {/* ══ MAIN NAVBAR ══ */}
      <header
        className={`sticky top-0 z-[800] w-full transition-all duration-300 ${scrolled ? 'nb-glass-scrolled' : 'nb-glass border-b border-slate-200/80'
          }`}
      >
        <div className="max-w-[1340px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-2 h-16 sm:h-[68px]">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 no-underline group shrink-0"
            aria-label="HealthCare Home"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-[#06A3DA] to-[#0484B8] text-white shadow-md shadow-[#06A3DA]/25 group-hover:scale-105 group-hover:-rotate-3 transition-transform duration-200">
              <HeartPulse className="w-5 h-5" />
            </div>
            <span className="font-outfit font-extrabold text-xl sm:text-2xl text-slate-900 tracking-tight">
              Health<span className="text-[#F57E57]">Care</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav
            role="menubar"
            className="hidden lg:flex h-full items-center gap-1 min-w-0"
            aria-label="Main menu"
          >
            {NAV_LINKS.map(({ to, label, icon: Icon, end }) =>
              isApptTo(to) ? (
                <button
                  key={to}
                  type="button"
                  role="menuitem"
                  onClick={() => openAppt(to.includes('nurse') ? 'Nurse' : 'Doctor')}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg font-outfit text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer border-0 bg-transparent"
                >
                  {Icon && <Icon className="w-4 h-4 shrink-0" style={{ color: mode.accent }} />}
                  <span>{label}</span>
                </button>
              ) : (
                <NavLink
                  key={to}
                  to={to}
                  end={!!end}
                  role="menuitem"
                  className={({ isActive }) => {
                    const active =
                      isActive ||
                      (to === '/medicine' && pathname.startsWith('/medicineDetail')) ||
                      (to === '/lab' && pathname.startsWith('/labDetail'));
                    return `flex items-center gap-1.5 px-3 py-2 rounded-lg font-outfit text-sm font-semibold transition-all ${active ? 'font-bold' : 'text-slate-700 hover:bg-slate-50'
                      }`;
                  }}
                  style={({ isActive }) => {
                    const active =
                      isActive ||
                      (to === '/medicine' && pathname.startsWith('/medicineDetail')) ||
                      (to === '/lab' && pathname.startsWith('/labDetail'));
                    return active
                      ? { color: mode.accent, backgroundColor: `${mode.accent}14` }
                      : undefined;
                  }}
                >
                  {Icon && <Icon className="w-4 h-4 shrink-0" style={{ color: mode.accent }} />}
                  <span>{label}</span>
                </NavLink>
              )
            )}

            <NavLink
              to="/contactus"
              role="menuitem"
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-2 rounded-lg font-outfit text-sm font-semibold transition-all ${isActive
                  ? 'font-bold'
                  : 'text-slate-700 hover:bg-slate-50'
                }`
              }
              style={({ isActive }) =>
                isActive ? { color: mode.accent, backgroundColor: `${mode.accent}14` } : undefined
              }
            >
              <span>Contact Us</span>
            </NavLink>
          </nav>

          {/* Right Action Icons & CTA */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Pharmacy & Lab: File Upload & Camera Scan */}
            {modeKey === 'medicine' && (
              <div className="hidden md:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setRxModalMode('upload');
                    setRxModalOpen(true);
                  }}
                  title="Upload Prescription or Lab Report"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-outfit text-xs font-bold transition-all cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRxModalMode('scan');
                    setRxModalOpen(true);
                  }}
                  title="Scan Prescription or Lab Report"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-[#0484B8] font-outfit text-xs font-bold transition-all cursor-pointer"
                >
                  <ScanLine className="w-3.5 h-3.5" />
                  <span>Scan</span>
                </button>
              </div>
            )}

            {/* Orders Drawer Button */}
            <button
              onClick={() => setSidebarOpen(true)}
              title="My Orders & Bookings"
              aria-label="View My Orders"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 text-slate-700 font-outfit text-xs sm:text-sm font-semibold transition-all cursor-pointer"
            >
              <Layers className="w-4 h-4 text-[#06A3DA]" />
              <span className="hidden sm:inline">Orders</span>
            </button>

            {/* Direct Sign In Button for unauthenticated users */}
            {!isLoggedIn && (
              <button
                type="button"
                onClick={() => openAuth('login')}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#06A3DA]/40 bg-sky-50 font-outfit text-xs font-bold text-[#06A3DA] hover:bg-[#06A3DA] hover:text-white transition-all cursor-pointer shadow-sm"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

            {/* Profile Dropdown */}
            <div className="relative" ref={profileWrapRef}>
              <button
                onClick={() => toggle('profile')}
                aria-label="Open user profile menu"
                aria-haspopup="true"
                aria-expanded={openMenu === 'profile'}
                className={`relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 transition-all cursor-pointer ${openMenu === 'profile'
                  ? 'border-[#06A3DA] ring-4 ring-[#06A3DA]/20 scale-105'
                  : 'border-slate-200 hover:border-[#06A3DA]'
                  }`}
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={userName}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full rounded-full bg-sky-50 flex items-center justify-center text-[#06A3DA]">
                    <User className="w-5 h-5" />
                  </div>
                )}
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
              </button>

              {openMenu === 'profile' && (
                <div
                  role="menu"
                  className="nb-dropdown-enter absolute right-0 top-[calc(100%+10px)] z-[850] w-64 rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-2xl shadow-slate-900/15"
                >
                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 mb-2 border border-slate-100">
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={userName}
                        className="h-10 w-10 rounded-full object-cover border border-[#06A3DA]"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-sky-100 text-[#06A3DA] flex items-center justify-center">
                        <User className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-outfit text-sm font-bold text-slate-900 truncate">
                        {userName}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        <span>{isLoggedIn ? 'Verified Patient' : 'Guest Account'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Account
                  </div>
                  {PROFILE_LINKS.map(({ to, label, icon: Icon, color }) => (
                    <Link
                      key={to}
                      to={to}
                      role="menuitem"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-outfit text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors no-underline group"
                    >
                      <div
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs"
                        style={{ backgroundColor: `${color}18`, color }}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="flex-1">{label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  ))}

                  <div className="my-1.5 h-px bg-slate-100" />

                  {isLoggedIn ? (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setOpenMenu(null);
                        logout();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 font-outfit text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer border-0 bg-transparent"
                    >
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-red-100/70 text-red-600">
                        <LogOut className="w-3.5 h-3.5" />
                      </div>
                      <span>Sign Out</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => openAuth('login')}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 font-outfit text-xs font-semibold text-[#06A3DA] hover:bg-sky-50 transition-colors cursor-pointer border-0 bg-transparent"
                    >
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sky-100 text-[#06A3DA]">
                        <LogIn className="w-3.5 h-3.5" />
                      </div>
                      <span>Sign In / Register</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Primary Action Button (Appointment, My Cart Dropdown, or Link) */}
            {isApptTo(CTA.to) ? (
              <button
                type="button"
                onClick={() => openAppt('Doctor')}
                style={{
                  background: `linear-gradient(135deg, ${mode.accent}, ${mode.accentDark})`,
                  boxShadow: `0 4px 14px ${mode.accent}40`,
                }}
                className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-outfit text-xs sm:text-sm font-bold text-white hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>{CTA.label}</span>
              </button>
            ) : CTA.label === 'My Cart' ? (
              <div className="relative hidden md:block" ref={cartWrapRef}>
                <button
                  type="button"
                  onClick={() => toggle('cart')}
                  aria-expanded={openMenu === 'cart'}
                  style={{
                    background: `linear-gradient(135deg, ${mode.accent}, ${mode.accentDark})`,
                    boxShadow: `0 4px 14px ${mode.accent}40`,
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-outfit text-xs sm:text-sm font-bold text-white hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>My Cart</span>
                  {totalCartCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-extrabold text-emerald-700">
                      {totalCartCount > 9 ? '9+' : totalCartCount}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${openMenu === 'cart' ? 'rotate-180' : ''}`}
                  />
                </button>

                {openMenu === 'cart' && (
                  <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-60 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-2xl shadow-slate-900/15 animate-in fade-in slide-in-from-top-2 duration-150">
                    <Link
                      to="/cart?tab=medicine"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors no-underline"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                          <ShoppingBag className="w-4 h-4" />
                        </span>
                        <span>
                          <span className="block text-xs font-bold text-slate-800">Medicine Cart</span>
                          <span className="block text-[11px] font-normal text-slate-500">Prescriptions &amp; meds</span>
                        </span>
                      </span>
                      {medCartCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[11px] font-bold text-white">
                          {medCartCount}
                        </span>
                      )}
                    </Link>

                    <div className="my-1 border-t border-slate-100" />

                    <Link
                      to="/cart?tab=labtest"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors no-underline"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
                          <FlaskConical className="w-4 h-4" />
                        </span>
                        <span>
                          <span className="block text-xs font-bold text-slate-800">Lab Test Cart</span>
                          <span className="block text-[11px] font-normal text-slate-500">Diagnostic bookings</span>
                        </span>
                      </span>
                      {labCartCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-600 px-1.5 text-[11px] font-bold text-white">
                          {labCartCount}
                        </span>
                      )}
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to={CTA.to}
                style={{
                  background: `linear-gradient(135deg, ${mode.accent}, ${mode.accentDark})`,
                  boxShadow: `0 4px 14px ${mode.accent}40`,
                }}
                className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-outfit text-xs sm:text-sm font-bold text-white hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 transition-all no-underline"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{CTA.label}</span>
              </Link>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation drawer' : 'Open navigation drawer'}
              aria-expanded={mobileOpen}
              className="flex lg:hidden h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5 text-[#06A3DA]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* ══ MOBILE DRAWER MENU ══ */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Mobile Navigation Menu"
        className={`fixed inset-y-0 right-0 z-[1100] flex w-full max-w-[360px] flex-col bg-slate-50 shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
      >
        {/* Drawer Header Profile */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#091e3e] via-[#0c2b5c] to-[#091e3e] px-4 py-3 text-white shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={userName}
                  className="h-9 w-9 shrink-0 rounded-full object-cover border-2 border-cyan-400/70 shadow-md"
                />
              ) : (
                <div
                  className="h-9 w-9 shrink-0 rounded-full flex items-center justify-center text-white shadow-inner border border-white/20"
                  style={{ background: `linear-gradient(135deg, ${mode.accent}, ${mode.accentDark})` }}
                >
                  <User className="w-4 h-4" />
                </div>
              )}
              <div className="min-w-0">
                <div className="font-outfit text-sm font-bold text-white truncate leading-tight">
                  {userName}
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[10px] font-medium">
                  <span
                    className={`inline-block h-1.5 w-1.5 rounded-full ${
                      isLoggedIn ? 'bg-emerald-400' : 'bg-slate-400'
                    }`}
                  />
                  <span className={isLoggedIn ? 'text-emerald-300' : 'text-slate-300'}>
                    {isLoggedIn ? 'Verified Patient' : 'Guest Session'}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/90 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Patient Shortcuts */}
          <div className="mt-2.5 grid grid-cols-3 gap-1.5">
            <Link
              to="/vitals"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-1 rounded-lg bg-white/10 px-2 py-1.5 text-[10px] font-bold text-white hover:bg-white/20 transition-colors no-underline"
            >
              <Activity className="w-3 h-3 text-rose-300 shrink-0" />
              <span className="truncate">My Vitals</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setSidebarOpen(true);
              }}
              className="flex items-center justify-center gap-1 rounded-lg bg-white/10 px-2 py-1.5 text-[10px] font-bold text-white hover:bg-white/20 transition-colors cursor-pointer border-0"
            >
              <Layers className="w-3 h-3 text-cyan-300 shrink-0" />
              <span className="truncate">Orders</span>
            </button>
            {isLoggedIn ? (
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1 rounded-lg bg-white/10 px-2 py-1.5 text-[10px] font-bold text-white hover:bg-white/20 transition-colors no-underline"
              >
                <User className="w-3 h-3 text-emerald-300 shrink-0" />
                <span className="truncate">Profile</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAuth('login');
                }}
                className="flex items-center justify-center gap-1 rounded-lg bg-[#06A3DA] px-2 py-1.5 text-[10px] font-bold text-white hover:bg-[#0484B8] transition-colors cursor-pointer border-0"
              >
                <LogIn className="w-3 h-3 shrink-0" />
                <span className="truncate">Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Area — no scroll, compressed to fit viewport */}
        <div className="flex-1 overflow-hidden px-3 py-2 flex flex-col justify-between">
          {/* Nav links compact grid */}
          <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs">
            <div className="px-3 pt-2 pb-1 text-[9px] font-black uppercase tracking-widest text-slate-400">
              Navigation
            </div>
            <div>
              {NAV_LINKS.map(({ to, label, icon: Icon, end }) =>
                isApptTo(to) ? (
                  <button
                    key={to}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openAppt('Doctor');
                    }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 font-outfit text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors border-0 bg-transparent text-left cursor-pointer border-t border-slate-50"
                  >
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${mode.accent}15`, color: mode.accent }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span className="flex-1">{label}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                  </button>
                ) : (
                  <NavLink
                    key={to}
                    to={to}
                    end={!!end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) => {
                      const active =
                        isActive ||
                        (to === '/medicine' && pathname.startsWith('/medicineDetail')) ||
                        (to === '/lab' && pathname.startsWith('/labDetail'));
                      return `flex items-center gap-2.5 px-3 py-2 font-outfit text-xs font-semibold transition-colors no-underline border-t border-slate-50 ${active ? 'font-bold' : 'text-slate-700 hover:bg-slate-50'}`;
                    }}
                    style={({ isActive }) => {
                      const active =
                        isActive ||
                        (to === '/medicine' && pathname.startsWith('/medicineDetail')) ||
                        (to === '/lab' && pathname.startsWith('/labDetail'));
                      return active
                        ? { color: mode.accent, backgroundColor: `${mode.accent}10` }
                        : undefined;
                    }}
                  >
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${mode.accent}15`, color: mode.accent }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span className="flex-1">{label}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                  </NavLink>
                )
              )}

              {/* More Resources accordion */}
              <div className="border-t border-slate-50">
                <button
                  type="button"
                  onClick={() => setMPagesOpen((o) => !o)}
                  className="flex w-full items-center justify-between px-3 py-2 font-outfit text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors border-0 bg-transparent text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${mode.accent}15`, color: mode.accent }}
                    >
                      <Layers className="w-3.5 h-3.5" />
                    </span>
                    <span>More Resources</span>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform ${mPagesOpen ? 'rotate-180' : ''}`}
                    style={mPagesOpen ? { color: mode.accent } : undefined}
                  />
                </button>
                {mPagesOpen && (
                  <div className="ml-4 pl-3 border-l-2 border-slate-100 pb-1">
                    {PAGES_LINKS.map(({ to, label, icon: SubIcon }) => (
                      <Link
                        key={to}
                        to={to}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors no-underline rounded-lg"
                      >
                        <SubIcon className="w-3 h-3 shrink-0" style={{ color: mode.accent }} />
                        <span>{label}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <NavLink
                to="/contactus"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 font-outfit text-xs font-semibold transition-colors no-underline border-t border-slate-50 ${isActive ? 'font-bold' : 'text-slate-700 hover:bg-slate-50'}`
                }
                style={({ isActive }) =>
                  isActive ? { color: mode.accent, backgroundColor: `${mode.accent}10` } : undefined
                }
              >
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${mode.accent}15`, color: mode.accent }}
                >
                  <Phone className="w-3.5 h-3.5" />
                </span>
                <span className="flex-1">Contact Us</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
              </NavLink>
            </div>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="px-3 pb-3 pt-2 border-t border-slate-100 bg-slate-50/80 space-y-2 shrink-0">
          {modeKey === 'medicine' && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setRxModalMode('upload');
                  setRxModalOpen(true);
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-white py-2 px-2 font-outfit text-xs font-bold text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload File</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setRxModalMode('scan');
                  setRxModalOpen(true);
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-white py-2 px-2 font-outfit text-xs font-bold text-[#0484B8] hover:bg-sky-50 transition-colors cursor-pointer"
              >
                <ScanLine className="w-3.5 h-3.5" />
                <span>Scan Rx</span>
              </button>
            </div>
          )}
          {isApptTo(CTA.to) ? (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openAppt('Doctor');
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#06A3DA] to-[#0484B8] py-2.5 font-outfit text-xs font-bold text-white shadow-md shadow-[#06A3DA]/30 hover:opacity-95 transition-opacity cursor-pointer"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>{CTA.label}</span>
            </button>
          ) : CTA.label === 'My Cart' ? (
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setMCartOpen((v) => !v)}
                aria-expanded={mCartOpen}
                style={{
                  background: `linear-gradient(135deg, ${mode.accent}, ${mode.accentDark})`,
                }}
                className="flex w-full items-center justify-between gap-2 rounded-xl px-4 py-2.5 font-outfit text-xs font-bold text-white shadow-md hover:opacity-95 transition-opacity cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>My Cart</span>
                  {totalCartCount > 0 && (
                    <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-extrabold text-emerald-700">
                      {totalCartCount > 9 ? '9+' : totalCartCount}
                    </span>
                  )}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${mCartOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {mCartOpen && (
                <div className="grid grid-cols-2 gap-1.5">
                  <Link
                    to="/cart?tab=medicine"
                    onClick={() => {
                      setMobileOpen(false);
                      setMCartOpen(false);
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-white py-2 px-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50 transition-colors no-underline"
                  >
                    <ShoppingBag className="w-3 h-3" />
                    <span>Medicine</span>
                    {medCartCount > 0 && (
                      <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {medCartCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/cart?tab=labtest"
                    onClick={() => {
                      setMobileOpen(false);
                      setMCartOpen(false);
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-white py-2 px-2 text-xs font-bold text-sky-700 hover:bg-sky-50 transition-colors no-underline"
                  >
                    <FlaskConical className="w-3 h-3" />
                    <span>Lab Cart</span>
                    {labCartCount > 0 && (
                      <span className="rounded-full bg-sky-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {labCartCount}
                      </span>
                    )}
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <Link
              to={CTA.to}
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#06A3DA] to-[#0484B8] py-2.5 font-outfit text-xs font-bold text-white shadow-md shadow-[#06A3DA]/30 hover:opacity-95 transition-opacity no-underline"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{CTA.label}</span>
            </Link>
          )}

          {isLoggedIn ? (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                logout();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white py-2 font-outfit text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuth('login')}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#06A3DA] bg-sky-50 py-2 font-outfit text-xs font-bold text-[#06A3DA] hover:bg-sky-100 transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In / Register</span>
            </button>
          )}
        </div>
      </div>

      {/* ══ FLOATING ACTION BUTTON: EMERGENCY SOS ══ */}
      <button
        type="button"
        onClick={openSOS}
        aria-label="Emergency Ambulance SOS"
        title="Immediate Emergency Ambulance Dispatch"
        className="group fixed bottom-[88px] right-4 sm:right-6 z-[990] flex h-13 w-13 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-gradient-to-tr from-red-600 via-rose-600 to-red-500 text-white shadow-xl shadow-red-600/40 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer border-2 border-white"
      >
        <span className="nb-sos-beacon pointer-events-none absolute inset-0 rounded-full border-2 border-red-500" />
        <div className="relative flex flex-col items-center">
          <Ambulance className="w-5 h-5 nb-siren-tilt" />
          <span className="font-outfit text-[9px] font-black uppercase tracking-wider">SOS</span>
        </div>
        <span className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 translate-x-2 rounded-xl bg-red-700 px-3 py-1.5 font-outfit text-xs font-bold text-white opacity-0 shadow-lg transition-all group-hover:translate-x-0 group-hover:opacity-100 whitespace-nowrap hidden sm:block">
          Emergency Ambulance SOS
        </span>
      </button>

      {/* ══ FLOATING ACTION BUTTON: AI ASSISTANT ══ */}
      <button
        type="button"
        aria-label="Ask AI Healthcare Assistant"
        title="Chat with AI Health Assistant"
        className="group fixed bottom-6 right-4 sm:right-6 z-[990] flex h-13 w-13 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-gradient-to-tr from-[#06A3DA] to-[#0B1F3F] text-white shadow-xl shadow-[#06A3DA]/30 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer border-2 border-white"
      >
        <Sparkles className="w-6 h-6 nb-bot-bob text-white" />
        <span className="absolute bottom-1 right-1 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
        <span className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 translate-x-2 rounded-xl bg-[#0B1F3F] px-3 py-1.5 font-outfit text-xs font-bold text-white opacity-0 shadow-lg transition-all group-hover:translate-x-0 group-hover:opacity-100 whitespace-nowrap hidden sm:block">
          Ask AI Healthcare Bot
        </span>
      </button>

      {/* SOS Modal Dialog */}
      <SOSModal
        stage={sosStage}
        form={sosForm}
        onField={updateSOSField}
        onLocate={detectLocation}
        locating={locating}
        locationError={locationError}
        onSubmit={submitSOS}
        onClose={closeSOS}
        onCancel={cancelSOS}
        ambulance={ambulance}
      />

      {/* Appointment Modal Component */}
      <AppointmentModal
        isOpen={appointmentModalOpen}
        initialType={appointmentInitialType}
        onClose={() => setAppointmentModalOpen(false)}
      />

      {/* Patient Sign In / Sign Up Modal */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={({ name }) => {
          setIsLoggedIn(true);
          setUserName(name || 'Guest');
        }}
      />

      {/* Prescription File Upload & Camera Scan Modal */}
      <PrescriptionUploadModal
        isOpen={rxModalOpen}
        initialMode={rxModalMode}
        onClose={() => setRxModalOpen(false)}
      />
    </div>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={null}>
      <NavbarInner />
    </Suspense>
  );
}