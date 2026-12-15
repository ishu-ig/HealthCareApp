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
  if (!name || typeof name !== "string") return "PT";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export default function Patients() {
  const { _id } = useParams();
  const DoctorAppointmentStateData = useSelector(
    (state) => state.DoctorAppointmentStateData
  );
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState("all"); // "all" | "active" | "recent"

  const role = localStorage.getItem("role") || "doctor";
  const uid = localStorage.getItem("userid") || "";

  useEffect(() => {
    dispatch(getDoctorAppointment());
  }, [dispatch]);

  const allAppointments = DoctorAppointmentStateData || [];

  const scopedAppointments = _id
    ? allAppointments.filter((item) => refId(item.doctor) === _id)
    : allAppointments;

  // Deduplicate and aggregate appointment history per unique patient
  const uniquePatientsMap = new Map();
  scopedAppointments.forEach((item) => {
    const patientId = refId(item.user);
    if (!patientId) return;

    if (!uniquePatientsMap.has(patientId)) {
      uniquePatientsMap.set(patientId, {
        ...item,
        patientObj: typeof item.user === "object" ? item.user : null,
        appointmentCount: 1,
        latestAppointmentDate: item.date,
        allStatuses: [item.status],
      });
    } else {
      const existing = uniquePatientsMap.get(patientId);
      existing.appointmentCount += 1;
      existing.allStatuses.push(item.status);
      if (item.date && (!existing.latestAppointmentDate || new Date(item.date) > new Date(existing.latestAppointmentDate))) {
        existing.latestAppointmentDate = item.date;
        existing.serviceType = item.serviceType || existing.serviceType;
        existing.status = item.status || existing.status;
      }
    }
  });

  const uniquePatients = Array.from(uniquePatientsMap.values());

  // Metrics
  const totalPatients = uniquePatients.length;
  const activePatients = uniquePatients.filter((p) => p.status !== "Cancelled").length;
  const repeatPatients = uniquePatients.filter((p) => p.appointmentCount > 1).length;

  const filteredData = uniquePatients.filter((item) => {
    const q = search.toLowerCase();
    const name = refDisplay(item.user, "").toLowerCase();
    const phone = item.patientObj?.phone?.toLowerCase() || "";
    const email = item.patientObj?.email?.toLowerCase() || "";
    const service = (item.serviceType || "").toLowerCase();
    const id = refId(item.user).toLowerCase();

    const matchesSearch =
      !q ||
      name.includes(q) ||
      phone.includes(q) ||
      email.includes(q) ||
      service.includes(q) ||
      id.includes(q);

    if (!matchesSearch) return false;

    if (filterMode === "active") return item.status !== "Cancelled";
    if (filterMode === "repeat") return item.appointmentCount > 1;

    return true;
  });

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">

        {/* ── Page Header ────────────────────────────────────────── */}
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-people-fill" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Doctor Workspace</p>
              <h1 className="h3 mb-1">My Patients</h1>
              <p className="text-muted mb-0">
                Directory of patients consulted, clinical history, and patient dossiers.
              </p>
            </div>
          </div>
          <div className="heading-actions d-flex align-items-center gap-2">
            <Link
              to={`/${role}/${uid}/prescription/create`}
              className="btn btn-primary btn-sm rounded-pill px-3 shadow-sm d-inline-flex align-items-center gap-1.5"
            >
              <i className="bi bi-file-earmark-plus"></i>
              <span>Create Prescription</span>
            </Link>
          </div>
        </div>

        {/* ── KPI Metrics ────────────────────────────────────────── */}
        <section className="row g-3 mb-4" aria-label="Patient KPI metrics">
          <div className="col-12 col-sm-6 col-xl-4">
            <div className="metric-card-interactive h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                  Total Patients
                </span>
                <div className="metric-icon-wrap bg-primary-subtle text-primary">
                  <i className="bi bi-person-check-fill"></i>
                </div>
              </div>
              <div className="fs-3 fw-bold text-dark">{totalPatients}</div>
              <div className="small text-muted mt-1">Unique patients registered in practice</div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-xl-4">
            <div className="metric-card-interactive h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                  Active Care
                </span>
                <div className="metric-icon-wrap bg-success-subtle text-success">
                  <i className="bi bi-heart-pulse-fill"></i>
                </div>
              </div>
              <div className="fs-3 fw-bold text-dark">{activePatients}</div>
              <div className="small text-muted mt-1">Ongoing treatment & checkups</div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-xl-4">
            <div className="metric-card-interactive h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                  Follow-Up Patients
                </span>
                <div className="metric-icon-wrap bg-info-subtle text-info">
                  <i className="bi bi-arrow-repeat"></i>
                </div>
              </div>
              <div className="fs-3 fw-bold text-dark">{repeatPatients}</div>
              <div className="small text-muted mt-1">Multiple visits on record</div>
            </div>
          </div>
        </section>

        {/* ── Main Patient Directory Panel ───────────────────────── */}
        <section className="panel animate-fade-in">

          {/* Controls bar */}
          <div className="d-flex flex-column flex-md-row gap-3 justify-content-between align-items-md-center mb-3">
            <div className="d-flex flex-wrap gap-1.5">
              {[
                { id: "all", label: `All Patients (${totalPatients})` },
                { id: "active", label: `Active (${activePatients})` },
                { id: "repeat", label: `Returning (${repeatPatients})` },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  className={`btn btn-sm rounded-pill px-3 py-1 fw-semibold ${filterMode === pill.id ? "btn-primary shadow-sm" : "btn-light border text-muted"}`}
                  onClick={() => setFilterMode(pill.id)}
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
                placeholder="Search by name, phone, email, ID..."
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
                  <th>Patient Name & Contact</th>
                  <th>Location</th>
                  <th>Last Service</th>
                  <th>Visits</th>
                  <th>Latest Status</th>
                  <th className="text-end" style={{ width: "130px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((item, index) => {
                    const patientName = refDisplay(item.user);
                    const patientId = refId(item.user);
                    const initials = getInitials(patientName);
                    const statusConf = STATUS_CONFIG[item.status] || {
                      bg: "bg-secondary-subtle text-secondary border-secondary-subtle",
                      dot: "bg-secondary",
                    };

                    return (
                      <tr key={patientId || index} className="table-row-hover">
                        <td>
                          <span className="text-muted fw-semibold small">{index + 1}</span>
                        </td>

                        {/* Patient info */}
                        <td>
                          <div className="d-flex align-items-center gap-2.5">
                            <div
                              className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0 shadow-sm"
                              style={{
                                width: 40,
                                height: 40,
                                background: "linear-gradient(135deg, #4f46e5 0%, #10b981 100%)",
                                fontSize: "0.85rem",
                              }}
                            >
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <Link
                                to={`/${role}/${uid}/docPatient/view/${patientId}`}
                                className="fw-bold text-dark text-decoration-none d-block text-truncate hover-primary"
                                style={{ maxWidth: 200 }}
                              >
                                {patientName}
                              </Link>
                              <div className="small text-muted text-truncate" style={{ maxWidth: 200 }}>
                                {item.patientObj?.phone ? (
                                  <span><i className="bi bi-telephone me-1"></i>{item.patientObj.phone}</span>
                                ) : item.patientObj?.email ? (
                                  <span><i className="bi bi-envelope me-1"></i>{item.patientObj.email}</span>
                                ) : (
                                  <span className="font-monospace">ID: {patientId.slice(-6)}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Location */}
                        <td>
                          <span className="small text-muted">
                            <i className="bi bi-geo-alt me-1"></i>
                            {[item.patientObj?.city, item.patientObj?.state].filter(Boolean).join(", ") || "—"}
                          </span>
                        </td>

                        {/* Last service & Date */}
                        <td>
                          <div className="d-flex flex-column">
                            <strong className="text-dark small">
                              {item.serviceType || "Consultation"}
                            </strong>
                            <small className="text-muted">
                              {item.latestAppointmentDate
                                ? new Date(item.latestAppointmentDate).toLocaleDateString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  })
                                : "—"}
                            </small>
                          </div>
                        </td>

                        {/* Total visits */}
                        <td>
                          <span className="badge bg-light text-dark border rounded-pill px-2.5 py-1 fw-semibold">
                            {item.appointmentCount} {item.appointmentCount === 1 ? "visit" : "visits"}
                          </span>
                        </td>

                        {/* Status */}
                        <td>
                          <span className={`badge rounded-pill border px-2.5 py-1 d-inline-flex align-items-center gap-1.5 ${statusConf.bg}`}>
                            <span className={`rounded-circle ${statusConf.dot}`} style={{ width: 6, height: 6 }}></span>
                            {item.status || "Completed"}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="text-end">
                          <div className="d-inline-flex align-items-center gap-1.5">
                            <Link
                              to={`/${role}/${uid}/prescription/create?patientId=${patientId}`}
                              className="btn btn-sm btn-outline-success rounded-circle d-inline-grid place-items-center"
                              style={{ width: 30, height: 30 }}
                              title="Write Prescription"
                            >
                              <i className="bi bi-file-earmark-plus"></i>
                            </Link>
                            <Link
                              to={`/${role}/${uid}/docPatient/view/${patientId}`}
                              className="btn btn-sm btn-outline-primary rounded-pill px-2.5 py-1 d-inline-flex align-items-center gap-1"
                              style={{ fontSize: "0.76rem" }}
                              title="View Patient Dossier"
                            >
                              <i className="bi bi-eye"></i>
                              <span>Profile</span>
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
                        <i className="bi bi-people fs-1 text-muted opacity-50 mb-2 d-block"></i>
                        <h6 className="fw-bold mb-1">No Patients Found</h6>
                        <p className="small text-muted mb-0">
                          {search
                            ? `No patients match the search term "${search}".`
                            : "No patients have been registered with your consultations yet."}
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
