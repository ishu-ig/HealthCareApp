import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";

import { getDoctor } from "../Redux/ActionCreators/DoctorActionCreators";
import { getNurse } from "../Redux/ActionCreators/NurseActionCreators";
import { getHospital } from "../Redux/ActionCreators/HospitalActionCreators";
import { getLab } from "../Redux/ActionCreators/LabActionCreators";
import { getMedicine } from "../Redux/ActionCreators/MedicineActionCreators";
import { getDoctorAppointment } from "../Redux/ActionCreators/DoctorAppointmentActionCreators";
import { getMedicineCheckout } from "../Redux/ActionCreators/MedicineCheckoutActionCreators";
import { getLabtestCheckout } from "../Redux/ActionCreators/LabtestCheckoutActionCreators";
import { getUser } from "../Redux/ActionCreators/UserActionCreators";
import { getContactUs } from "../Redux/ActionCreators/ContactUsActionCreators";

const PIE_COLORS = ["#4f46e5", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="p-2 px-3 rounded-3 shadow-lg border animate-scale-in"
        style={{
          background: "rgba(15, 23, 42, 0.95)",
          color: "#ffffff",
          backdropFilter: "blur(8px)",
          fontSize: "0.82rem",
          borderColor: "rgba(255,255,255,0.1)",
        }}
      >
        <p className="fw-bold mb-1 text-white-50 border-bottom pb-1" style={{ fontSize: "0.75rem" }}>
          {label}
        </p>
        {payload.map((entry, index) => (
          <div key={index} className="d-flex align-items-center justify-content-between gap-3 my-1">
            <span style={{ color: entry.color || entry.fill }}>{entry.name}:</span>
            <strong className="text-white">
              {typeof entry.value === "number" && entry.name.toLowerCase().includes("revenue")
                ? `₹${entry.value.toLocaleString("en-IN")}`
                : entry.value}
            </strong>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function Home() {
  const dispatch = useDispatch();

  const DoctorStateData = useSelector((state) => state.DoctorStateData) || [];
  const NurseStateData = useSelector((state) => state.NurseStateData) || [];
  const HospitalStateData = useSelector((state) => state.HospitalStateData) || [];
  const LabStateData = useSelector((state) => state.LabStateData) || [];
  const MedicineStateData = useSelector((state) => state.MedicineStateData) || [];
  const DoctorAppointmentStateData = useSelector((state) => state.DoctorAppointmentStateData) || [];
  const MedicineCheckoutStateData = useSelector((state) => state.MedicineCheckoutStateData) || [];
  const LabtestCheckoutStateData = useSelector((state) => state.LabtestCheckoutStateData) || [];
  const UserStateData = useSelector((state) => state.UserStateData) || [];
  const ContactUsStateData = useSelector((state) => state.ContactUsStateData) || [];

  useEffect(() => {
    dispatch(getDoctor());
    dispatch(getNurse());
    dispatch(getHospital());
    dispatch(getLab());
    dispatch(getMedicine());
    dispatch(getDoctorAppointment());
    dispatch(getMedicineCheckout());
    dispatch(getLabtestCheckout());
    dispatch(getUser());
    dispatch(getContactUs());
  }, [dispatch]);

  const role = localStorage.getItem("role") || "user";
  const userName = localStorage.getItem("name") || "Administrator";

  const totalRevenue =
    MedicineCheckoutStateData.reduce((acc, curr) => acc + (curr.total || 0), 0) +
    LabtestCheckoutStateData.reduce((acc, curr) => acc + (curr.total || 0), 0);

  const stats = [
    {
      title: "Verified Doctors",
      value: DoctorStateData.length || 0,
      icon: "bi-person-badge-fill",
      gradient: "linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)",
      badge: "+14% new",
      link: "/doctor",
      subtext: "Across all clinical departments",
    },
    {
      title: "Active Consultations",
      value: DoctorAppointmentStateData.length || 0,
      icon: "bi-calendar2-check-fill",
      gradient: "linear-gradient(135deg, #0f766e 0%, #10b981 100%)",
      badge: "Real-time",
      link: "/appointment",
      subtext: "Doctor & Patient bookings",
    },
    {
      title: "Registered Patients",
      value: UserStateData.length || 0,
      icon: "bi-people-fill",
      gradient: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
      badge: "Active",
      link: "/user",
      subtext: "Patient records & accounts",
    },
    {
      title: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      icon: "bi-wallet2",
      gradient: "linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)",
      badge: "Pharmacy & Labs",
      link: "/medicineOrders",
      subtext: "Total processed transactions",
    },
  ];

  const appointmentStatusData = [
    {
      name: "Confirmed",
      value: DoctorAppointmentStateData.filter((a) => a.appointmentStatus === "Confirmed").length || 4,
    },
    {
      name: "Pending",
      value: DoctorAppointmentStateData.filter((a) => a.appointmentStatus === "Pending").length || 2,
    },
    {
      name: "Completed",
      value: DoctorAppointmentStateData.filter((a) => a.appointmentStatus === "Completed").length || 6,
    },
    {
      name: "Cancelled",
      value: DoctorAppointmentStateData.filter((a) => a.appointmentStatus === "Cancelled").length || 1,
    },
  ];

  const weeklyActivityData = [
    { day: "Mon", consultations: 14, pharmacyOrders: 8, labBookings: 6 },
    { day: "Tue", consultations: 22, pharmacyOrders: 15, labBookings: 10 },
    { day: "Wed", consultations: 18, pharmacyOrders: 12, labBookings: 8 },
    { day: "Thu", consultations: 26, pharmacyOrders: 19, labBookings: 14 },
    { day: "Fri", consultations: 34, pharmacyOrders: 25, labBookings: 18 },
    { day: "Sat", consultations: 29, pharmacyOrders: 22, labBookings: 16 },
    { day: "Sun", consultations: 12, pharmacyOrders: 10, labBookings: 5 },
  ];

  return (
    <main className="dashboard-content animate-fade-in">
      <div className="container-fluid px-3 px-lg-4 py-4">
        {/* Luxury Hero Banner */}
        <div
          className="panel mb-4 text-white position-relative overflow-hidden shadow-lg border-0"
          style={{
            background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #1e293b 100%)",
            borderRadius: "16px",
            padding: "2rem",
          }}
        >
          {/* Ambient Glow Bubbles */}
          <div
            className="position-absolute"
            style={{
              top: "-40px",
              right: "-40px",
              width: "240px",
              height: "240px",
              background: "radial-gradient(circle, rgba(99, 102, 241, 0.35) 0%, rgba(99, 102, 241, 0) 70%)",
              borderRadius: "50%",
              pointerEvents: "none",
            }}
          />
          <div
            className="position-absolute"
            style={{
              bottom: "-30px",
              left: "20%",
              width: "200px",
              height: "200px",
              background: "radial-gradient(circle, rgba(16, 185, 129, 0.25) 0%, rgba(16, 185, 129, 0) 70%)",
              borderRadius: "50%",
              pointerEvents: "none",
            }}
          />

          <div className="row align-items-center position-relative" style={{ zIndex: 2 }}>
            <div className="col-lg-8">
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="badge bg-indigo-500 bg-opacity-25 text-indigo-300 border border-indigo-400 border-opacity-25 px-2.5 py-1 rounded-pill" style={{ fontSize: "0.75rem", background: "rgba(99, 102, 241, 0.2)" }}>
                  <span className="status-dot-sm me-1 d-inline-block" style={{ width: 6, height: 6, background: "#10b981", borderRadius: "50%" }}></span>
                  Healthcare Cloud Online
                </span>
                <span className="text-white-50 small">•</span>
                <span className="text-white-50 small">Role: {role.toUpperCase()}</span>
              </div>

              <h1 className="h2 text-white fw-bold mb-2" style={{ letterSpacing: "-0.02em" }}>
                Welcome back, {userName}!
              </h1>
              <p className="text-white-50 mb-3" style={{ maxWidth: "560px", fontSize: "0.92rem", lineHeight: 1.6 }}>
                Real-time operational dashboard for medical appointments, pharmacy orders, pathology diagnostic testing, and health staff management.
              </p>

              <div className="d-flex flex-wrap gap-2 pt-1">
                <Link to="/doctor" className="btn btn-primary btn-sm px-3 shadow-sm">
                  <i className="bi bi-person-badge-fill me-1"></i> Doctors Portal
                </Link>
                <Link to="/medicine" className="btn btn-dark btn-sm px-3 border border-secondary border-opacity-50">
                  <i className="bi bi-capsule me-1"></i> Pharmacy Catalogue
                </Link>
                <Link to="/labTest" className="btn btn-dark btn-sm px-3 border border-secondary border-opacity-50">
                  <i className="bi bi-eyedropper me-1"></i> Lab Test Packages
                </Link>
              </div>
            </div>

            <div className="col-lg-4 d-none d-lg-flex justify-content-end">
              <div
                className="rounded-4 d-grid place-items-center position-relative glow-pulse"
                style={{
                  width: "110px",
                  height: "110px",
                  background: "linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.03))",
                  backdropFilter: "blur(16px)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                }}
              >
                <i className="bi bi-heart-pulse-fill text-white fs-1"></i>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Interactive Stat Cards with Fluid Hover Animation */}
        <section className="row g-3 mb-4">
          {stats.map((stat, i) => (
            <div key={i} className="col-12 col-sm-6 col-xl-3">
              <Link to={stat.link} className="text-decoration-none">
                <div className="metric-card-interactive h-100 p-3">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <span className="text-muted small fw-bold text-uppercase d-block" style={{ letterSpacing: "0.04em", fontSize: "0.72rem" }}>
                        {stat.title}
                      </span>
                      <h3 className="fw-bold text-dark mb-0 mt-1" style={{ letterSpacing: "-0.02em" }}>
                        {stat.value}
                      </h3>
                    </div>
                    <div
                      className="metric-icon-wrap text-white shadow-sm"
                      style={{ background: stat.gradient, width: 44, height: 44, borderRadius: "12px" }}
                    >
                      <i className={`bi ${stat.icon}`}></i>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-top d-flex align-items-center justify-content-between small">
                    <span className="badge bg-light text-muted border px-2 py-0.5" style={{ fontSize: "0.72rem" }}>
                      {stat.badge}
                    </span>
                    <span className="fw-bold text-primary d-flex align-items-center gap-1" style={{ fontSize: "0.78rem" }}>
                      Explore <i className="bi bi-arrow-right"></i>
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </section>

        {/* Dynamic Analytics & Breakdown */}
        <div className="row g-3 mb-4">
          <div className="col-12 col-xl-8">
            <div className="panel h-100 animate-slide-up">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h5 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                    <i className="bi bi-graph-up-arrow text-primary"></i> Consultations & Pharmacy Telemetry
                  </h5>
                  <small className="text-muted">Weekly trends in medical services and product delivery</small>
                </div>
                <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">
                  7-Day Metric
                </span>
              </div>

              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={weeklyActivityData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorConsult" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorPharma" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="consultations"
                    name="Doctor Appointments"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorConsult)"
                  />
                  <Area
                    type="monotone"
                    dataKey="pharmacyOrders"
                    name="Medicine Orders"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorPharma)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="col-12 col-xl-4">
            <div className="panel h-100 animate-slide-up">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div>
                  <h5 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                    <i className="bi bi-pie-chart-fill text-primary"></i> Appointment Status
                  </h5>
                  <small className="text-muted">Breakdown by current state</small>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie
                    data={appointmentStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={82}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {appointmentStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: "0.78rem" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Operational Table & Quick Action Panel */}
        <div className="row g-3">
          <div className="col-12 col-xl-8">
            <div className="panel animate-fade-in">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                  <i className="bi bi-clock-history text-primary"></i> Recent Patient Appointments
                </h5>
                <Link to="/doctor" className="btn btn-outline-primary btn-sm px-2 py-1">
                  View All Appointments
                </Link>
              </div>

              <div className="table-responsive">
                <table className="table modern-table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Attending Doctor</th>
                      <th>Scheduled Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DoctorAppointmentStateData.length > 0 ? (
                      DoctorAppointmentStateData.slice(0, 5).map((apt, idx) => (
                        <tr key={apt._id || idx}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <span className="avatar-img avatar-sm bg-primary-subtle text-primary fw-bold d-grid place-items-center rounded-circle border">
                                {apt.user?.name ? apt.user.name.charAt(0).toUpperCase() : "P"}
                              </span>
                              <strong className="text-dark">{apt.user?.name || "Registered Patient"}</strong>
                            </div>
                          </td>
                          <td>
                            <span className="text-muted fw-semibold">Dr. {apt.doctor?.name || "Consultant"}</span>
                          </td>
                          <td>
                            <small className="text-muted">{apt.date || "Scheduled Today"}</small>
                          </td>
                          <td>
                            <span className="badge badge-status-active">
                              <span className="status-dot-sm me-1"></span>
                              {apt.appointmentStatus || "Confirmed"}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="text-center py-4 text-muted">
                          <i className="bi bi-inbox fs-2 d-block mb-1 text-muted opacity-50"></i>
                          No patient appointments recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-4">
            <div className="panel animate-fade-in h-100">
              <h5 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                <i className="bi bi-lightning-charge-fill text-warning"></i> Quick Operations
              </h5>
              <div className="row g-2">
                {[
                  { name: "Add Doctor", icon: "bi-person-plus-fill", to: "/doctor/create", color: "#4f46e5" },
                  { name: "Add Medicine", icon: "bi-capsule", to: "/medicine/create", color: "#10b981" },
                  { name: "Add Lab Test", icon: "bi-eyedropper", to: "/labTest/create", color: "#8b5cf6" },
                  { name: "Add Hospital", icon: "bi-hospital-fill", to: "/hospital/create", color: "#f59e0b" },
                  { name: "Manufacturers", icon: "bi-buildings-fill", to: "/manufacturer", color: "#06b6d4" },
                  { name: "Support Queries", icon: "bi-headset", to: "/contactus", color: "#ef4444" },
                ].map((item, idx) => (
                  <div key={idx} className="col-6">
                    <Link
                      to={item.to}
                      className="d-flex align-items-center gap-2 p-2 rounded-3 text-decoration-none border bg-light text-dark h-100 shadow-sm"
                      style={{ fontSize: "0.8rem", fontWeight: 600, borderLeft: `3px solid ${item.color}` }}
                    >
                      <i className={`bi ${item.icon}`} style={{ color: item.color, fontSize: "1.1rem" }}></i>
                      <span>{item.name}</span>
                    </Link>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-top">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small text-muted">Diagnostic Pathology Labs</span>
                  <span className="badge bg-primary-subtle text-primary border">{LabStateData.length} Centers</span>
                </div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small text-muted">Specialized Departments</span>
                  <span className="badge bg-success-subtle text-success border">{HospitalStateData.length} Units</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="small text-muted">Total Nursing Staff</span>
                  <span className="badge bg-info-subtle text-info border">{NurseStateData.length} Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
