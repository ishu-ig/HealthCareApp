'use client';

import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { createContactUs } from '@/Redux/ActionCreators/ContactUsActionCreators';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Headphones,
  HeartPulse,
  Activity,
  Building,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';

export default function ContactUsPage() {
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Full name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Enter a valid email address';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Contact number is required';
    } else if (!/^\d{10}$/.test(formData.phone.replace(/[^0-9]/g, ''))) {
      newErrors.phone = 'Enter a valid 10-digit phone number';
    }
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (!formData.message.trim()) {
      newErrors.message = 'Please provide details in the message';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const valErrors = validate();
    if (Object.keys(valErrors).length > 0) {
      setErrors(valErrors);
      return;
    }

    setSubmitting(true);
    setServerError('');

    try {
      // Dispatches Redux saga worker which posts to /api/contactus
      dispatch(
        createContactUs({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: Number(formData.phone.replace(/[^0-9]/g, '')),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
          active: true,
        })
      );

      setSubmitting(false);
      setSubmitted(true);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setSubmitting(false);
      setServerError(err.message || 'Unable to submit your message. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-10 px-4 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <div className="max-w-7xl mx-auto mb-10 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 text-sky-800 text-xs font-semibold uppercase tracking-wider mb-3">
          <Headphones className="w-3.5 h-3.5 text-sky-600" />
          24/7 Clinical Support & Help Desk
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
          How Can We Help You Today?
        </h1>
        <p className="mt-3 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
          Reach our dedicated patient care team for medical consultations, lab inquiries, prescription
          assistance, or hospital admissions.
        </p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Contact Info & Emergency Hotline */}
        <div className="lg:col-span-5 space-y-6">
          {/* Emergency Card */}
          <div className="bg-gradient-to-br from-rose-600 to-red-700 text-white rounded-2xl p-6 sm:p-7 shadow-xl relative overflow-hidden">
            <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
            <div className="flex items-center gap-2 text-rose-200 text-xs font-bold uppercase tracking-wider mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-300 animate-ping inline-block" />
              Critical Emergency
            </div>
            <h2 className="text-2xl font-black mb-1">Ambulance & Trauma SOS</h2>
            <p className="text-rose-100 text-sm mb-4">
              Immediate dispatch with onboard BLS/ALS equipment and emergency medical paramedics.
            </p>
            <div className="flex items-center gap-4">
              <a
                href="tel:+919875643210"
                className="inline-flex items-center gap-2 bg-white text-rose-700 hover:bg-rose-50 font-bold px-4 py-2.5 rounded-xl shadow transition"
              >
                <Phone className="w-4 h-4" />
                +91 98756 43210
              </a>
              <span className="text-xs text-rose-100 font-medium">Toll Free: 1800-419-4444</span>
            </div>
          </div>

          {/* Quick Contact Cards */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Building className="w-5 h-5 text-sky-600" />
              Flagship Medical Center
            </h3>

            <div className="space-y-3.5 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-sky-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-slate-800">Hospital Headquarters</strong>
                  <span>Plot 42, Healthcare Enclave, Institutional Area, Sector 62, Noida, NCR, India</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-sky-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-slate-800">Email Enquiries</strong>
                  <a href="mailto:support@healthcareplus.com" className="text-sky-600 hover:underline">
                    support@healthcareplus.com
                  </a>
                  <span className="block text-xs text-slate-400">Response time: &lt; 2 hours</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-sky-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-slate-800">Operational Hours</strong>
                  <span>Emergency & ICU: 24/7 All Days</span>
                  <span className="block text-xs text-slate-400">OPD Clinics: Mon – Sat (8:00 AM – 8:00 PM)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Department Directory Quick Links */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
              Direct Department Extensions
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <span className="font-semibold text-slate-800 block">Pharmacy Store</span>
                <span className="text-slate-500">Ext: #104</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <span className="font-semibold text-slate-800 block">Pathology Lab</span>
                <span className="text-slate-500">Ext: #108</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <span className="font-semibold text-slate-800 block">Blood Bank Unit</span>
                <span className="text-slate-500">Ext: #112</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <span className="font-semibold text-slate-800 block">Doctor OPD Desk</span>
                <span className="text-slate-500">Ext: #201</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Contact Form */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Send Us a Direct Message</h2>
              <p className="text-sm text-slate-500 mt-1">
                Fill out the form below. Our medical coordinators will get back to you shortly.
              </p>
            </div>

            {submitted ? (
              <div className="p-8 text-center bg-emerald-50 border border-emerald-200 rounded-2xl animate-fade-in">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-emerald-900 mb-1">Message Received Successfully!</h3>
                <p className="text-sm text-emerald-700 max-w-md mx-auto mb-5">
                  Thank you for contacting Healthcare Plus. A ticket has been created and our customer support
                  officer will follow up via phone or email within 2 hours.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl transition"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {serverError && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-rose-700 text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{serverError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Dr. Rajesh Sharma"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition ${
                        errors.name
                          ? 'border-rose-400 focus:ring-rose-200 bg-rose-50/20'
                          : 'border-slate-300 focus:border-sky-500 focus:ring-sky-100'
                      }`}
                    />
                    {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="e.g. rajesh@example.com"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition ${
                        errors.email
                          ? 'border-rose-400 focus:ring-rose-200 bg-rose-50/20'
                          : 'border-slate-300 focus:border-sky-500 focus:ring-sky-100'
                      }`}
                    />
                    {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="10-digit mobile number"
                      maxLength={12}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition ${
                        errors.phone
                          ? 'border-rose-400 focus:ring-rose-200 bg-rose-50/20'
                          : 'border-slate-300 focus:border-sky-500 focus:ring-sky-100'
                      }`}
                    />
                    {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Inquiry Subject <span className="text-rose-500">*</span>
                    </label>
                    <select
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 bg-white transition ${
                        errors.subject
                          ? 'border-rose-400 focus:ring-rose-200 bg-rose-50/20'
                          : 'border-slate-300 focus:border-sky-500 focus:ring-sky-100'
                      }`}
                    >
                      <option value="">Select subject category...</option>
                      <option value="Doctor Appointment Booking">Doctor Appointment Booking</option>
                      <option value="Diagnostic Lab Test Inquiry">Diagnostic Lab Test Inquiry</option>
                      <option value="Medicine Order & Delivery">Medicine Order & Delivery</option>
                      <option value="Home Nursing Care Support">Home Nursing Care Support</option>
                      <option value="Blood Bank Availability">Blood Bank Availability</option>
                      <option value="Billing & Insurance Claim">Billing & Insurance Claim</option>
                      <option value="General Feedback">General Feedback</option>
                    </select>
                    {errors.subject && <p className="text-xs text-rose-500 mt-1">{errors.subject}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Message / Question <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Describe your inquiry, patient reference ID (if any), or symptoms..."
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition ${
                      errors.message
                        ? 'border-rose-400 focus:ring-rose-200 bg-rose-50/20'
                        : 'border-slate-300 focus:border-sky-500 focus:ring-sky-100'
                    }`}
                  />
                  {errors.message && <p className="text-xs text-rose-500 mt-1">{errors.message}</p>}
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#06A3DA] hover:bg-[#0484B8] text-white font-bold text-sm rounded-xl shadow-md transition disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send Message
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

