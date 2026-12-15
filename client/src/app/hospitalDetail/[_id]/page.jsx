'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Award,
  Stethoscope,
  ChevronRight,
  ArrowLeft,
  Users,
  ShieldCheck,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { getHospital } from '@/Redux/ActionCreators/HospitalActionCreators';
import { getDoctor } from '@/Redux/ActionCreators/DoctorActionCreators';
import DoctorCard from '@/Components/DoctorCard';

export default function HospitalDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const _id = params?._id || params?.id || searchParams?.get('id') || searchParams?.get('_id');
  const router = useRouter();
  const dispatch = useDispatch();

  const HospitalStateData = useSelector((s) => s.HospitalStateData) || [];
  const DoctorStateData = useSelector((s) => s.DoctorStateData) || [];

  const [fetchedHospital, setFetchedHospital] = useState(null);
  const [fetchDone, setFetchDone] = useState(false);

  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_SERVER || 'http://localhost:8000';

  useEffect(() => {
    dispatch(getHospital());
    dispatch(getDoctor());
  }, [dispatch]);

  // Direct fetch by ID so cold page loads work before Redux populates
  useEffect(() => {
    if (!_id) return;
    let alive = true;
    (async () => {
      try {
        const res = await fetch(`${BACKEND}/api/hospital/${_id}`);
        const json = await res.json();
        if (alive && json.result === 'Done' && json.data) {
          setFetchedHospital(json.data);
        }
      } catch {
        /* fallback to Redux */
      } finally {
        if (alive) setFetchDone(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [_id, BACKEND]);

  const hospital = useMemo(
    () => fetchedHospital || HospitalStateData.find((h) => String(h._id) === String(_id)) || null,
    [fetchedHospital, HospitalStateData, _id]
  );

  const hospitalDoctors = useMemo(() => {
    if (!_id) return [];
    return DoctorStateData.filter(
      (d) => String(d.hospital?._id || d.hospital) === String(_id)
    );
  }, [DoctorStateData, _id]);

  if (!hospital && !fetchDone && HospitalStateData.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!hospital && fetchDone) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-3">
            <Building2 className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-1">Hospital Not Found</h2>
          <p className="text-xs text-slate-500 mb-5">
            The hospital profile may have been removed or the link is invalid.
          </p>
          <Link
            href="/hospitals"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs shadow-sm transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Browse All Hospitals
          </Link>
        </div>
      </div>
    );
  }

  const pic = Array.isArray(hospital?.pic) ? hospital.pic[0] : hospital?.pic;
  const picUrl = pic ? (pic.startsWith('http') ? pic : `${BACKEND}/${pic}`) : null;
  const city = String(hospital?.city?.name || hospital?.city || '');
  const fullAddress = [hospital?.address, city, hospital?.state, hospital?.pincode]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-slate-800">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <Link href="/hospitals" className="hover:text-slate-800">
            Hospitals
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-semibold text-slate-900 truncate max-w-xs">{hospital?.name}</span>
        </nav>

        {/* Hospital Hero Banner */}
        <div className="rounded-3xl border border-slate-200/80 bg-white shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:p-8 items-center">
          <div className="md:col-span-5 h-64 md:h-72 rounded-2xl overflow-hidden bg-sky-50 flex items-center justify-center relative">
            {picUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={picUrl} alt={hospital?.name} className="w-full h-full object-cover" />
            ) : (
              <Building2 className="w-20 h-20 text-sky-300" />
            )}
            {hospital?.accreditation && (
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-emerald-500 text-white text-[11px] font-bold shadow-md flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                {hospital.accreditation}
              </div>
            )}
          </div>

          <div className="md:col-span-7 space-y-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Clinical Facility
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                {hospital?.name}
              </h1>
              {hospital?.establishYear && (
                <p className="text-xs text-slate-500 mt-0.5">Established in {hospital.establishYear}</p>
              )}
            </div>

            <div className="space-y-2 text-sm text-slate-600">
              {fullAddress && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
                  <span>{fullAddress}</span>
                </div>
              )}
              {hospital?.phone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-sky-600 flex-shrink-0" />
                  <a href={`tel:${hospital.phone}`} className="hover:text-sky-600 font-semibold">
                    {hospital.phone}
                  </a>
                </div>
              )}
              {hospital?.email && (
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-sky-600 flex-shrink-0" />
                  <a href={`mailto:${hospital.email}`} className="hover:text-sky-600">
                    {hospital.email}
                  </a>
                </div>
              )}
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/doctors"
                className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs shadow-md shadow-sky-500/20 transition"
              >
                Book Doctor at this Hospital
              </Link>
              <Link
                href="/contactus"
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
              >
                Contact Helpdesk
              </Link>
            </div>
          </div>
        </div>

        {/* Clinical Departments */}
        {hospital?.departments && hospital.departments.length > 0 && (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-sky-600" />
              Specialized Medical Departments
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {hospital.departments.map((dept, i) => {
                const deptName = typeof dept === 'object' ? dept?.name : String(dept);
                return (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 flex items-center gap-2 text-xs font-bold text-slate-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    <span>{deptName}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Doctors practicing at this Hospital */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-sky-600" />
              Doctors Practicing Here
            </h2>
            <Link
              href={hospital?.name ? `/doctors?hospital=${encodeURIComponent(hospital.name)}` : '/doctors'}
              className="text-xs font-bold text-sky-600 hover:underline"
            >
              View All Facility Doctors
            </Link>
          </div>

          {hospitalDoctors.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center text-xs text-slate-500">
              No doctors listed for this facility at the moment.{' '}
              <Link href="/doctors" className="text-sky-600 font-bold hover:underline">
                Browse our central specialist directory
              </Link>
              .
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {hospitalDoctors.map((doc) => (
                <DoctorCard key={doc._id} item={doc} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

