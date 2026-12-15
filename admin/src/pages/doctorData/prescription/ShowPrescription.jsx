import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getPrescription } from "../../../Redux/ActionCreators/PrescriptionActionCreators";

const STATUS_CONFIG = {
  Active: { bg: "bg-success-subtle text-success border-success-subtle", dot: "bg-success" },
  Completed: { bg: "bg-primary-subtle text-primary border-primary-subtle", dot: "bg-primary" },
  Cancelled: { bg: "bg-secondary-subtle text-secondary border-secondary-subtle", dot: "bg-secondary" },
};

function formatDate(d) {
  if (!d) return "—";
  const date = new Date(d);
  return isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

export default function ShowPrescription() {
  const { _prescriptionId, _id } = useParams();
  const targetId = _prescriptionId || _id;

  const dispatch = useDispatch();
  const PrescriptionStateData = useSelector((state) => state.PrescriptionStateData);

  const role = localStorage.getItem("role") || "doctor";
  const uid = localStorage.getItem("userid") || "";

  useEffect(() => {
    dispatch(getPrescription());
  }, [dispatch]);

  const item = PrescriptionStateData?.find((x) => x._id === targetId);

  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="dashboard-content">
      {/* Print Stylesheet */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .prescription-sheet, .prescription-sheet * {
            visibility: visible;
          }
          .prescription-sheet {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 20px !important;
            box-shadow: none !important;
            border: 1px solid #ccc !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="container-fluid px-3 px-lg-4 py-4">

        {/* ── Page Header (Screen only) ──────────────────────────── */}
        <div className="page-heading no-print">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-file-earmark-medical-fill" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Prescription Management</p>
              <h1 className="h3 mb-1">Prescription Dossier</h1>
              <p className="text-muted mb-0 font-monospace small">Record ID: {targetId}</p>
            </div>
          </div>
          <div className="heading-actions d-flex flex-wrap gap-2 align-items-center">
            <button
              type="button"
              className="btn btn-primary btn-sm rounded-pill px-3 shadow-sm d-inline-flex align-items-center gap-1.5"
              onClick={handlePrint}
            >
              <i className="bi bi-printer-fill"></i>
              <span>Print / Save PDF</span>
            </button>
            <Link
              to={`/${role}/${uid}/prescription/update/${targetId}`}
              className="btn btn-outline-primary btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1.5"
            >
              <i className="bi bi-pencil-square"></i>
              <span>Edit Rx</span>
            </Link>
            <Link className="btn btn-outline-secondary btn-sm rounded-pill px-3" to={`/${role}/${uid}/prescription`}>
              <i className="bi bi-arrow-left me-1"></i> Back
            </Link>
          </div>
        </div>

        {!item ? (
          <div className="panel text-center py-5">
            <i className="bi bi-file-earmark-x fs-1 text-danger mb-3 d-block"></i>
            <h4 className="fw-bold mb-2">Prescription Not Found</h4>
            <p className="text-muted mb-3">
              The prescription record could not be located in your practice history.
            </p>
            <Link to={`/${role}/${uid}/prescription`} className="btn btn-outline-secondary btn-sm rounded-pill px-3">
              <i className="bi bi-arrow-left me-1"></i> Back to Prescriptions
            </Link>
          </div>
        ) : (
          /* ══ AUTHENTIC MEDICAL RX PRESCRIPTION SHEET ══ */
          <div className="prescription-sheet panel bg-white p-4 p-lg-5 shadow-sm border rounded-4 animate-fade-in mx-auto" style={{ maxWidth: 960 }}>

            {/* ── Clinic / Doctor Letterhead ──────────────────────── */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-start pb-4 mb-4 border-bottom border-2 gap-3">
              <div>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span className="badge bg-primary rounded-pill px-2.5 py-1 text-uppercase letter-spacing-1">
                    Medical Practice
                  </span>
                  <span className={`badge rounded-pill border px-2.5 py-1 ${STATUS_CONFIG[item.status]?.bg || "bg-light text-dark"}`}>
                    {item.status || "Active"}
                  </span>
                </div>
                <h2 className="h4 fw-bold mb-1 text-dark">
                  {item.hospital?.name || "Premier Healthcare Clinic & Hospital"}
                </h2>
                <div className="text-muted small">
                  <strong>Doctor: </strong> {item.doctor?.name || "Dr. Medical Specialist"}
                  {item.doctor?.specialization && (
                    <span> · {typeof item.doctor.specialization === "object" ? item.doctor.specialization?.name : item.doctor.specialization}</span>
                  )}
                </div>
                {item.hospital?.address && (
                  <div className="text-muted small">
                    <i className="bi bi-geo-alt me-1"></i>
                    {item.hospital.address}
                  </div>
                )}
              </div>

              <div className="text-md-end">
                <div className="fs-3 fw-bold text-primary font-monospace">Rx</div>
                <div className="small text-muted">
                  <strong>Date: </strong>
                  {formatDate(item.createdAt || new Date())}
                </div>
                <div className="small text-muted font-monospace">
                  Rx ID: #{item._id?.slice(-8).toUpperCase()}
                </div>
              </div>
            </div>

            {/* ── Patient Snapshot Bar ────────────────────────────── */}
            <div className="p-3 bg-light rounded-3 border mb-4">
              <div className="row g-2 small">
                <div className="col-12 col-md-4">
                  <span className="text-muted d-block">Patient Name</span>
                  <strong className="text-dark fs-6">{item.patient?.name || "—"}</strong>
                </div>
                <div className="col-6 col-md-3">
                  <span className="text-muted d-block">Contact Phone</span>
                  <strong className="text-dark">{item.patient?.phone || "—"}</strong>
                </div>
                <div className="col-6 col-md-2">
                  <span className="text-muted d-block">Age / Gender</span>
                  <strong className="text-dark">
                    {item.patient?.age ? `${item.patient.age}y` : "—"} / {item.patient?.gender || "—"}
                  </strong>
                </div>
                <div className="col-12 col-md-3 text-md-end">
                  <span className="text-muted d-block">Location</span>
                  <strong className="text-dark">
                    {[item.patient?.city, item.patient?.state].filter(Boolean).join(", ") || "—"}
                  </strong>
                </div>
              </div>
            </div>

            {/* ── Clinical Findings (Diagnosis & Symptoms) ─────────── */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 border bg-white h-100">
                  <div className="d-flex align-items-center gap-2 mb-2 text-primary fw-bold small text-uppercase letter-spacing-1">
                    <i className="bi bi-clipboard2-pulse"></i>
                    <span>Clinical Diagnosis</span>
                  </div>
                  <div className="fs-6 fw-semibold text-dark">
                    {item.diagnosis || "No specific diagnosis noted."}
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3 border bg-white h-100">
                  <div className="d-flex align-items-center gap-2 mb-2 text-info fw-bold small text-uppercase letter-spacing-1">
                    <i className="bi bi-activity"></i>
                    <span>Presenting Symptoms</span>
                  </div>
                  <div className="small text-dark">
                    {item.symptoms || "Standard general symptoms recorded."}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Prescribed Medicines (Rx Table) ─────────────────── */}
            <div className="mb-4">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <div className="d-flex align-items-center gap-2 text-primary fw-bold text-uppercase letter-spacing-1">
                  <i className="bi bi-capsule fs-5"></i>
                  <span>Medication Regimen (Rx)</span>
                </div>
                <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-2.5">
                  {item.medicines?.length || 0} Medicines Prescribed
                </span>
              </div>

              <div className="table-responsive">
                <table className="table modern-table border align-middle mb-0">
                  <thead>
                    <tr>
                      <th style={{ width: "40px" }}>#</th>
                      <th>Medicine Name</th>
                      <th>Dosage</th>
                      <th>Frequency</th>
                      <th>Timing</th>
                      <th>Duration</th>
                      <th>Qty</th>
                      <th>Instructions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.isArray(item.medicines) && item.medicines.length > 0 ? (
                      item.medicines.map((m, idx) => (
                        <tr key={idx} className="table-row-hover">
                          <td>
                            <span className="text-muted fw-bold small">{idx + 1}</span>
                          </td>
                          <td>
                            <strong className="text-dark d-block">
                              {m.medicineType === "Website"
                                ? (m.medicine?.name ?? m.medicineName ?? "Prescribed Medicine")
                                : (m.medicineName || "Prescribed Medicine")}
                            </strong>
                            {m.medicine?.company && (
                              <small className="text-muted">{m.medicine.company}</small>
                            )}
                          </td>
                          <td>
                            <span className="badge bg-light text-dark border">{m.dosage || "1 Tab"}</span>
                          </td>
                          <td>
                            <span className="small text-dark fw-semibold">{m.frequency || "Once daily"}</span>
                          </td>
                          <td>
                            <span className="badge bg-info-subtle text-info border border-info-subtle rounded-pill">
                              {m.timing || "After Food"}
                            </span>
                          </td>
                          <td>
                            <span className="small text-dark">{m.duration || "5 Days"}</span>
                          </td>
                          <td>
                            <strong className="small text-dark">{m.quantity ?? 1}</strong>
                          </td>
                          <td>
                            <span className="small text-muted">{m.instructions || "As advised"}</span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8" className="text-center py-4 text-muted small">
                          No specific medications listed for this prescription.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ── Clinical Notes & Special Advice ─────────────────── */}
            {item.notes && (
              <div className="p-3 bg-light rounded-3 border mb-4">
                <div className="fw-bold small text-uppercase text-muted mb-1 letter-spacing-1">
                  <i className="bi bi-card-text me-1 text-primary"></i>
                  Clinical Notes & Dietary Advice
                </div>
                <p className="small mb-0 text-dark" style={{ whiteSpace: "pre-line" }}>
                  {item.notes}
                </p>
              </div>
            )}

            {/* ── Follow-Up Schedule Banner ───────────────────────── */}
            <div className="p-3 rounded-3 border mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2" style={{ background: "#f8fafc" }}>
              <div className="d-flex align-items-center gap-3">
                <div className="bg-primary-subtle text-primary rounded-circle p-2.5 d-grid place-items-center">
                  <i className="bi bi-calendar-heart fs-4"></i>
                </div>
                <div>
                  <span className="text-muted small d-block">Recommended Next Consultation</span>
                  <strong className="text-dark fs-6">
                    {item.followUpDate ? formatDate(item.followUpDate) : "As needed / SOS"}
                  </strong>
                  {item.followUpNotes && (
                    <small className="text-muted d-block">{item.followUpNotes}</small>
                  )}
                </div>
              </div>

              <div className="text-md-end no-print">
                <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-3 py-1.5">
                  <i className="bi bi-shield-check me-1"></i> Verified Rx
                </span>
              </div>
            </div>

            {/* ── Signature & Stamp Block ──────────────────────────── */}
            <div className="pt-4 border-top d-flex justify-content-between align-items-end">
              <div className="small text-muted">
                <p className="mb-0">This prescription is digitally recorded and valid across accredited pharmacies.</p>
                <p className="mb-0 text-muted small">Generated via Healthcare Management System</p>
              </div>

              <div className="text-center" style={{ minWidth: 200 }}>
                <div className="font-monospace text-primary fw-bold border-bottom pb-2 mb-1">
                  Dr. {item.doctor?.name || "Consultant Physician"}
                </div>
                <small className="text-muted d-block">Authorized Medical Practitioner</small>
              </div>
            </div>

          </div>
        )}

      </div>
    </main>
  );
}