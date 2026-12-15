import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getPrescription,
  deletePrescription,
} from "../../../Redux/ActionCreators/PrescriptionActionCreators";

const STATUS_CONFIG = {
  Active: { bg: "bg-success-subtle text-success border-success-subtle", dot: "bg-success" },
  Completed: { bg: "bg-primary-subtle text-primary border-primary-subtle", dot: "bg-primary" },
  Cancelled: { bg: "bg-secondary-subtle text-secondary border-secondary-subtle", dot: "bg-secondary" },
};

function getInitials(name) {
  if (!name || typeof name !== "string") return "Rx";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function formatDate(d) {
  if (!d) return "—";
  const date = new Date(d);
  return isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function Prescription() {
  const PrescriptionStateData = useSelector((state) => state.PrescriptionStateData);
  const dispatch = useDispatch();
  const [flag, setFlag] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const role = localStorage.getItem("role") || "doctor";
  const uid = localStorage.getItem("userid") || "";

  useEffect(() => {
    dispatch(getPrescription());
  }, [dispatch, flag]);

  const totalCount = PrescriptionStateData?.length ?? 0;
  const activeCount = PrescriptionStateData?.filter((i) => i.status === "Active").length ?? 0;
  const completedCount = PrescriptionStateData?.filter((i) => i.status === "Completed").length ?? 0;
  const cancelledCount = PrescriptionStateData?.filter((i) => i.status === "Cancelled").length ?? 0;

  function deleteRecord(_id) {
    if (window.confirm("Are you sure you want to delete this prescription? This action cannot be undone.")) {
      dispatch(deletePrescription({ _id }));
      setFlag((f) => !f);
    }
  }

  const byStatus = (PrescriptionStateData || []).filter((item) => {
    if (statusFilter === "active") return item.status === "Active";
    if (statusFilter === "completed") return item.status === "Completed";
    if (statusFilter === "cancelled") return item.status === "Cancelled";
    return true;
  });

  const filteredData = byStatus.filter((item) => {
    const q = search.toLowerCase();
    if (!q) return true;
    return (
      item.patient?.name?.toLowerCase().includes(q) ||
      item.doctor?.name?.toLowerCase().includes(q) ||
      item.hospital?.name?.toLowerCase().includes(q) ||
      item.diagnosis?.toLowerCase().includes(q) ||
      item.status?.toLowerCase().includes(q) ||
      item._id?.toLowerCase().includes(q)
    );
  });

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">

        {/* ── Page Header ────────────────────────────────────────── */}
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-file-earmark-medical-fill" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Clinical Workspace</p>
              <h1 className="h3 mb-1">Medical Prescriptions</h1>
              <p className="text-muted mb-0">
                Generate clinical Rx records, track medications, and manage patient treatment plans.
              </p>
            </div>
          </div>
          <div className="heading-actions d-flex align-items-center gap-2">
            <Link
              className="btn btn-primary btn-sm rounded-pill px-3 shadow-sm d-inline-flex align-items-center gap-1.5"
              to={`/${role}/${uid}/prescription/create`}
            >
              <i className="bi bi-plus-circle"></i>
              <span>New Prescription</span>
            </Link>
          </div>
        </div>

        {/* ── KPI Metrics ────────────────────────────────────────── */}
        <section className="row g-3 mb-4" aria-label="Prescription summary metrics">
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="metric-card-interactive h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                  Total Prescriptions
                </span>
                <div className="metric-icon-wrap bg-primary-subtle text-primary">
                  <i className="bi bi-file-earmark-text-fill"></i>
                </div>
              </div>
              <div className="fs-3 fw-bold text-dark">{totalCount}</div>
              <div className="small text-muted mt-1">All recorded regimens</div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-xl-3">
            <div className="metric-card-interactive h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                  Active Courses
                </span>
                <div className="metric-icon-wrap bg-success-subtle text-success">
                  <i className="bi bi-capsule"></i>
                </div>
              </div>
              <div className="fs-3 fw-bold text-dark">{activeCount}</div>
              <div className="small text-muted mt-1">Currently undergoing treatment</div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-xl-3">
            <div className="metric-card-interactive h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                  Completed Courses
                </span>
                <div className="metric-icon-wrap bg-info-subtle text-info">
                  <i className="bi bi-clipboard2-check-fill"></i>
                </div>
              </div>
              <div className="fs-3 fw-bold text-dark">{completedCount}</div>
              <div className="small text-muted mt-1">Finished treatment cycles</div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-xl-3">
            <div className="metric-card-interactive h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                  Cancelled / Void
                </span>
                <div className="metric-icon-wrap bg-secondary-subtle text-secondary">
                  <i className="bi bi-x-circle-fill"></i>
                </div>
              </div>
              <div className="fs-3 fw-bold text-dark">{cancelledCount}</div>
              <div className="small text-muted mt-1">Revoked or replaced</div>
            </div>
          </div>
        </section>

        {/* ── Main Data Panel ────────────────────────────────────── */}
        <section className="panel animate-fade-in">

          {/* Controls Bar */}
          <div className="d-flex flex-column flex-md-row gap-3 justify-content-between align-items-md-center mb-3">
            <div className="d-flex flex-wrap gap-1.5">
              {[
                { id: "all", label: `All (${totalCount})` },
                { id: "active", label: `Active (${activeCount})` },
                { id: "completed", label: `Completed (${completedCount})` },
                { id: "cancelled", label: `Cancelled (${cancelledCount})` },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  className={`btn btn-sm rounded-pill px-3 py-1 fw-semibold ${statusFilter === pill.id ? "btn-primary shadow-sm" : "btn-light border text-muted"}`}
                  onClick={() => setStatusFilter(pill.id)}
                  style={{ fontSize: "0.8rem" }}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="search-box" style={{ minWidth: 280 }}>
              <i className="bi bi-search search-icon" aria-hidden="true"></i>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Search patient, diagnosis, medicine, ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="btn btn-link btn-sm text-muted p-0 me-2 position-absolute top-50 end-0 translate-middle-y"
                  onClick={() => setSearch("")}
                >
                  <i className="bi bi-x-circle-fill"></i>
                </button>
              )}
            </div>
          </div>

          {/* Table */}
          <div className="table-responsive">
            <table className="table modern-table align-middle mb-0">
              <thead>
                <tr>
                  <th style={{ width: "50px" }}>#</th>
                  <th>Patient</th>
                  <th>Diagnosis & Care Team</th>
                  <th>Medications</th>
                  <th>Follow-Up</th>
                  <th>Status</th>
                  <th className="text-end" style={{ width: "120px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((item, index) => {
                    const patientName = item.patient?.name ?? "Patient";
                    const initials = getInitials(patientName);
                    const statusConf = STATUS_CONFIG[item.status] || {
                      bg: "bg-secondary-subtle text-secondary border-secondary-subtle",
                      dot: "bg-secondary",
                    };
                    const medCount = item.medicines?.length ?? 0;

                    return (
                      <tr key={item._id || index} className="table-row-hover">
                        <td>
                          <span className="text-muted fw-semibold small">{index + 1}</span>
                        </td>

                        {/* Patient info with Avatar */}
                        <td>
                          <div className="d-flex align-items-center gap-2.5">
                            <div
                              className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0 shadow-sm"
                              style={{
                                width: 38,
                                height: 38,
                                background: "linear-gradient(135deg, #0284c7 0%, #4f46e5 100%)",
                                fontSize: "0.82rem",
                              }}
                            >
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <strong className="text-dark d-block text-truncate" style={{ maxWidth: 180 }}>
                                {patientName}
                              </strong>
                              <small className="text-muted">
                                {formatDate(item.createdAt)}
                              </small>
                            </div>
                          </div>
                        </td>

                        {/* Diagnosis & Care Team */}
                        <td>
                          <div className="min-w-0">
                            <span className="badge bg-light text-dark border rounded-pill px-2.5 py-1 mb-1 d-inline-block text-truncate" style={{ maxWidth: 220 }}>
                              <i className="bi bi-file-medical me-1 text-primary"></i>
                              {item.diagnosis || "General Consultation"}
                            </span>
                            <div className="small text-muted">
                              <span>Dr: {item.doctor?.name ?? "Attending Doctor"}</span>
                              {item.hospital?.name && <span> · {item.hospital.name}</span>}
                            </div>
                          </div>
                        </td>

                        {/* Medicines */}
                        <td>
                          <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-2.5 py-1">
                            <i className="bi bi-capsule me-1"></i>
                            {medCount} {medCount === 1 ? "Medicine" : "Medicines"}
                          </span>
                        </td>

                        {/* Follow Up */}
                        <td>
                          <div className="small text-muted">
                            {item.followUpDate ? (
                              <span>
                                <i className="bi bi-calendar3 me-1 text-primary"></i>
                                {formatDate(item.followUpDate)}
                              </span>
                            ) : (
                              <span className="text-muted opacity-75">Not scheduled</span>
                            )}
                          </div>
                        </td>

                        {/* Status */}
                        <td>
                          <span className={`badge rounded-pill border px-2.5 py-1 d-inline-flex align-items-center gap-1.5 ${statusConf.bg}`}>
                            <span className={`rounded-circle ${statusConf.dot}`} style={{ width: 6, height: 6 }}></span>
                            {item.status || "Active"}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="text-end">
                          <div className="d-inline-flex align-items-center gap-1">
                            <Link
                              className="btn btn-sm btn-outline-secondary rounded-circle d-inline-grid place-items-center"
                              style={{ width: 32, height: 32 }}
                              to={`/${role}/${uid}/prescription/view/${item._id}`}
                              title="View Prescription Sheet"
                            >
                              <i className="bi bi-eye"></i>
                            </Link>

                            <Link
                              className="btn btn-sm btn-outline-primary rounded-circle d-inline-grid place-items-center"
                              style={{ width: 32, height: 32 }}
                              to={`/${role}/${uid}/prescription/update/${item._id}`}
                              title="Edit Prescription"
                            >
                              <i className="bi bi-pencil-square"></i>
                            </Link>

                            {(role === "Admin" || role === "Super Admin") && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger rounded-circle d-inline-grid place-items-center"
                                style={{ width: 32, height: 32 }}
                                onClick={() => deleteRecord(item._id)}
                                title="Delete"
                              >
                                <i className="bi bi-trash3"></i>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-5 text-muted">
                      <div className="empty-state">
                        <i className="bi bi-file-earmark-x fs-1 text-muted opacity-50 mb-2 d-block"></i>
                        <h6 className="fw-bold mb-1">No Prescriptions Found</h6>
                        <p className="small text-muted mb-0">
                          {search
                            ? `No prescriptions matching "${search}".`
                            : "No prescription records exist in the current view."}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

      </div>
    </main>
  );
}