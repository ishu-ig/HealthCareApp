import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getNurseSchedule,
  deleteNurseSchedule,
  updateNurseSchedule,
} from "../../../Redux/ActionCreators/NurseScheduleActionCreators";
import { getSingleNurse } from "../../../Redux/ActionCreators/NurseActionCreators";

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

export default function NurseSchedule() {
  const { _id } = useParams();
  const role = localStorage.getItem("role");

  const NurseScheduleStateData = useSelector((state) => state.NurseScheduleStateData);
  // Fetched directly by _id, so this is a single nurse object, not an array.
  const nurse = useSelector((state) => state.NurseStateData);
//   console.log(nurse)

  const dispatch = useDispatch();
  const [flag, setFlag] = useState(false);

  useEffect(() => {
    dispatch(getNurseSchedule());
    dispatch(getSingleNurse(_id));
  }, [flag, _id]);

  // `nurse` is unique on NurseScheduleSchema — a nurse has at most one
  // schedule document, so this find() will match zero or one record.
  const schedule = NurseScheduleStateData?.find((s) => {
    const sNurseId = typeof s.nurse === "object" ? s.nurse?._id : s.nurse;
    return sNurseId === _id;
  });

  // Quick at-a-glance counts for the summary strip — how many days this
  // nurse is actually available, out of the 7-day week.
  const availableDaysCount = schedule
    ? DAYS.filter((day) => schedule.weeklySchedule?.find((d) => d.day === day)?.available).length
    : 0;

  function deleteRecord(scheduleId) {
    if (window.confirm("Are you sure you want to delete this schedule?")) {
      dispatch(deleteNurseSchedule({ _id: scheduleId }));
      setFlag((f) => !f);
    }
  }

  function toggleActive() {
    dispatch(updateNurseSchedule({ _id: schedule._id, active: !schedule.active }));
    setFlag((f) => !f);
  }

  function formatDate(d) {
    if (!d) return "";
    const date = new Date(d);
    if (isNaN(date)) return d;
    return date.toLocaleDateString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  if (!nurse) {
    return (
      <main className="dashboard-content">
        <div className="container-fluid px-3 px-lg-4 py-4 d-flex align-items-center justify-content-center" style={{ minHeight: "50vh" }}>
          <div className="text-center">
            <div className="spinner-border text-primary mb-3"></div>
            <p className="text-muted">Loading nurse…</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <>
      <style>{`
        .act-strip {
          display: inline-flex; align-items: center; gap: 2px;
          background: var(--admin-surface-soft);
          border: 1px solid var(--admin-border);
          border-radius: 8px; padding: 3px;
        }
        .act-btn {
          display: inline-flex; align-items: center; justify-content: center;
          width: 32px; height: 32px; border-radius: 6px;
          border: none; background: transparent; cursor: pointer;
          font-size: 0.9rem; color: var(--admin-muted);
          transition: background .13s, color .13s, transform .1s;
          text-decoration: none; position: relative;
        }
        .act-btn:hover { transform: scale(1.08); }
        .act-btn-edit:hover  { background: var(--admin-primary); color: #fff; }
        .act-btn-on:hover    { background: var(--admin-success); color: #fff; }
        .act-btn-off:hover   { background: var(--admin-warning); color: #fff; }
        .act-btn-del:hover   { background: var(--admin-danger); color: #fff; }
        .act-sep { width: 1px; height: 18px; background: var(--admin-border); flex-shrink: 0; }
        .act-btn::after {
          content: attr(data-tip);
          position: absolute; bottom: calc(100% + 6px); left: 50%;
          transform: translateX(-50%);
          background: #0f172a; color: #fff;
          font-size: 0.67rem; font-weight: 600;
          padding: 3px 7px; border-radius: 4px; white-space: nowrap;
          pointer-events: none; z-index: 20;
          opacity: 0; transition: opacity .12s;
        }
        .act-btn:hover::after { opacity: 1; }

        .schedule-card {
          border: 1px solid var(--admin-border);
          border-radius: 10px;
          overflow: hidden;
          background: var(--admin-surface);
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
        }
        .schedule-card-header {
          display: flex; align-items: center; justify-content: space-between;
          gap: 12px; padding: 18px 20px;
          background: var(--admin-surface-soft);
          border-bottom: 1px solid var(--admin-border);
          flex-wrap: wrap;
        }
        .nurse-avatar {
          width: 46px; height: 46px; border-radius: 10px;
          background: var(--admin-primary); color: #fff; font-weight: 700; font-size: 1.1rem;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }

        .schedule-stats {
          display: flex; flex-wrap: wrap; gap: 10px;
          padding: 16px 20px;
          border-bottom: 1px solid var(--admin-border);
        }
        .stat-pill {
          display: inline-flex; align-items: center; gap: 7px;
          font-size: 0.8rem; font-weight: 600; color: var(--admin-text);
          background: var(--admin-surface); border: 1px solid var(--admin-border);
          border-radius: 8px; padding: 6px 12px;
        }
        .stat-pill i { color: var(--admin-primary); }
        .stat-pill.stat-pill-highlight {
          background: color-mix(in srgb, var(--admin-primary) 10%, transparent);
          border-color: color-mix(in srgb, var(--admin-primary) 30%, transparent);
        }

        /* ── Empty schedule state ── */
        .empty-schedule {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 4px; padding: 56px 24px; text-align: center;
        }
        .empty-schedule-icon {
          width: 60px; height: 60px; border-radius: 8px;
          background: var(--admin-primary); color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.5rem;
          margin-bottom: 18px;
        }
        .empty-schedule-title {
          font-size: 1.05rem; font-weight: 700; color: var(--admin-text);
          margin: 0 0 6px;
        }
        .empty-schedule-body {
          font-size: 0.88rem; color: var(--admin-muted);
          max-width: 340px; margin: 0 0 22px; line-height: 1.5;
        }
        .empty-schedule-cta {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 22px; font-size: 0.92rem; font-weight: 600;
          color: #fff; background: var(--admin-primary); border: none; border-radius: 8px;
          text-decoration: none;
          transition: background 0.15s, transform 0.12s;
        }
        .empty-schedule-cta:hover {
          background: var(--admin-primary-dark); color: #fff;
          transform: translateY(-1px);
        }
        .empty-schedule-cta:active { transform: translateY(0); }
        .empty-schedule-cta i { font-size: 1rem; }
        .empty-schedule-hint {
          margin-top: 16px; font-size: 0.76rem; color: var(--admin-muted);
          display: flex; align-items: center; gap: 6px;
        }

        /* ── Weekly rows ── */
        .week-block { border-bottom: 1px solid var(--admin-border); }
        .week-block-title {
          display: flex; align-items: center; gap: 6px;
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.04em;
          text-transform: uppercase; color: var(--admin-muted);
          padding: 14px 20px 6px;
        }
        .day-row {
          display: grid;
          grid-template-columns: 130px 108px 1fr;
          grid-template-areas: "name status sessions";
          align-items: center; gap: 12px; padding: 11px 20px;
          border-top: 1px solid var(--admin-border);
          border-left: 3px solid transparent;
          transition: background .12s;
        }
        .day-row:first-of-type { border-top: none; }
        .day-row.is-weekend { background: color-mix(in srgb, var(--admin-primary) 3%, transparent); }
        .day-row:hover { background: var(--admin-surface-soft); }
        .day-row.available { border-left-color: var(--admin-success); }
        .day-row-name { grid-area: name; font-weight: 600; font-size: 0.88rem; color: var(--admin-text); }
        .day-row.unavailable .day-row-name { color: var(--admin-muted); }
        .day-row-status { grid-area: status; }
        .day-row-sessions { grid-area: sessions; }

        .status-pill {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 0.7rem; font-weight: 700; letter-spacing: 0.01em;
          padding: 3px 10px; border-radius: 999px;
        }
        .status-pill .status-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; }
        .status-pill.is-available {
          background: color-mix(in srgb, var(--admin-success) 14%, transparent);
          color: var(--admin-success);
        }
        .status-pill.is-off {
          background: var(--admin-surface-soft);
          color: var(--admin-muted);
        }

        .session-chip {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 0.76rem; font-weight: 600;
          background: var(--admin-surface); color: var(--admin-primary);
          border: 1px solid var(--admin-primary);
          border-radius: 6px;
          padding: 3px 9px; margin: 2px 6px 2px 0;
        }
        .session-chip .shift-label {
          font-weight: 700; text-transform: uppercase; font-size: 0.64rem;
          letter-spacing: 0.03em; opacity: 0.8;
        }

        @media (max-width: 576px) {
          .day-row {
            grid-template-columns: 1fr auto;
            grid-template-areas:
              "name status"
              "sessions sessions";
            row-gap: 6px;
          }
        }

        /* ── Leaves ── */
        .leaves-section { padding: 16px 20px; }
        .leave-chip {
          display: inline-flex; align-items: center; gap: 7px;
          font-size: 0.78rem; font-weight: 600; color: var(--admin-text);
          background: var(--admin-surface); border: 1px solid var(--admin-border);
          border-left: 3px solid var(--admin-warning);
          border-radius: 6px; padding: 5px 12px; margin: 3px 8px 3px 0;
        }
        .leave-chip i { color: var(--admin-warning); }
      `}</style>

      <main className="dashboard-content">
        <div className="container-fluid px-3 px-lg-4 py-4">
          <div className="page-heading">
            <div className="page-heading-copy">
              <span className="page-icon">
                <i className="bi bi-calendar-week" aria-hidden="true"></i>
              </span>
              <div>
                <p className="eyebrow mb-1">Management</p>
                <h1 className="h3 mb-1">Nurse Schedule</h1>
                <p className="text-muted mb-0">
                  {nurse.name}'s weekly availability and leaves.
                </p>
              </div>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-12">
              <div className="schedule-card">
                <div className="schedule-card-header">
                  <div className="d-flex align-items-center gap-3">
                    <div className="nurse-avatar">
                      {nurse.name?.charAt(0)?.toUpperCase() ?? "N"}
                    </div>
                    <div>
                      <div className="fw-semibold">{nurse.name}</div>
                      <div className="text-muted small">
                        {nurse.qualification ?? "Nurse"}
                        {nurse.hospital?.name ? ` · ${nurse.hospital.name}` : ""}
                      </div>
                    </div>
                  </div>

                  {schedule && (
                    <div className="d-flex align-items-center gap-2">
                      <span className={`badge ${schedule.active ? "text-bg-success" : "text-bg-secondary"}`}>
                        {schedule.active ? "Active" : "Inactive"}
                      </span>
                      <div className="act-strip">
                        <Link
                          className="act-btn act-btn-edit"
                          to={`/${role}/${_id}/nurseSchedule/update/${schedule._id}`}
                          data-tip="Edit"
                          title="Edit"
                        >
                          <i className="bi bi-pencil-square"></i>
                        </Link>
                        <span className="act-sep"></span>
                        <button
                          className={`act-btn ${schedule.active ? "act-btn-off" : "act-btn-on"}`}
                          onClick={toggleActive}
                          data-tip={schedule.active ? "Deactivate" : "Activate"}
                          title={schedule.active ? "Deactivate" : "Activate"}
                        >
                          <i className={`bi ${schedule.active ? "bi-pause-fill" : "bi-play-fill"}`}></i>
                        </button>
                        {role === "Admin" && (
                          <>
                            <span className="act-sep"></span>
                            <button
                              className="act-btn act-btn-del"
                              onClick={() => deleteRecord(schedule._id)}
                              data-tip="Delete"
                              title="Delete"
                            >
                              <i className="bi bi-trash3-fill"></i>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {!schedule ? (
                  <div className="empty-schedule">
                    <div className="empty-schedule-icon">
                      <i className="bi bi-calendar-plus"></i>
                    </div>
                    <h3 className="empty-schedule-title">No schedule set up yet</h3>
                    <p className="empty-schedule-body">
                      {nurse.name} doesn't have a weekly schedule. Set up availability,
                      shift timings, and leaves to start accepting bookings.
                    </p>
                    <Link className="empty-schedule-cta" to={`/${role}/${_id}/nurseSchedule/create`}>
                      <i className="bi bi-plus-circle"></i>
                      Create Schedule
                    </Link>
                    <div className="empty-schedule-hint">
                      <i className="bi bi-info-circle"></i>
                      Takes about 2 minutes to set up
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="schedule-stats">
                      <span className="stat-pill stat-pill-highlight">
                        <i className="bi bi-calendar-check"></i> {availableDaysCount} of 7 days available
                      </span>
                      <span className="stat-pill">
                        <i className="bi bi-people"></i> {schedule.maxPatientsPerDay} patients/day
                      </span>
                      {schedule.onlineConsultation && (
                        <span className="stat-pill"><i className="bi bi-camera-video"></i> Online Consultation</span>
                      )}
                      {schedule.homeVisit && (
                        <span className="stat-pill"><i className="bi bi-house-heart"></i> Home Visit</span>
                      )}
                    </div>

                    <div className="week-block">
                      <div className="week-block-title">
                        <i className="bi bi-calendar3"></i> Weekly availability
                      </div>
                      {DAYS.map((day) => {
                        const daySchedule = schedule.weeklySchedule?.find((d) => d.day === day);
                        const available = daySchedule?.available;
                        const shifts = daySchedule?.shifts ?? [];
                        const isWeekend = WEEKEND_DAYS.has(day);
                        return (
                          <div
                            key={day}
                            className={`day-row ${available ? "available" : "unavailable"}${isWeekend ? " is-weekend" : ""}`}
                          >
                            <div className="day-row-name">{day}</div>
                            <div className="day-row-status">
                              <span className={`status-pill ${available ? "is-available" : "is-off"}`}>
                                <span className="status-dot"></span>
                                {available ? "Available" : "Off"}
                              </span>
                            </div>
                            <div className="day-row-sessions">
                              {available && shifts.length > 0 ? (
                                shifts.map((s, i) => (
                                  <span key={i} className="session-chip">
                                    <i className="bi bi-clock"></i>
                                    <span className="shift-label">{s.shift}</span>
                                    {s.startTime} – {s.endTime}
                                  </span>
                                ))
                              ) : available ? (
                                <span className="text-muted small">No shifts added</span>
                              ) : (
                                <span className="text-muted small">—</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="leaves-section">
                      <div className="fw-semibold small mb-2">
                        <i className="bi bi-airplane" aria-hidden="true"></i> Leaves
                      </div>
                      {schedule.leaves?.length > 0 ? (
                        <div>
                          {schedule.leaves.map((l, i) => (
                            <span key={i} className="leave-chip">
                              <i className="bi bi-calendar-x"></i>
                              {formatDate(l.from)} – {formatDate(l.to)}
                              {l.reason ? ` · ${l.reason}` : ""}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted small mb-0">No leaves scheduled.</p>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}