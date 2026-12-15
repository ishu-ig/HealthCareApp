import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getDoctorSchedule,
  deleteDoctorSchedule,
  updateDoctorSchedule,
} from "../../../Redux/ActionCreators/DoctorScheduleActionCreators";
import { getSingleDoctor, getDoctor } from "../../../Redux/ActionCreators/DoctorActionCreators";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const WEEKEND_DAYS = new Set(["Saturday", "Sunday"]);

function getInitials(name) {
  if (!name || typeof name !== "string") return "DR";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function formatDate(d) {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return d;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function DoctorSchedule() {
  const { _id } = useParams();
  const role = localStorage.getItem("role") || "doctor";
  const uid = localStorage.getItem("userid") || _id || "";

  const DoctorScheduleStateData = useSelector((state) => state.DoctorScheduleStateData);
  const doctorRaw = useSelector((state) => state.DoctorStateData);

  // Normalize doctor whether stored as a single object or an array in Redux
  const doctor = Array.isArray(doctorRaw)
    ? doctorRaw.find((d) => d._id === _id || d.user === _id || d._id === uid || d.user === uid) || doctorRaw[0]
    : doctorRaw;

  const dispatch = useDispatch();
  const [flag, setFlag] = useState(false);

  useEffect(() => {
    dispatch(getDoctorSchedule());
    dispatch(getSingleDoctor(_id));
    dispatch(getDoctor());
  }, [dispatch, flag, _id]);

  // Find schedule matching doctor's ID or user ID
  const schedule = DoctorScheduleStateData?.find((s) => {
    const sDoctorId = typeof s.doctor === "object" ? s.doctor?._id : s.doctor;
    const docId = doctor?._id || _id;
    return sDoctorId === _id || sDoctorId === docId || (doctor?.user && sDoctorId === doctor.user);
  });

  const [activeTimetableTab, setActiveTimetableTab] = useState("inclinic"); // "inclinic" | "online" | "both"

  const inClinicDaysCount = schedule
    ? DAYS.filter((day) => schedule.weeklySchedule?.find((d) => d.day === day)?.available).length
    : 0;

  const onlineDaysCount = schedule
    ? DAYS.filter((day) => schedule.onlineWeeklySchedule?.find((d) => d.day === day)?.available).length
    : 0;

  function deleteRecord(scheduleId) {
    if (window.confirm("Are you sure you want to delete this schedule?")) {
      dispatch(deleteDoctorSchedule({ _id: scheduleId }));
      setFlag((f) => !f);
    }
  }

  function toggleActive() {
    if (!schedule) return;
    dispatch(updateDoctorSchedule({ _id: schedule._id, active: !schedule.active }));
    setFlag((f) => !f);
  }

  const doctorName = doctor?.name || "Doctor";
  const initials = getInitials(doctorName);
  const specialization = doctor?.specialization?.name || doctor?.specialization || "Clinical Specialist";
  const hospitalName = doctor?.hospital?.name || (typeof schedule?.hospital === "object" ? schedule?.hospital?.name : null) || "Medical Health Center";

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">

        {/* ── Page Heading ────────────────────────────────────────── */}
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-calendar-week-fill" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Doctor Workspace</p>
              <h1 className="h3 mb-1">My Duty Schedule</h1>
              <p className="text-muted mb-0">
                Weekly consultation hours, appointment session slots, and planned leaves.
              </p>
            </div>
          </div>

          <div className="heading-actions d-flex flex-wrap gap-2 align-items-center">
            {schedule ? (
              <>
                <button
                  type="button"
                  className={`btn btn-sm rounded-pill px-3 fw-semibold ${schedule.active ? "btn-outline-warning" : "btn-outline-success"}`}
                  onClick={toggleActive}
                >
                  <i className={`bi ${schedule.active ? "bi-pause-circle" : "bi-play-circle"} me-1`}></i>
                  {schedule.active ? "Pause Practice" : "Resume Practice"}
                </button>
                <Link
                  to={`/${role}/${_id}/docSchedule/update/${schedule._id}`}
                  className="btn btn-primary btn-sm rounded-pill px-3 shadow-sm d-inline-flex align-items-center gap-1.5"
                >
                  <i className="bi bi-pencil-square"></i>
                  <span>Edit Schedule</span>
                </Link>
                {(role === "Admin" || role === "Super Admin") && (
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm rounded-circle d-inline-grid place-items-center"
                    style={{ width: 34, height: 34 }}
                    onClick={() => deleteRecord(schedule._id)}
                    title="Delete Schedule"
                  >
                    <i className="bi bi-trash3"></i>
                  </button>
                )}
              </>
            ) : (
              <Link
                to={`/${role}/${_id}/docSchedule/create`}
                className="btn btn-primary btn-sm rounded-pill px-3 shadow-sm d-inline-flex align-items-center gap-1.5"
              >
                <i className="bi bi-plus-circle"></i>
                <span>Create Schedule</span>
              </Link>
            )}
          </div>
        </div>

        {/* ── Empty State ────────────────────────────────────────── */}
        {!schedule ? (
          <div className="panel p-5 text-center my-4 animate-fade-in">
            <div
              className="rounded-circle d-inline-grid place-items-center text-primary bg-primary-subtle mx-auto mb-3"
              style={{ width: 72, height: 72, fontSize: "2rem" }}
            >
              <i className="bi bi-calendar-plus"></i>
            </div>
            <h2 className="h4 fw-bold text-dark mb-2">No Schedule Configured Yet</h2>
            <p className="text-muted mx-auto mb-4" style={{ maxWidth: 440 }}>
              You haven't established your weekly working hours. Set up consultation days, time sessions, and slot durations to open patient bookings.
            </p>
            <Link
              to={`/${role}/${_id}/docSchedule/create`}
              className="btn btn-primary rounded-pill px-4 py-2.5 fw-semibold shadow-sm d-inline-flex align-items-center gap-2"
            >
              <i className="bi bi-plus-circle fs-5"></i>
              <span>Set Up Weekly Timetable</span>
            </Link>
          </div>
        ) : (
          <>
            {/* ── KPI Metrics Strip ──────────────────────────────── */}
            <section className="row g-3 mb-4" aria-label="Schedule Overview Metrics">
              {/* Metric 1: In-Clinic Duty */}
              <div className="col-12 col-sm-6 col-xl-3">
                <div className="metric-card-interactive h-100">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                      In-Clinic Duty
                    </span>
                    <div className="metric-icon-wrap bg-primary-subtle text-primary">
                      <i className="bi bi-building"></i>
                    </div>
                  </div>
                  <div className="fs-3 fw-bold text-dark">
                    {inClinicDaysCount} <span className="fs-6 text-muted fw-normal">/ 7 Days</span>
                  </div>
                  <div className="small text-muted mt-1">
                    {schedule.consultationMode?.offline ? "In-clinic practice active" : "In-clinic paused"}
                  </div>
                </div>
              </div>

              {/* Metric 2: Online Video Consultation Duty */}
              <div className="col-12 col-sm-6 col-xl-3">
                <div className="metric-card-interactive h-100">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                      Online Duty
                    </span>
                    <div className="metric-icon-wrap bg-info-subtle text-info">
                      <i className="bi bi-camera-video-fill"></i>
                    </div>
                  </div>
                  <div className="fs-3 fw-bold text-dark">
                    {onlineDaysCount} <span className="fs-6 text-muted fw-normal">/ 7 Days</span>
                  </div>
                  <div className="small text-muted mt-1">
                    {schedule.consultationMode?.online ? "Telehealth slots active" : "Online mode paused"}
                  </div>
                </div>
              </div>

              {/* Metric 3: Slot Duration */}
              <div className="col-12 col-sm-6 col-xl-3">
                <div className="metric-card-interactive h-100">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                      Slot Duration
                    </span>
                    <div className="metric-icon-wrap bg-success-subtle text-success">
                      <i className="bi bi-stopwatch-fill"></i>
                    </div>
                  </div>
                  <div className="fs-3 fw-bold text-dark">
                    {schedule.slotDuration || 30} <span className="fs-6 text-muted fw-normal">mins</span>
                  </div>
                  <div className="small text-muted mt-1">Per patient consultation</div>
                </div>
              </div>

              {/* Metric 4: Daily Capacity */}
              <div className="col-12 col-sm-6 col-xl-3">
                <div className="metric-card-interactive h-100">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="text-muted small fw-semibold text-uppercase letter-spacing-1">
                      Daily Capacity
                    </span>
                    <div className="metric-icon-wrap bg-warning-subtle text-warning">
                      <i className="bi bi-people-fill"></i>
                    </div>
                  </div>
                  <div className="fs-3 fw-bold text-dark">
                    {schedule.maxPatientsPerDay || 25} <span className="fs-6 text-muted fw-normal">patients</span>
                  </div>
                  <div className="small text-muted mt-1">Maximum appointments / day</div>
                </div>
              </div>
            </section>

            {/* ── Doctor & Facility Hero Card ────────────────────── */}
            <section className="panel mb-4 p-4 animate-fade-in">
              <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold shadow-sm flex-shrink-0"
                    style={{
                      width: 58,
                      height: 58,
                      background: "linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)",
                      fontSize: "1.35rem",
                    }}
                  >
                    {initials}
                  </div>
                  <div>
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <h2 className="h5 fw-bold mb-0 text-dark">Dr. {doctorName}</h2>
                      <span className={`badge rounded-pill px-2.5 py-1 ${schedule.active ? "bg-success-subtle text-success border border-success-subtle" : "bg-warning-subtle text-warning border border-warning-subtle"}`}>
                        {schedule.active ? "Accepting Appointments" : "Schedule Paused"}
                      </span>
                    </div>
                    <div className="text-muted small d-flex flex-wrap align-items-center gap-3">
                      <span><i className="bi bi-award me-1 text-primary"></i>{specialization}</span>
                      <span><i className="bi bi-hospital me-1 text-danger"></i>{hospitalName}</span>
                    </div>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <Link
                    to={`/${role}/${_id}/docSchedule/update/${schedule._id}`}
                    className="btn btn-outline-primary btn-sm rounded-pill px-3.5 d-inline-flex align-items-center gap-1.5"
                  >
                    <i className="bi bi-sliders"></i>
                    <span>Configure Slots</span>
                  </Link>
                </div>
              </div>
            </section>

            {/* ── Weekly Working Hours Schedule Grid ─────────────── */}
            <section className="panel mb-4 p-4 animate-fade-in">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3 pb-2 border-bottom">
                <div>
                  <h2 className="h6 text-uppercase fw-bold text-primary mb-1 letter-spacing-1">
                    <i className="bi bi-clock-history me-1.5"></i> Doctor Consultation Timetable
                  </h2>
                  <p className="text-muted small mb-0">Separate days and session timings for In-Clinic and Online video consultations.</p>
                </div>

                {/* Timetable View Mode Tabs */}
                <div className="d-flex flex-wrap gap-1 p-1 bg-light rounded-pill border">
                  <button
                    type="button"
                    className={`btn btn-xs rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
                      activeTimetableTab === "inclinic" ? "btn-primary shadow-xs" : "btn-light text-secondary border-0"
                    }`}
                    onClick={() => setActiveTimetableTab("inclinic")}
                  >
                    <i className="bi bi-building"></i>
                    <span>In-Clinic ({inClinicDaysCount})</span>
                  </button>
                  <button
                    type="button"
                    className={`btn btn-xs rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
                      activeTimetableTab === "online" ? "btn-primary shadow-xs" : "btn-light text-secondary border-0"
                    }`}
                    onClick={() => setActiveTimetableTab("online")}
                  >
                    <i className="bi bi-camera-video"></i>
                    <span>Online ({onlineDaysCount})</span>
                  </button>
                  <button
                    type="button"
                    className={`btn btn-xs rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 ${
                      activeTimetableTab === "both" ? "btn-primary shadow-xs" : "btn-light text-secondary border-0"
                    }`}
                    onClick={() => setActiveTimetableTab("both")}
                  >
                    <i className="bi bi-grid-fill"></i>
                    <span>Combined View</span>
                  </button>
                </div>
              </div>

              {/* Notice if the viewed mode is turned off */}
              {activeTimetableTab === "online" && !schedule.consultationMode?.online && (
                <div className="alert alert-warning py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                  <i className="bi bi-exclamation-triangle-fill text-warning"></i>
                  <span>Online video consultation mode is currently paused for this doctor.</span>
                </div>
              )}
              {activeTimetableTab === "inclinic" && !schedule.consultationMode?.offline && (
                <div className="alert alert-secondary py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                  <i className="bi bi-info-circle-fill text-secondary"></i>
                  <span>In-clinic consultation mode is currently paused for this doctor.</span>
                </div>
              )}

              <div className="d-flex flex-column gap-2.5">
                {DAYS.map((day) => {
                  const offlineDay = schedule.weeklySchedule?.find((d) => d.day === day);
                  const onlineDay = schedule.onlineWeeklySchedule?.find((d) => d.day === day);
                  const isWeekend = WEEKEND_DAYS.has(day);

                  const offlineAvailable = Boolean(offlineDay?.available);
                  const onlineAvailable = Boolean(onlineDay?.available);
                  const offlineSessions = offlineDay?.sessions || [];
                  const onlineSessions = onlineDay?.sessions || [];

                  // Determine active view context
                  const isCombined = activeTimetableTab === "both";
                  const isOnlineView = activeTimetableTab === "online";
                  const isInClinicView = activeTimetableTab === "inclinic";

                  const anyAvailable = isCombined
                    ? offlineAvailable || onlineAvailable
                    : isOnlineView
                    ? onlineAvailable
                    : offlineAvailable;

                  return (
                    <div
                      key={day}
                      className={`p-3 rounded-3 border d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3 transition-all ${
                        anyAvailable ? "bg-white" : "bg-light opacity-75"
                      }`}
                      style={{
                        borderLeft: anyAvailable
                          ? "4px solid var(--admin-primary)"
                          : "4px solid var(--admin-border)",
                      }}
                    >
                      {/* Day Name & Weekend badge */}
                      <div className="d-flex align-items-center gap-2" style={{ minWidth: 160 }}>
                        <div className="fw-bold text-dark fs-6">{day}</div>
                        {isWeekend && (
                          <span className="badge bg-secondary-subtle text-secondary rounded-pill px-2 py-0.5" style={{ fontSize: "0.68rem" }}>
                            Weekend
                          </span>
                        )}
                      </div>

                      {/* Single Mode: In-Clinic View */}
                      {isInClinicView && (
                        <>
                          <div style={{ minWidth: 120 }}>
                            {offlineAvailable ? (
                              <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2.5 py-1 d-inline-flex align-items-center gap-1.5">
                                <span className="rounded-circle bg-success" style={{ width: 6, height: 6 }}></span>
                                In-Clinic Open
                              </span>
                            ) : (
                              <span className="badge bg-light text-muted border rounded-pill px-2.5 py-1 d-inline-flex align-items-center gap-1.5">
                                <span className="rounded-circle bg-secondary" style={{ width: 6, height: 6 }}></span>
                                Day Off
                              </span>
                            )}
                          </div>

                          <div className="flex-grow-1">
                            {offlineAvailable && offlineSessions.length > 0 ? (
                              <div className="d-flex flex-wrap gap-2">
                                {offlineSessions.map((s, idx) => (
                                  <span
                                    key={idx}
                                    className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-3 py-1.5 d-inline-flex align-items-center gap-1.5 shadow-xs"
                                  >
                                    <i className="bi bi-building"></i>
                                    <span>{s.startTime} – {s.endTime}</span>
                                  </span>
                                ))}
                              </div>
                            ) : offlineAvailable ? (
                              <span className="text-muted small fst-italic">Open for general in-clinic consultation</span>
                            ) : (
                              <span className="text-muted small">No clinic hours</span>
                            )}
                          </div>
                        </>
                      )}

                      {/* Single Mode: Online View */}
                      {isOnlineView && (
                        <>
                          <div style={{ minWidth: 120 }}>
                            {onlineAvailable ? (
                              <span className="badge bg-info-subtle text-info border border-info-subtle rounded-pill px-2.5 py-1 d-inline-flex align-items-center gap-1.5">
                                <span className="rounded-circle bg-info" style={{ width: 6, height: 6 }}></span>
                                Online Active
                              </span>
                            ) : (
                              <span className="badge bg-light text-muted border rounded-pill px-2.5 py-1 d-inline-flex align-items-center gap-1.5">
                                <span className="rounded-circle bg-secondary" style={{ width: 6, height: 6 }}></span>
                                No Video Duty
                              </span>
                            )}
                          </div>

                          <div className="flex-grow-1">
                            {onlineAvailable && onlineSessions.length > 0 ? (
                              <div className="d-flex flex-wrap gap-2">
                                {onlineSessions.map((s, idx) => (
                                  <span
                                    key={idx}
                                    className="badge bg-info-subtle text-dark border border-info rounded-pill px-3 py-1.5 d-inline-flex align-items-center gap-1.5 shadow-xs"
                                  >
                                    <i className="bi bi-camera-video text-info"></i>
                                    <span>{s.startTime} – {s.endTime}</span>
                                  </span>
                                ))}
                              </div>
                            ) : onlineAvailable ? (
                              <span className="text-muted small fst-italic">Open for online video appointments</span>
                            ) : (
                              <span className="text-muted small">No online hours</span>
                            )}
                          </div>
                        </>
                      )}

                      {/* Combined View: Showing both side-by-side */}
                      {isCombined && (
                        <div className="flex-grow-1 d-flex flex-column flex-md-row gap-3">
                          {/* In-Clinic column */}
                          <div className="flex-grow-1 border-end-md pe-md-3">
                            <div className="small fw-bold text-muted mb-1 d-flex align-items-center gap-1">
                              <i className="bi bi-building text-primary"></i>
                              <span>In-Clinic:</span>
                              {offlineAvailable ? (
                                <span className="badge bg-success-subtle text-success py-0.5 px-1.5 rounded-pill" style={{ fontSize: "0.68rem" }}>Open</span>
                              ) : (
                                <span className="badge bg-light text-muted py-0.5 px-1.5 rounded-pill" style={{ fontSize: "0.68rem" }}>Closed</span>
                              )}
                            </div>
                            {offlineAvailable && offlineSessions.length > 0 ? (
                              <div className="d-flex flex-wrap gap-1.5">
                                {offlineSessions.map((s, idx) => (
                                  <span key={idx} className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-2.5 py-1 small">
                                    {s.startTime} – {s.endTime}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-muted small">{offlineAvailable ? "Open hours" : "None"}</span>
                            )}
                          </div>

                          {/* Online column */}
                          <div className="flex-grow-1 ps-md-2">
                            <div className="small fw-bold text-muted mb-1 d-flex align-items-center gap-1">
                              <i className="bi bi-camera-video text-info"></i>
                              <span>Online Video:</span>
                              {onlineAvailable ? (
                                <span className="badge bg-info-subtle text-info py-0.5 px-1.5 rounded-pill" style={{ fontSize: "0.68rem" }}>Active</span>
                              ) : (
                                <span className="badge bg-light text-muted py-0.5 px-1.5 rounded-pill" style={{ fontSize: "0.68rem" }}>Off</span>
                              )}
                            </div>
                            {onlineAvailable && onlineSessions.length > 0 ? (
                              <div className="d-flex flex-wrap gap-1.5">
                                {onlineSessions.map((s, idx) => (
                                  <span key={idx} className="badge bg-info-subtle text-dark border border-info rounded-pill px-2.5 py-1 small">
                                    {s.startTime} – {s.endTime}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-muted small">{onlineAvailable ? "Online hours" : "None"}</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* ── Leaves & Vacation Schedule ──────────────────────── */}
            <section className="panel p-4 animate-fade-in">
              <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                <div>
                  <h2 className="h6 text-uppercase fw-bold text-muted mb-0 letter-spacing-1">
                    <i className="bi bi-calendar-x-fill text-warning me-1.5"></i> Planned Leaves & Vacations
                  </h2>
                  <p className="text-muted small mb-0">Dates blocked out for leave or clinical absences.</p>
                </div>
                <Link
                  to={`/${role}/${_id}/docSchedule/update/${schedule._id}`}
                  className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                >
                  <i className="bi bi-plus-lg me-1"></i> Add Leave
                </Link>
              </div>

              {schedule.leaves?.length > 0 ? (
                <div className="row g-3">
                  {schedule.leaves.map((l, idx) => (
                    <div key={idx} className="col-12 col-md-6 col-lg-4">
                      <div className="p-3 bg-light rounded-3 border h-100 d-flex align-items-start gap-3">
                        <div className="p-2 bg-warning-subtle text-warning-emphasis rounded-circle flex-shrink-0">
                          <i className="bi bi-airplane-fill fs-5"></i>
                        </div>
                        <div className="min-w-0">
                          <strong className="text-dark d-block small">
                            {formatDate(l.fromDate)} – {formatDate(l.toDate)}
                          </strong>
                          <span className="text-muted small d-block text-truncate">
                            {l.reason || "Scheduled absence / Vacation"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 bg-light rounded-3 border text-center text-muted">
                  <i className="bi bi-calendar-check fs-2 text-success opacity-75 mb-1 d-block"></i>
                  <strong className="text-dark d-block small">No Planned Leaves</strong>
                  <span className="small text-muted">The doctor is available according to the regular weekly timetable.</span>
                </div>
              )}
            </section>
          </>
        )}

      </div>
    </main>
  );
}