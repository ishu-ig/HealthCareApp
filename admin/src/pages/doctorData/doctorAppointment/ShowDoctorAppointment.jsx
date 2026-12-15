import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getDoctorAppointment,
  updateDoctorAppointment,
} from "../../../Redux/ActionCreators/DoctorAppointmentActionCreators";

function refDisplay(field, fallback = "—") {
  if (!field) return fallback;
  return typeof field === "object" ? field.name || field._id || fallback : field;
}

function refId(field) {
  if (!field) return "";
  return typeof field === "object" ? field._id ?? "" : field;
}

function getInitials(name) {
  if (!name || typeof name !== "string") return "P";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

const STATUS_CONFIG = {
  Pending: { bg: "bg-warning-subtle text-warning-emphasis border-warning-subtle", dot: "bg-warning" },
  Accepted: { bg: "bg-info-subtle text-info-emphasis border-info-subtle", dot: "bg-info" },
  "In Progress": { bg: "bg-primary-subtle text-primary border-primary-subtle", dot: "bg-primary" },
  Completed: { bg: "bg-success-subtle text-success border-success-subtle", dot: "bg-success" },
  Cancelled: { bg: "bg-danger-subtle text-danger border-danger-subtle", dot: "bg-danger" },
};

export default function ShowDoctorAppointment() {
  const { _AppointmentId } = useParams();
  const DoctorAppointmentStateData = useSelector((s) => s.DoctorAppointmentStateData);
  const dispatch = useDispatch();

  const [data, setData] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState("");
  const [saved, setSaved] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  const role = localStorage.getItem("role") || "doctor";
  const uid = localStorage.getItem("userid") || "";

  useEffect(() => {
    dispatch(getDoctorAppointment());
  }, [dispatch]);

  useEffect(() => {
    if (DoctorAppointmentStateData?.length) {
      const item = DoctorAppointmentStateData.find((x) => x._id === _AppointmentId);
      if (item) {
        setData({ ...item });
        setPaymentStatus(item.paymentStatus || "Pending");
        setNotFound(false);
      } else {
        setNotFound(true);
      }
    }
  }, [DoctorAppointmentStateData, _AppointmentId]);

  function updateRecord() {
    if (window.confirm("Are you sure you want to update the payment status?")) {
      const updated = { ...data, paymentStatus };
      dispatch(updateDoctorAppointment(updated));
      setData(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  }

  const isCancelled = data?.status === "Cancelled";
  const isCompleted = data?.status === "Completed" && data?.paymentStatus === "Done";
  const canUpdate = data && data.status !== "Cancelled" && data.paymentStatus !== "Done";
  const isVideo =
    data?.appointmentMode?.toLowerCase().includes("video") ||
    data?.appointmentMode?.toLowerCase().includes("online") ||
    Boolean(data?.meetingRoomId);

  if (notFound) {
    return (
      <main className="dashboard-content">
        <div className="container-fluid px-3 px-lg-4 py-4">
          <div className="panel text-center py-5">
            <i className="bi bi-calendar-x fs-1 text-danger mb-3 d-block"></i>
            <h1 className="h4 mb-2">Appointment Not Found</h1>
            <p className="text-muted mb-3">
              The appointment identifier does not match any record in the system.
            </p>
            <Link to={`/${role}/${uid}/docAppointment`} className="btn btn-outline-secondary btn-sm">
              <i className="bi bi-arrow-left me-1"></i> Back to Appointments
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="dashboard-content">
        <div className="container-fluid px-3 px-lg-4 py-5 d-flex align-items-center justify-content-center" style={{ minHeight: "50vh" }}>
          <div className="text-center">
            <div className="spinner-border text-primary mb-3"></div>
            <p className="text-muted small">Loading appointment records...</p>
          </div>
        </div>
      </main>
    );
  }

  const patientName = refDisplay(data.user);
  const patientInitials = getInitials(patientName);
  const statusBadge = STATUS_CONFIG[data.status] || {
    bg: "bg-secondary-subtle text-secondary border-secondary-subtle",
    dot: "bg-secondary",
  };

  const patientId = refId(data.user);
  const meetingUrl = data.meetingLink || `${window.location.origin}/video-consultation?roomId=${data.meetingRoomId || "telehealth-live"}`;

  function copyMeetingLink() {
    navigator.clipboard.writeText(meetingUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">

        {/* ── Page Header ────────────────────────────────────────── */}
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-calendar2-heart-fill" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Clinical Workspace</p>
              <h1 className="h3 mb-1">Appointment Overview</h1>
              <div className="d-flex flex-wrap align-items-center gap-2 mt-1">
                <span className="badge bg-primary rounded-pill px-3 py-1 fw-bold fs-6 shadow-sm">
                  Sequence #{data.sequenceNo || 1}
                </span>
                <span className="text-muted small font-monospace">ID: {data._id}</span>
              </div>
            </div>
          </div>

          <div className="heading-actions d-flex flex-wrap gap-2 align-items-center">
            <span className={`badge rounded-pill border px-3 py-1.5 d-inline-flex align-items-center gap-1.5 ${statusBadge.bg}`}>
              <span className={`rounded-circle ${statusBadge.dot}`} style={{ width: 7, height: 7 }}></span>
              {data.status || "Pending"}
            </span>
            <span className={`badge rounded-pill border px-3 py-1.5 ${data.paymentStatus === "Done" ? "bg-success-subtle text-success border-success-subtle" : "bg-warning-subtle text-warning-emphasis border-warning-subtle"}`}>
              Payment: {data.paymentStatus || "Pending"}
            </span>
            <Link className="btn btn-outline-secondary btn-sm rounded-pill px-3" to={`/${role}/${uid}/docAppointment`}>
              <i className="bi bi-arrow-left me-1"></i> Back to Appointments
            </Link>
          </div>
        </div>

        {/* ── Status Alerts ──────────────────────────────────────── */}
        {saved && (
          <div className="alert alert-success d-flex align-items-center gap-2 py-2.5 mb-3" role="alert">
            <i className="bi bi-check-circle-fill fs-5"></i>
            <span>Appointment payment status updated successfully.</span>
          </div>
        )}

        {isCancelled && (
          <div className="alert alert-danger d-flex align-items-center gap-2 py-2.5 mb-3" role="alert">
            <i className="bi bi-x-circle-fill fs-5"></i>
            <span>This appointment has been cancelled. Further updates are locked.</span>
          </div>
        )}

        {/* ── Main Grid ──────────────────────────────────────────── */}
        <section className="row g-3">

          {/* ══ TELEHEALTH VIDEO CONSOLE (If video consultation) ══ */}
          {isVideo && (
            <div className="col-12">
              <div
                className="panel p-4"
                style={{
                  background: "linear-gradient(135deg, rgba(14, 165, 233, 0.04) 0%, rgba(99, 102, 241, 0.04) 100%)",
                  border: "1px solid rgba(14, 165, 233, 0.3)",
                }}
              >
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <span className="badge bg-info text-white rounded-pill px-2.5 py-1">
                        <i className="bi bi-camera-video-fill me-1"></i> Telehealth Console
                      </span>
                      <span className={`badge rounded-pill px-2.5 py-1 ${data.callStatus === "Ongoing" ? "bg-danger text-white animate-pulse" : "bg-light text-dark border"}`}>
                        Call: {data.callStatus || "Scheduled"}
                      </span>
                    </div>
                    <h2 className="h5 fw-bold mb-1 text-dark">Live Video Consultation</h2>
                    <p className="text-muted small mb-2">
                      Secure encrypted telehealth room for real-time video, audio, and clinical notes.
                    </p>
                    <div className="d-flex flex-wrap align-items-center gap-2 font-monospace small">
                      <span className="text-muted">Room:</span>
                      <code className="bg-white border rounded px-2 py-1 text-primary fw-bold">
                        {data.meetingRoomId || "telehealth-live"}
                      </code>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary rounded-pill px-2.5 py-0.5"
                        onClick={copyMeetingLink}
                      >
                        <i className={`bi ${copied ? "bi-check2 text-success" : "bi-clipboard"} me-1`}></i>
                        {copied ? "Copied!" : "Copy Patient Link"}
                      </button>
                    </div>
                  </div>

                  <div className="text-md-end flex-shrink-0">
                    <Link
                      to={`/${role}/${uid}/video-consultation/${data._id}`}
                      className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-sm d-inline-flex align-items-center gap-2"
                      style={{ background: "linear-gradient(135deg, #0284c7, #4f46e5)", border: "none" }}
                    >
                      <i className="bi bi-camera-video-fill fs-5"></i>
                      <span>Launch Consultation</span>
                    </Link>
                  </div>
                </div>

                {data.doctorNotes && (
                  <div className="mt-3 pt-3 border-top">
                    <small className="text-muted fw-bold d-block mb-1">Recorded Clinical Notes:</small>
                    <p className="small mb-0 text-dark bg-white p-3 rounded border" style={{ whiteSpace: "pre-line" }}>
                      {data.doctorNotes}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══ PATIENT PROFILE SNAPSHOT ══ */}
          <div className="col-12 col-lg-5">
            <div className="panel h-100 p-4">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h2 className="h6 text-uppercase fw-bold text-muted mb-0 letter-spacing-1">
                  Patient Information
                </h2>
                {patientId && (
                  <Link
                    to={`/${role}/${uid}/docPatient/view/${patientId}`}
                    className="small text-primary text-decoration-none fw-semibold"
                  >
                    Full Dossier <i className="bi bi-arrow-right"></i>
                  </Link>
                )}
              </div>

              <div className="d-flex align-items-center gap-3 p-3 bg-light rounded-3 mb-3 border">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0 shadow-sm"
                  style={{
                    width: 52,
                    height: 52,
                    background: "linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)",
                    fontSize: "1.1rem",
                  }}
                >
                  {patientInitials}
                </div>
                <div className="min-w-0">
                  <h3 className="h6 fw-bold mb-0 text-dark text-truncate">{patientName}</h3>
                  <small className="text-muted d-block text-truncate">
                    {data.user?.email || "No email on record"}
                  </small>
                </div>
              </div>

              <div className="d-flex flex-column gap-2.5 small">
                <div className="d-flex align-items-center justify-content-between py-1 border-bottom">
                  <span className="text-muted"><i className="bi bi-telephone me-2 text-primary"></i>Phone</span>
                  <span className="fw-semibold text-dark">{data.user?.phone || "—"}</span>
                </div>
                <div className="d-flex align-items-center justify-content-between py-1 border-bottom">
                  <span className="text-muted"><i className="bi bi-geo-alt me-2 text-primary"></i>Location</span>
                  <span className="fw-semibold text-dark text-end">
                    {[data.user?.city, data.user?.state].filter(Boolean).join(", ") || "—"}
                  </span>
                </div>
                <div className="d-flex align-items-center justify-content-between py-1 border-bottom">
                  <span className="text-muted"><i className="bi bi-mailbox me-2 text-primary"></i>Postal PIN</span>
                  <span className="fw-semibold text-dark">{data.user?.pin || "—"}</span>
                </div>
              </div>

              <div className="mt-4 pt-2">
                <Link
                  to={`/${role}/${uid}/prescription/create?appointmentId=${data._id}&patientId=${patientId}&doctorId=${refId(data.doctor)}&hospitalId=${refId(data.hospital)}`}
                  className="btn btn-outline-primary btn-sm w-100 rounded-pill py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-1.5"
                >
                  <i className="bi bi-file-earmark-medical"></i>
                  <span>Issue New Prescription</span>
                </Link>
              </div>
            </div>
          </div>

          {/* ══ APPOINTMENT & CLINICAL DETAILS ══ */}
          <div className="col-12 col-lg-7">
            <div className="panel h-100 p-4">
              <h2 className="h6 text-uppercase fw-bold text-muted mb-3 letter-spacing-1">
                Consultation Details
              </h2>

              <div className="row g-3 small">
                <div className="col-sm-6">
                  <div className="p-3 bg-light rounded-3 border h-100">
                    <span className="text-muted d-block mb-1">Scheduled Date</span>
                    <strong className="text-dark fs-6 d-block">
                      <i className="bi bi-calendar3 me-1.5 text-primary"></i>
                      {data.date
                        ? new Date(data.date).toLocaleDateString("en-IN", {
                            weekday: "short",
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"}
                    </strong>
                  </div>
                </div>

                <div className="col-sm-6">
                  <div className="p-3 bg-light rounded-3 border h-100">
                    <span className="text-muted d-block mb-1">Consultation Time</span>
                    <strong className="text-dark fs-6 d-block">
                      <i className="bi bi-clock me-1.5 text-primary"></i>
                      {data.appointmentTime || "Not specified"}
                    </strong>
                  </div>
                </div>

                <div className="col-sm-6">
                  <div className="p-3 bg-light rounded-3 border h-100">
                    <span className="text-muted d-block mb-1">Consultation Mode</span>
                    <strong className="text-dark d-block">
                      {isVideo ? (
                        <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-2.5 py-1">
                          <i className="bi bi-camera-video me-1"></i> Telehealth Video
                        </span>
                      ) : (
                        <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle rounded-pill px-2.5 py-1">
                          <i className="bi bi-building me-1"></i> In-Clinic Visit
                        </span>
                      )}
                    </strong>
                  </div>
                </div>

                <div className="col-sm-6">
                  <div className="p-3 bg-light rounded-3 border h-100">
                    <span className="text-muted d-block mb-1">Service Type</span>
                    <strong className="text-dark d-block">
                      {data.serviceType || "Standard Medical Consultation"}
                    </strong>
                  </div>
                </div>

                <div className="col-sm-6">
                  <div className="p-3 bg-light rounded-3 border h-100">
                    <span className="text-muted d-block mb-1">Assigned Doctor</span>
                    <strong className="text-dark d-block">
                      {refDisplay(data.doctor, "Dr. Physician")}
                    </strong>
                  </div>
                </div>

                <div className="col-sm-6">
                  <div className="p-3 bg-light rounded-3 border h-100">
                    <span className="text-muted d-block mb-1">Hospital / Clinic</span>
                    <strong className="text-dark d-block">
                      {refDisplay(data.hospital, "Main Healthcare Facility")}
                    </strong>
                  </div>
                </div>
              </div>

              {/* ══ BILLING & PAYMENT SUITE ══ */}
              <div className="mt-4 pt-3 border-top">
                <h3 className="h6 text-uppercase fw-bold text-muted mb-3 letter-spacing-1">
                  Billing & Payment Status
                </h3>
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 bg-light rounded-3 border mb-3">
                  <div>
                    <span className="text-muted small d-block">Consultation Fee</span>
                    <span className="fs-4 fw-bold text-dark">₹{data.fees ?? 0}</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <span className="text-muted small">Status:</span>
                    <span className={`badge rounded-pill px-3 py-1.5 ${data.paymentStatus === "Done" ? "bg-success text-white" : "bg-warning text-dark"}`}>
                      {data.paymentStatus === "Done" ? "Paid" : "Pending"}
                    </span>
                  </div>
                  {data.rppid && (
                    <div className="w-100 border-top pt-2 mt-1">
                      <small className="text-muted">
                        Transaction ID: <span className="font-monospace text-dark">{data.rppid}</span>
                      </small>
                    </div>
                  )}
                </div>

                {canUpdate && (
                  <div className="row g-2 align-items-center">
                    <div className="col-sm-7">
                      <select
                        className="form-select form-select-sm"
                        value={paymentStatus}
                        onChange={(e) => setPaymentStatus(e.target.value)}
                      >
                        <option value="Pending">Payment Pending</option>
                        <option value="Done">Payment Received (Done)</option>
                        <option value="Failed">Payment Failed</option>
                      </select>
                    </div>
                    <div className="col-sm-5">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm w-100 rounded-pill fw-semibold"
                        onClick={updateRecord}
                      >
                        <i className="bi bi-check2-circle me-1"></i> Update Status
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

        </section>

      </div>
    </main>
  );
}