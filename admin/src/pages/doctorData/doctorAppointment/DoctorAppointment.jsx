import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getDoctorAppointment } from "../../../Redux/ActionCreators/DoctorAppointmentActionCreators";

const STATUS_CONFIG = {
  Pending: { bg: "bg-warning-subtle text-warning-emphasis border-warning-subtle", dot: "bg-warning" },
  Accepted: { bg: "bg-info-subtle text-info-emphasis border-info-subtle", dot: "bg-info" },
  "In Progress": { bg: "bg-primary-subtle text-primary border-primary-subtle", dot: "bg-primary" },
  Completed: { bg: "bg-success-subtle text-success border-success-subtle", dot: "bg-success" },
  Cancelled: { bg: "bg-danger-subtle text-danger border-danger-subtle", dot: "bg-danger" },
};

function refDisplay(field, fallback = "Patient") {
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

function isToday(dateStr) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const today = new Date();
  return (
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
  );
}

export default function DoctorAppointment() {
  const { _id } = useParams();
  const DoctorAppointmentStateData = useSelector((state) => state.DoctorAppointmentStateData);
  const dispatch = useDispatch();

  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("today"); // "today" | "all"
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "video" | "clinic" | "pending" | "completed"

  useEffect(() => {
    dispatch(getDoctorAppointment());
  }, [dispatch]);

  const allAppointments = DoctorAppointmentStateData || [];

  const scopedAppointments = _id
    ? allAppointments.filter((item) => refId(item.doctor) === _id)
    : allAppointments;

  // Stat metrics
  const totalCount = scopedAppointments.length;
  const todayCount = scopedAppointments.filter((i) => isToday(i.date)).length;
  const videoCount = scopedAppointments.filter(
    (i) =>
      i.appointmentMode?.toLowerCase().includes("video") ||
      i.appointmentMode?.toLowerCase().includes("online")
  ).length;
  const completedCount = scopedAppointments.filter((i) => i.status === "Completed").length;
  const pendingCount = scopedAppointments.filter((i) => i.status === "Pending").length;

  // Date filtering
  const byDate = dateFilter === "today"
    ? scopedAppointments.filter((item) => isToday(item.date))
    : scopedAppointments;

  // Status / Mode filtering
  const byFilter = byDate.filter((item) => {
    if (statusFilter === "video") {
      return (
        item.appointmentMode?.toLowerCase().includes("video") ||
        item.appointmentMode?.toLowerCase().includes("online")
      );
    }
    if (statusFilter === "clinic") {
      return (
        !item.appointmentMode?.toLowerCase().includes("video") &&
        !item.appointmentMode?.toLowerCase().includes("online")
      );
    }
    if (statusFilter === "pending") return item.status === "Pending";
    if (statusFilter === "completed") return item.status === "Completed";
    return true;
  });

  // Search filtering
  const filteredData = byFilter.filter((item) => {
    const q = search.toLowerCase();
    if (!q) return true;
    const name = refDisplay(item.user, "").toLowerCase();
    const token = String(item.sequenceNo || "");
    const id = (item._id || "").toLowerCase();
    const service = (item.serviceType || "").toLowerCase();
    return name.includes(q) || token.includes(q) || id.includes(q) || service.includes(q);
  });

  const role = localStorage.getItem("role") || "doctor";
  const uid = localStorage.getItem("userid") || "";

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">

        {/* ── Page Header ────────────────────────────────────────── */}
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-calendar2-check-fill" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Clinical Workspace</p>
              <h1 className="h3 mb-1">Doctor Appointments</h1>
              <p className="text-muted mb-0">
                Track appointments, monitor waiting sequences, and conduct telehealth calls.
              </p>
            </div>
          </div>
          <div className="heading-actions d-flex align-items-center gap-2">
            <Link
              to={`/${role}/${uid}/prescription/create`}
              className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1.5"
            >
              <i className="bi bi-file-earmark-plus"></i>
              <span>Write Prescription</span>
            </Link>
          </div>
        </div>

        {/* ── KPI Metrics ────────────────────────────────────────── */}
        <section className="row g-3 mb-4" aria-label="Appointment KPI stats">
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="metric-card-interactive h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                  Today's Queue
                </span>
                <div className="metric-icon-wrap bg-primary-subtle text-primary">
                  <i className="bi bi-clock-history"></i>
                </div>
              </div>
              <div className="fs-3 fw-bold text-dark">{todayCount}</div>
              <div className="small text-muted mt-1">Scheduled for today</div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-xl-3">
            <div className="metric-card-interactive h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                  Telehealth Calls
                </span>
                <div className="metric-icon-wrap bg-info-subtle text-info">
                  <i className="bi bi-camera-video-fill"></i>
                </div>
              </div>
              <div className="fs-3 fw-bold text-dark">{videoCount}</div>
              <div className="small text-muted mt-1">Video consultations</div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-xl-3">
            <div className="metric-card-interactive h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                  Completed
                </span>
                <div className="metric-icon-wrap bg-success-subtle text-success">
                  <i className="bi bi-check2-circle"></i>
                </div>
              </div>
              <div className="fs-3 fw-bold text-dark">{completedCount}</div>
              <div className="small text-muted mt-1">Successfully finished</div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-xl-3">
            <div className="metric-card-interactive h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                  All Records
                </span>
                <div className="metric-icon-wrap bg-secondary-subtle text-secondary">
                  <i className="bi bi-calendar3"></i>
                </div>
              </div>
              <div className="fs-3 fw-bold text-dark">{totalCount}</div>
              <div className="small text-muted mt-1">{pendingCount} pending reviews</div>
            </div>
          </div>
        </section>

        {/* ── Main Data Panel ────────────────────────────────────── */}
        <section className="panel animate-fade-in">

          {/* Controls bar: date tabs, filter pills, search */}
          <div className="d-flex flex-column flex-lg-row gap-3 justify-content-between align-items-lg-center mb-3">
            
            {/* Left: Date Toggle & Filter Pills */}
            <div className="d-flex flex-wrap align-items-center gap-2">
              <div className="btn-group btn-group-sm p-1 bg-light rounded-pill border" role="group">
                <button
                  type="button"
                  className={`btn rounded-pill px-3 py-1 fw-semibold ${dateFilter === "today" ? "btn-primary shadow-sm" : "btn-light text-muted"}`}
                  onClick={() => setDateFilter("today")}
                >
                  <i className="bi bi-sun me-1"></i> Today ({todayCount})
                </button>
                <button
                  type="button"
                  className={`btn rounded-pill px-3 py-1 fw-semibold ${dateFilter === "all" ? "btn-primary shadow-sm" : "btn-light text-muted"}`}
                  onClick={() => setDateFilter("all")}
                >
                  <i className="bi bi-calendar-event me-1"></i> All ({totalCount})
                </button>
              </div>

              <div className="vr d-none d-md-block mx-1"></div>

              {/* Status/Type Filter Chips */}
              <div className="d-flex flex-wrap gap-1">
                {[
                  { id: "all", label: "All Types" },
                  { id: "video", label: "Video Only", icon: "bi-camera-video" },
                  { id: "clinic", label: "In-Clinic", icon: "bi-building" },
                  { id: "pending", label: "Pending", icon: "bi-hourglass-split" },
                  { id: "completed", label: "Completed", icon: "bi-check-lg" },
                ].map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    className={`btn btn-sm rounded-pill px-2.5 py-1 ${statusFilter === chip.id ? "btn-dark" : "btn-outline-secondary border-0 bg-light text-dark"}`}
                    onClick={() => setStatusFilter(chip.id)}
                    style={{ fontSize: "0.78rem" }}
                  >
                    {chip.icon && <i className={`bi ${chip.icon} me-1`}></i>}
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Search Input */}
            <div className="search-box" style={{ minWidth: 260 }}>
              <i className="bi bi-search search-icon" aria-hidden="true"></i>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Search patient, token, ID..."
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

          {/* ── Table ──────────────────────────────────────────────── */}
          <div className="table-responsive">
            <table className="table modern-table align-middle mb-0">
              <thead>
                <tr>
                  <th style={{ width: "80px" }}>Token</th>
                  <th>Patient</th>
                  <th>Mode / Service</th>
                  <th>Schedule</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th className="text-end" style={{ width: "160px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((item, index) => {
                    const isVideo =
                      item.appointmentMode?.toLowerCase().includes("video") ||
                      item.appointmentMode?.toLowerCase().includes("online");
                    const patientName = refDisplay(item.user);
                    const initials = getInitials(patientName);
                    const statusConf = STATUS_CONFIG[item.status] || {
                      bg: "bg-secondary-subtle text-secondary border-secondary-subtle",
                      dot: "bg-secondary",
                    };

                    return (
                      <tr key={item._id || index} className="table-row-hover">
                        {/* Token / Seq */}
                        <td>
                          <div className="d-flex flex-column">
                            <span className="badge bg-primary text-white rounded-pill px-2.5 py-1 fw-bold fs-6 shadow-sm">
                              #{item.sequenceNo || index + 1}
                            </span>
                            <small
                              className="text-muted font-monospace mt-0.5 text-truncate"
                              style={{ fontSize: "0.68rem", maxWidth: "60px" }}
                              title={`ID: ${item._id}`}
                            >
                              {item._id?.slice(-5)}
                            </small>
                          </div>
                        </td>

                        {/* Patient info with Avatar */}
                        <td>
                          <div className="d-flex align-items-center gap-2.5">
                            <div
                              className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0 shadow-sm"
                              style={{
                                width: 38,
                                height: 38,
                                background: "linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)",
                                fontSize: "0.82rem",
                              }}
                            >
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <Link
                                to={`/${role}/${uid}/docPatient/view/${refId(item.user)}`}
                                className="fw-bold text-dark text-decoration-none d-block text-truncate hover-primary"
                                style={{ maxWidth: 180 }}
                              >
                                {patientName}
                              </Link>
                              <div className="small text-muted text-truncate" style={{ maxWidth: 180 }}>
                                {typeof item.user === "object" && item.user?.phone ? (
                                  <span><i className="bi bi-telephone me-1"></i>{item.user.phone}</span>
                                ) : (
                                  <span>Patient ID: {refId(item.user).slice(-6)}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Mode & Service */}
                        <td>
                          <div className="d-flex flex-column gap-1">
                            <div>
                              {isVideo ? (
                                <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-2 py-0.5 small">
                                  <i className="bi bi-camera-video-fill me-1"></i> Video
                                </span>
                              ) : (
                                <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle rounded-pill px-2 py-0.5 small">
                                  <i className="bi bi-building me-1"></i> In-Clinic
                                </span>
                              )}
                            </div>
                            <small className="text-muted fw-semibold">
                              {item.serviceType || "Consultation"}
                            </small>
                          </div>
                        </td>

                        {/* Date & Time */}
                        <td>
                          <div className="d-flex flex-column">
                            <span className="small fw-semibold text-dark">
                              <i className="bi bi-calendar3 me-1 text-muted"></i>
                              {item.date
                                ? new Date(item.date).toLocaleDateString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  })
                                : "—"}
                            </span>
                            <small className="text-muted">
                              <i className="bi bi-clock me-1"></i>
                              {item.appointmentTime || "Not scheduled"}
                            </small>
                          </div>
                        </td>

                        {/* Status */}
                        <td>
                          <span
                            className={`badge rounded-pill border px-2.5 py-1 d-inline-flex align-items-center gap-1.5 ${statusConf.bg}`}
                          >
                            <span
                              className={`rounded-circle ${statusConf.dot}`}
                              style={{ width: 6, height: 6 }}
                            ></span>
                            {item.status || "Pending"}
                          </span>
                          {item.callStatus === "Ongoing" && (
                            <span className="badge bg-danger ms-1.5 animate-pulse rounded-pill px-2">
                              Live Call
                            </span>
                          )}
                        </td>

                        {/* Payment */}
                        <td>
                          <span
                            className={`badge rounded-pill px-2 py-1 ${
                              item.paymentStatus === "Done"
                                ? "bg-success-subtle text-success border border-success-subtle"
                                : "bg-warning-subtle text-warning-emphasis border border-warning-subtle"
                            }`}
                          >
                            {item.paymentStatus === "Done" ? "Paid" : "Pending"}
                          </span>
                          {item.fees !== undefined && (
                            <small className="d-block text-muted mt-0.5">₹{item.fees}</small>
                          )}
                        </td>

                        {/* Action buttons */}
                        <td className="text-end">
                          <div className="d-inline-flex align-items-center gap-1.5">
                            {isVideo && item.status !== "Cancelled" && (
                              <Link
                                to={`/${role}/${uid}/video-consultation/${item._id}`}
                                className="btn btn-sm btn-primary rounded-pill px-2.5 py-1 d-inline-flex align-items-center gap-1 shadow-sm"
                                style={{ fontSize: "0.76rem" }}
                                title="Start Telehealth Consultation"
                              >
                                <i className="bi bi-camera-video-fill"></i>
                                <span>Join</span>
                              </Link>
                            )}
                            <Link
                              to={`/${role}/${uid}/prescription/create?appointmentId=${item._id}&patientId=${refId(item.user)}&doctorId=${refId(item.doctor)}&hospitalId=${refId(item.hospital)}`}
                              className="btn btn-sm btn-outline-primary rounded-circle d-inline-grid place-items-center"
                              style={{ width: 32, height: 32 }}
                              title="Write Prescription"
                            >
                              <i className="bi bi-file-earmark-medical"></i>
                            </Link>
                            <Link
                              to={`/${role}/${uid}/docAppointment/view/${item._id}`}
                              className="btn btn-sm btn-outline-secondary rounded-circle d-inline-grid place-items-center"
                              style={{ width: 32, height: 32 }}
                              title="View Details"
                            >
                              <i className="bi bi-eye"></i>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-5 text-muted">
                      <div className="empty-state">
                        <i className="bi bi-calendar2-x fs-1 text-muted opacity-50 mb-2 d-block"></i>
                        <h6 className="fw-bold mb-1">No Appointments Found</h6>
                        <p className="small text-muted mb-0">
                          {search
                            ? `No matching appointments found for "${search}".`
                            : dateFilter === "today"
                            ? "There are no appointments scheduled for today."
                            : "No appointments match the selected criteria."}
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