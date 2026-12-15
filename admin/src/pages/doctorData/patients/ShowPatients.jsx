import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getUser,
  updateUser,
} from "../../../Redux/ActionCreators/UserActionCreators";

function getInitials(name) {
  if (!name || typeof name !== "string") return "PT";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function refListDisplay(list) {
  if (!Array.isArray(list) || list.length === 0) return [];
  return list;
}

export default function ShowPatientDetails() {
  const { _PatientId } = useParams();
  const UserStateData = useSelector((s) => s.UserStateData);
  const dispatch = useDispatch();

  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [saved, setSaved] = useState(false);

  const role = localStorage.getItem("role") || "doctor";
  const uid = localStorage.getItem("userid") || "";

  useEffect(() => {
    dispatch(getUser());
  }, [dispatch]);

  useEffect(() => {
    if (UserStateData?.length) {
      const item = UserStateData.find((x) => x._id === _PatientId);
      if (item) {
        setData({ ...item });
        setNotFound(false);
      } else {
        setNotFound(true);
      }
    }
  }, [UserStateData, _PatientId]);

  function toggleActive() {
    if (
      window.confirm(
        `Are you sure you want to mark this patient as ${data.active ? "Inactive" : "Active"}?`
      )
    ) {
      const updated = { ...data, active: !data.active };
      dispatch(updateUser(updated));
      setData(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  }

  if (notFound) {
    return (
      <main className="dashboard-content">
        <div className="container-fluid px-3 px-lg-4 py-4">
          <div className="panel text-center py-5">
            <i className="bi bi-person-x fs-1 text-danger mb-3 d-block"></i>
            <h1 className="h4 mb-2">Patient Dossier Not Found</h1>
            <p className="text-muted mb-3">
              The requested patient ID does not correspond to any registered record.
            </p>
            <Link to={`/${role}/${uid}/patients`} className="btn btn-outline-secondary btn-sm rounded-pill px-3">
              <i className="bi bi-arrow-left me-1"></i> Back to Patients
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
            <p className="text-muted small">Loading patient profile...</p>
          </div>
        </div>
      </main>
    );
  }

  const prescriptions = refListDisplay(data.prescription);
  const labReports = refListDisplay(data.labReport);
  const initials = getInitials(data.name);

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">

        {/* ── Page Header ────────────────────────────────────────── */}
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-person-badge-fill" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Doctor Workspace</p>
              <h1 className="h3 mb-1">Patient Profile Dossier</h1>
              <p className="text-muted mb-0 font-monospace small">Patient ID: {data._id}</p>
            </div>
          </div>
          <div className="heading-actions d-flex flex-wrap gap-2 align-items-center">
            <Link
              to={`/${role}/${uid}/prescription/create?patientId=${data._id}`}
              className="btn btn-primary btn-sm rounded-pill px-3 shadow-sm d-inline-flex align-items-center gap-1.5"
            >
              <i className="bi bi-file-earmark-plus"></i>
              <span>Write Prescription</span>
            </Link>
            <Link className="btn btn-outline-secondary btn-sm rounded-pill px-3" to={`/${role}/${uid}/patients`}>
              <i className="bi bi-arrow-left me-1"></i> Back to Patients
            </Link>
          </div>
        </div>

        {/* Status Toast Alert */}
        {saved && (
          <div className="alert alert-success d-flex align-items-center gap-2 py-2.5 mb-3" role="alert">
            <i className="bi bi-check-circle-fill fs-5"></i>
            <span>Patient record updated successfully.</span>
          </div>
        )}

        {/* ── Hero Profile Card ──────────────────────────────────── */}
        <section className="panel mb-4 p-4">
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3.5">
              {data.pic ? (
                <img
                  src={data.pic}
                  alt={data.name}
                  className="rounded-circle border shadow-sm"
                  style={{ width: 72, height: 72, objectFit: "cover" }}
                />
              ) : (
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold shadow-sm"
                  style={{
                    width: 72,
                    height: 72,
                    background: "linear-gradient(135deg, #4f46e5 0%, #10b981 100%)",
                    fontSize: "1.6rem",
                  }}
                >
                  {initials}
                </div>
              )}
              <div>
                <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                  <h2 className="h4 fw-bold mb-0 text-dark">{data.name || "Unnamed Patient"}</h2>
                  <span
                    className={`badge rounded-pill px-2.5 py-1 ${
                      data.active
                        ? "bg-success-subtle text-success border border-success-subtle"
                        : "bg-secondary-subtle text-secondary border border-secondary-subtle"
                    }`}
                  >
                    {data.active ? "Active Patient" : "Inactive Record"}
                  </span>
                  <span className="badge bg-light text-dark border rounded-pill px-2.5 py-1">
                    {data.role || "Patient"}
                  </span>
                </div>
                <div className="d-flex flex-wrap align-items-center gap-3 text-muted small">
                  <span>
                    <i className="bi bi-at me-0.5"></i>
                    {data.username || "no-username"}
                  </span>
                  {data.email && (
                    <span>
                      <i className="bi bi-envelope me-1 text-primary"></i>
                      {data.email}
                    </span>
                  )}
                  {data.phone && (
                    <span>
                      <i className="bi bi-telephone me-1 text-primary"></i>
                      {data.phone}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <button
                type="button"
                className={`btn btn-sm rounded-pill px-3 py-1.5 fw-semibold ${data.active ? "btn-outline-danger" : "btn-outline-success"}`}
                onClick={toggleActive}
              >
                <i className={`bi ${data.active ? "bi-slash-circle" : "bi-check2-circle"} me-1`}></i>
                {data.active ? "Deactivate" : "Activate"}
              </button>
            </div>
          </div>
        </section>

        {/* ── Main Details Grid ──────────────────────────────────── */}
        <section className="row g-3">

          {/* Demographic & Contact Details */}
          <div className="col-12 col-lg-6">
            <div className="panel h-100 p-4">
              <h3 className="h6 text-uppercase fw-bold text-muted mb-3 letter-spacing-1">
                <i className="bi bi-person-lines-fill me-2 text-primary"></i>
                Personal & Contact Details
              </h3>
              <div className="d-flex flex-column gap-2.5 small">
                <div className="d-flex align-items-center justify-content-between py-2 border-bottom">
                  <span className="text-muted"><i className="bi bi-envelope me-2 text-primary"></i>Email Address</span>
                  <span className="fw-semibold text-dark">{data.email || "—"}</span>
                </div>
                <div className="d-flex align-items-center justify-content-between py-2 border-bottom">
                  <span className="text-muted"><i className="bi bi-telephone me-2 text-primary"></i>Phone Number</span>
                  <span className="fw-semibold text-dark">{data.phone || "—"}</span>
                </div>
                <div className="d-flex align-items-center justify-content-between py-2 border-bottom">
                  <span className="text-muted"><i className="bi bi-calendar-date me-2 text-primary"></i>Date of Birth</span>
                  <span className="fw-semibold text-dark">
                    {data.dob ? new Date(data.dob).toLocaleDateString("en-IN") : "—"}
                  </span>
                </div>
                <div className="d-flex align-items-center justify-content-between py-2 border-bottom">
                  <span className="text-muted"><i className="bi bi-geo-alt me-2 text-primary"></i>Street Address</span>
                  <span className="fw-semibold text-dark text-end">{data.address || "—"}</span>
                </div>
                <div className="d-flex align-items-center justify-content-between py-2 border-bottom">
                  <span className="text-muted"><i className="bi bi-building me-2 text-primary"></i>City & State</span>
                  <span className="fw-semibold text-dark text-end">
                    {[data.city, data.state].filter(Boolean).join(", ") || "—"}
                  </span>
                </div>
                <div className="d-flex align-items-center justify-content-between py-2 border-bottom">
                  <span className="text-muted"><i className="bi bi-mailbox me-2 text-primary"></i>PIN Code</span>
                  <span className="fw-semibold text-dark">{data.pin || "—"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Vitals & Physical Metrics */}
          <div className="col-12 col-lg-6">
            <div className="panel h-100 p-4">
              <h3 className="h6 text-uppercase fw-bold text-muted mb-3 letter-spacing-1">
                <i className="bi bi-heart-pulse-fill me-2 text-danger"></i>
                Vitals & Physical Profile
              </h3>
              <div className="row g-3">
                <div className="col-6">
                  <div className="p-3 bg-light rounded-3 border text-center">
                    <span className="text-muted small d-block mb-1">Age</span>
                    <strong className="fs-4 text-dark">{data.age ? `${data.age} yrs` : "—"}</strong>
                  </div>
                </div>
                <div className="col-6">
                  <div className="p-3 bg-light rounded-3 border text-center">
                    <span className="text-muted small d-block mb-1">Gender</span>
                    <strong className="fs-4 text-dark">{data.gender || "—"}</strong>
                  </div>
                </div>
                <div className="col-6">
                  <div className="p-3 bg-light rounded-3 border text-center">
                    <span className="text-muted small d-block mb-1">Weight</span>
                    <strong className="fs-4 text-dark">{data.weight ? `${data.weight} kg` : "—"}</strong>
                  </div>
                </div>
                <div className="col-6">
                  <div className="p-3 bg-light rounded-3 border text-center">
                    <span className="text-muted small d-block mb-1">Height</span>
                    <strong className="fs-4 text-dark">{data.height ? `${data.height} cm` : "—"}</strong>
                  </div>
                </div>
                <div className="col-12">
                  <div className="p-3 bg-primary-subtle rounded-3 border border-primary-subtle d-flex align-items-center justify-content-between">
                    <div>
                      <span className="text-primary fw-bold small text-uppercase d-block">Body Mass Index (BMI)</span>
                      <small className="text-muted">Calculated baseline index</small>
                    </div>
                    <span className="fs-3 fw-bold text-primary">{data.bmi || "Normal"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ══ CLINICAL HISTORY: PRESCRIPTIONS ══ */}
          <div className="col-12 col-lg-6">
            <div className="panel h-100 p-4">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h3 className="h6 text-uppercase fw-bold text-muted mb-0 letter-spacing-1">
                  <i className="bi bi-file-earmark-medical-fill me-2 text-primary"></i>
                  Prescription History
                </h3>
                <span className="badge bg-light text-dark border rounded-pill px-2.5">
                  {prescriptions.length} Records
                </span>
              </div>

              {prescriptions.length > 0 ? (
                <div className="d-flex flex-column gap-2">
                  {prescriptions.map((p, idx) => {
                    const isObj = typeof p === "object" && p !== null;
                    const pId = isObj ? p._id : p;
                    const title = isObj ? p.diagnosis || p.name || `Prescription #${idx + 1}` : `Prescription ID: ${pId}`;

                    return (
                      <div
                        key={idx}
                        className="p-3 bg-light rounded-3 border d-flex align-items-center justify-content-between gap-2"
                      >
                        <div className="d-flex align-items-center gap-2.5 min-w-0">
                          <i className="bi bi-file-earmark-text-fill text-primary fs-5"></i>
                          <div className="text-truncate">
                            <strong className="text-dark d-block text-truncate small">{title}</strong>
                            <small className="text-muted font-monospace">{String(pId).slice(-6)}</small>
                          </div>
                        </div>
                        {pId && (
                          <Link
                            to={`/${role}/${uid}/prescription/view/${pId}`}
                            className="btn btn-sm btn-outline-primary rounded-pill px-2.5 py-0.5 small flex-shrink-0"
                          >
                            <i className="bi bi-eye me-1"></i> View Rx
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 text-center bg-light rounded-3 border text-muted">
                  <i className="bi bi-clipboard-x fs-2 text-muted opacity-50 mb-1 d-block"></i>
                  <p className="small mb-2">No prescriptions recorded yet for this patient.</p>
                  <Link
                    to={`/${role}/${uid}/prescription/create?patientId=${data._id}`}
                    className="btn btn-outline-primary btn-sm rounded-pill px-3"
                  >
                    <i className="bi bi-plus me-1"></i> Create First Prescription
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* ══ CLINICAL HISTORY: LAB REPORTS ══ */}
          <div className="col-12 col-lg-6">
            <div className="panel h-100 p-4">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h3 className="h6 text-uppercase fw-bold text-muted mb-0 letter-spacing-1">
                  <i className="bi bi-eyedropper me-2 text-info"></i>
                  Diagnostic Lab Reports
                </h3>
                <span className="badge bg-light text-dark border rounded-pill px-2.5">
                  {labReports.length} Reports
                </span>
              </div>

              {labReports.length > 0 ? (
                <div className="d-flex flex-column gap-2">
                  {labReports.map((r, idx) => {
                    const isObj = typeof r === "object" && r !== null;
                    const rId = isObj ? r._id : r;
                    const testName = isObj ? r.testName || r.name || `Lab Report #${idx + 1}` : `Report ID: ${rId}`;

                    return (
                      <div
                        key={idx}
                        className="p-3 bg-light rounded-3 border d-flex align-items-center justify-content-between gap-2"
                      >
                        <div className="d-flex align-items-center gap-2.5 min-w-0">
                          <i className="bi bi-file-medical-fill text-info fs-5"></i>
                          <div className="text-truncate">
                            <strong className="text-dark d-block text-truncate small">{testName}</strong>
                            <small className="text-muted font-monospace">{String(rId).slice(-6)}</small>
                          </div>
                        </div>
                        <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2.5 py-1 small">
                          Completed
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 text-center bg-light rounded-3 border text-muted">
                  <i className="bi bi-file-earmark-medical fs-2 text-muted opacity-50 mb-1 d-block"></i>
                  <p className="small mb-0">No pathology lab reports linked to this patient profile.</p>
                </div>
              )}
            </div>
          </div>

        </section>

      </div>
    </main>
  );
}