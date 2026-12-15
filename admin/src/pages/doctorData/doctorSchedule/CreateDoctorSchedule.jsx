import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { createDoctorSchedule } from "../../../Redux/ActionCreators/DoctorScheduleActionCreators";
import { getSingleDoctor } from "../../../Redux/ActionCreators/DoctorActionCreators";
import { getHospital } from "../../../Redux/ActionCreators/HospitalActionCreators";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const checklist = [
  {
    dot: "bg-success",
    title: "Doctor confirmed",
    body: "The schedule is created for this doctor automatically.",
  },
  {
    dot: "bg-primary",
    title: "Set separate schedules",
    body: "Configure distinct days & times for In-Clinic vs Online video appointments.",
  },
  {
    dot: "bg-warning",
    title: "Add leaves (optional)",
    body: "Block out date ranges the doctor won't be available.",
  },
];

function emptyWeeklySchedule() {
  return DAYS.map((day) => ({ day, available: true, sessions: [] }));
}

export default function CreateDoctorSchedule() {
  const { _id } = useParams();
  const [scheduleTab, setScheduleTab] = useState("offline"); // "offline" | "online"
  const [data, setData] = useState({
    doctor: _id ?? "",
    hospital: "",
    slotDuration: 30,
    maxPatientsPerDay: 25,
    consultationMode: { online: true, offline: true },
    active: true,
    weeklySchedule: emptyWeeklySchedule(),
    onlineWeeklySchedule: emptyWeeklySchedule(),
    leaves: [],
  });

  const error = {
    doctor: _id ? "" : "Doctor Field is Mandatory",
  };

  const [show, setShow] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Normalize doctor whether stored as an array or a single object in Redux
  const doctorRaw = useSelector((state) => state.DoctorStateData);
  const doctor = Array.isArray(doctorRaw)
    ? doctorRaw.find((d) => d && (d._id === _id || d.user === _id)) || doctorRaw[0]
    : doctorRaw;
  const HospitalStateData = useSelector((state) => state.HospitalStateData);

  useEffect(() => {
    dispatch(getSingleDoctor(_id));
  }, [_id, dispatch]);

  useEffect(() => {
    dispatch(getHospital());
  }, [dispatch]);

  // Auto-fill hospital if doctor profile has an associated hospital
  useEffect(() => {
    if (doctor) {
      const docHospital = typeof doctor.hospital === "object" ? doctor.hospital?._id : doctor.hospital;
      if (docHospital && !data.hospital) {
        setData((old) => ({ ...old, hospital: docHospital }));
      }
    }
  }, [doctor, data.hospital]);

  function getInputData(e) {
    const name = e.target.name;
    const value = e.target.value;

    setData((old) => ({
      ...old,
      [name]: name === "active" ? value === "1" : value,
    }));
  }

  function toggleConsultationMode(mode) {
    setData((old) => ({
      ...old,
      consultationMode: {
        ...old.consultationMode,
        [mode]: !old.consultationMode[mode],
      },
    }));
  }

  function toggleDayAvailable(type, dayIndex) {
    const key = type === "online" ? "onlineWeeklySchedule" : "weeklySchedule";
    setData((old) => ({
      ...old,
      [key]: old[key].map((d, i) =>
        i === dayIndex ? { ...d, available: !d.available } : d,
      ),
    }));
  }

  function addSession(type, dayIndex) {
    const key = type === "online" ? "onlineWeeklySchedule" : "weeklySchedule";
    setData((old) => ({
      ...old,
      [key]: old[key].map((d, i) =>
        i === dayIndex
          ? { ...d, sessions: [...d.sessions, { startTime: "09:00", endTime: "13:00" }] }
          : d,
      ),
    }));
  }

  function removeSession(type, dayIndex, sessionIndex) {
    const key = type === "online" ? "onlineWeeklySchedule" : "weeklySchedule";
    setData((old) => ({
      ...old,
      [key]: old[key].map((d, i) =>
        i === dayIndex
          ? { ...d, sessions: d.sessions.filter((_, si) => si !== sessionIndex) }
          : d,
      ),
    }));
  }

  function updateSession(type, dayIndex, sessionIndex, field, value) {
    const key = type === "online" ? "onlineWeeklySchedule" : "weeklySchedule";
    setData((old) => ({
      ...old,
      [key]: old[key].map((d, i) =>
        i === dayIndex
          ? {
              ...d,
              sessions: d.sessions.map((s, si) =>
                si === sessionIndex ? { ...s, [field]: value } : s,
              ),
            }
          : d,
      ),
    }));
  }

  function copyOfflineScheduleToOnline() {
    setData((old) => ({
      ...old,
      onlineWeeklySchedule: JSON.parse(JSON.stringify(old.weeklySchedule)),
    }));
  }

  function addLeave() {
    setData((old) => ({
      ...old,
      leaves: [...old.leaves, { fromDate: "", toDate: "", reason: "" }],
    }));
  }

  function removeLeave(index) {
    setData((old) => ({
      ...old,
      leaves: old.leaves.filter((_, i) => i !== index),
    }));
  }

  function updateLeave(index, field, value) {
    setData((old) => ({
      ...old,
      leaves: old.leaves.map((l, i) =>
        i === index ? { ...l, [field]: value } : l,
      ),
    }));
  }

  function postSubmit(e) {
    e.preventDefault();
    const errorItem = Object.values(error).find((x) => x !== "");
    if (errorItem) {
      setShow(true);
      return;
    }

    const payload = {
      doctor: data.doctor,
      hospital: data.hospital || undefined,
      slotDuration: parseInt(data.slotDuration),
      maxPatientsPerDay: parseInt(data.maxPatientsPerDay),
      consultationMode: data.consultationMode,
      active: data.active,
      weeklySchedule: data.weeklySchedule,
      onlineWeeklySchedule: data.onlineWeeklySchedule,
      leaves: data.leaves,
    };

    dispatch(createDoctorSchedule(payload));
    navigate(`/${localStorage.getItem("role")}/${_id}/docSchedule`);
  }

  return (
    <>
      <style>{`
        .day-card {
          border: 1px solid var(--admin-border);
          border-radius: 8px;
          padding: 14px 16px;
          margin-bottom: 10px;
          background: var(--admin-surface);
        }
        .day-card.is-off { background: var(--admin-surface-soft); }
        .day-card-head {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 4px;
        }
        .day-card-head .form-check-label { font-size: 0.92rem; }
        .session-row {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 0;
          border-top: 1px solid var(--admin-border);
        }
        .session-row:first-of-type { border-top: none; }
        .session-row .bi-arrow-right { color: var(--admin-muted); }
        .leave-row {
          border: 1px solid var(--admin-border);
          border-left: 3px solid var(--admin-warning);
          border-radius: 8px;
          padding: 10px 12px;
          margin-top: 8px;
          background: var(--admin-surface);
        }
        .section-label {
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.04em;
          text-transform: uppercase; color: var(--admin-muted);
        }
      `}</style>

      <main className="dashboard-content">
        <div className="container-fluid px-3 px-lg-4 py-4">
          <div className="page-heading">
            <div className="page-heading-copy">
              <span className="page-icon">
                <i className="bi bi-plus-circle" aria-hidden="true"></i>
              </span>
              <div>
                <p className="eyebrow mb-1">Management</p>
                <h1 className="h3 mb-1">Add Doctor Schedule</h1>
                <p className="text-muted mb-0">
                  Set up weekly availability, session timings, and leaves for a
                  doctor.
                </p>
              </div>
            </div>
            <div className="heading-actions">
              <Link
                className="btn btn-outline-secondary btn-sm"
                to="/doctor-schedule"
              >
                <i className="bi bi-arrow-left" aria-hidden="true"></i> Back to
                Schedules
              </Link>
            </div>
          </div>

          {show && (
            <div className="alert alert-danger alert-dismissible" role="alert">
              {Object.values(error).find((x) => x !== "")}
              <button
                type="button"
                className="btn-close"
                onClick={() => setShow(false)}
                aria-label="Close"
              />
            </div>
          )}

          <section className="row g-3">
            <div className="col-12 col-xl-8">
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <h2 className="h5 mb-1 section-title">
                      <i className="bi bi-calendar-week" aria-hidden="true"></i>
                      <span>Schedule Information</span>
                    </h2>
                    <p className="text-muted mb-0">
                      Fill in the details to create a new doctor schedule.
                    </p>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Doctor</label>
                    <input
                      className="form-control"
                      type="text"
                      value={doctor?.name ?? "Loading…"}
                      disabled
                      readOnly
                    />
                    <div className="form-text">
                      Schedule will be created for this doctor.
                    </div>
                    {error.doctor && (
                      <div className="text-danger small mt-1">
                        {error.doctor}
                      </div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label" htmlFor="hospital">
                      Hospital
                    </label>
                    <select
                      className="form-select"
                      id="hospital"
                      name="hospital"
                      value={data.hospital}
                      onChange={getInputData}
                    >
                      <option value="">Select Hospital</option>
                      {Array.isArray(HospitalStateData) &&
                        HospitalStateData
                          .filter((x) => x && x.active)
                          .map((item) => (
                            <option key={item._id} value={item._id}>
                              {item.name}
                            </option>
                          ))}
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label" htmlFor="slotDuration">
                      Slot Duration (minutes)
                    </label>
                    <input
                      className="form-control"
                      id="slotDuration"
                      type="number"
                      name="slotDuration"
                      value={data.slotDuration}
                      onChange={getInputData}
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label" htmlFor="maxPatientsPerDay">
                      Max Patients Per Day
                    </label>
                    <input
                      className="form-control"
                      id="maxPatientsPerDay"
                      type="number"
                      name="maxPatientsPerDay"
                      value={data.maxPatientsPerDay}
                      onChange={getInputData}
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label" htmlFor="active">
                      Status
                    </label>
                    <select
                      className="form-select"
                      id="active"
                      name="active"
                      value={data.active ? "1" : "0"}
                      onChange={getInputData}
                    >
                      <option value="1">Active</option>
                      <option value="0">Inactive</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label">Consultation Mode</label>
                    <div className="d-flex gap-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="online"
                          checked={data.consultationMode.online}
                          onChange={() => toggleConsultationMode("online")}
                        />
                        <label className="form-check-label" htmlFor="online">
                          Online
                        </label>
                      </div>
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="offline"
                          checked={data.consultationMode.offline}
                          onChange={() => toggleConsultationMode("offline")}
                        />
                        <label className="form-check-label" htmlFor="offline">
                          Offline
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 pb-2 border-bottom">
                      <div>
                        <label className="form-label mb-0 fw-bold fs-6">
                          Consultation Schedules (In-Clinic & Online)
                        </label>
                        <p className="text-muted small mb-0">
                          Configure separate days and time sessions for clinic visits and online video consultations.
                        </p>
                      </div>

                      {scheduleTab === "online" && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary rounded-pill px-3 d-inline-flex align-items-center gap-1.5"
                          onClick={copyOfflineScheduleToOnline}
                          title="Copy all in-clinic days and session timings into online schedule"
                        >
                          <i className="bi bi-copy" aria-hidden="true"></i>
                          <span>Copy from In-Clinic</span>
                        </button>
                      )}
                    </div>

                    {/* Schedule Type Tab Switcher */}
                    <div className="d-flex flex-wrap gap-2 p-1.5 bg-light rounded-3 mb-3 border">
                      <button
                        type="button"
                        className={`btn btn-sm rounded-2 flex-grow-1 py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 ${
                          scheduleTab === "offline"
                            ? "btn-primary shadow-sm"
                            : "btn-light text-secondary border-0"
                        }`}
                        onClick={() => setScheduleTab("offline")}
                      >
                        <i className="bi bi-building"></i>
                        <span>In-Clinic (Offline) Schedule</span>
                        <span className={`badge rounded-pill ms-1 ${scheduleTab === "offline" ? "bg-white text-primary" : "bg-secondary-subtle text-secondary"}`}>
                          {data.weeklySchedule.filter((d) => d.available).length} Active Days
                        </span>
                      </button>

                      <button
                        type="button"
                        className={`btn btn-sm rounded-2 flex-grow-1 py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 ${
                          scheduleTab === "online"
                            ? "btn-primary shadow-sm"
                            : "btn-light text-secondary border-0"
                        }`}
                        onClick={() => setScheduleTab("online")}
                      >
                        <i className="bi bi-camera-video"></i>
                        <span>Online Appointment Schedule</span>
                        <span className={`badge rounded-pill ms-1 ${scheduleTab === "online" ? "bg-white text-primary" : "bg-secondary-subtle text-secondary"}`}>
                          {data.onlineWeeklySchedule.filter((d) => d.available).length} Active Days
                        </span>
                      </button>
                    </div>

                    {/* Mode Notice if disabled */}
                    {scheduleTab === "online" && !data.consultationMode.online && (
                      <div className="alert alert-warning py-2.5 px-3 d-flex align-items-center justify-content-between gap-2 mb-3">
                        <div className="d-flex align-items-center gap-2 small">
                          <i className="bi bi-exclamation-triangle-fill fs-6 text-warning"></i>
                          <span><strong>Note:</strong> Online consultation mode is currently unchecked above. Enable it to allow patients to book online appointments.</span>
                        </div>
                        <button
                          type="button"
                          className="btn btn-xs btn-outline-dark rounded-pill px-2.5 py-1 text-nowrap"
                          onClick={() => toggleConsultationMode("online")}
                        >
                          Enable Online Mode
                        </button>
                      </div>
                    )}

                    {scheduleTab === "offline" && !data.consultationMode.offline && (
                      <div className="alert alert-secondary py-2.5 px-3 d-flex align-items-center justify-content-between gap-2 mb-3">
                        <div className="d-flex align-items-center gap-2 small">
                          <i className="bi bi-info-circle-fill fs-6 text-secondary"></i>
                          <span><strong>Note:</strong> In-clinic consultation mode is currently unchecked above.</span>
                        </div>
                        <button
                          type="button"
                          className="btn btn-xs btn-outline-dark rounded-pill px-2.5 py-1 text-nowrap"
                          onClick={() => toggleConsultationMode("offline")}
                        >
                          Enable Offline Mode
                        </button>
                      </div>
                    )}

                    {/* Days and Sessions for active tab */}
                    <div className="mb-3">
                      {(scheduleTab === "online" ? data.onlineWeeklySchedule : data.weeklySchedule).map((d, dayIndex) => (
                        <div key={d.day} className={`day-card ${d.available ? "" : "is-off"}`}>
                          <div className="day-card-head">
                            <div className="form-check">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                id={`${scheduleTab}-day-${d.day}`}
                                checked={d.available}
                                onChange={() => toggleDayAvailable(scheduleTab, dayIndex)}
                              />
                              <label
                                className="form-check-label fw-semibold"
                                htmlFor={`${scheduleTab}-day-${d.day}`}
                              >
                                {d.day}
                              </label>
                            </div>
                            {d.available && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => addSession(scheduleTab, dayIndex)}
                              >
                                <i className="bi bi-plus" aria-hidden="true"></i>{" "}
                                Add {scheduleTab === "online" ? "Online" : "In-Clinic"} Session
                              </button>
                            )}
                          </div>

                          {d.available &&
                            d.sessions.map((s, sessionIndex) => (
                              <div key={sessionIndex} className="session-row">
                                <span className="small text-muted fw-semibold me-1">Slot:</span>
                                <input
                                  className="form-control form-control-sm"
                                  type="time"
                                  value={s.startTime}
                                  onChange={(e) =>
                                    updateSession(
                                      scheduleTab,
                                      dayIndex,
                                      sessionIndex,
                                      "startTime",
                                      e.target.value,
                                    )
                                  }
                                />
                                <i className="bi bi-arrow-right"></i>
                                <input
                                  className="form-control form-control-sm"
                                  type="time"
                                  value={s.endTime}
                                  onChange={(e) =>
                                    updateSession(
                                      scheduleTab,
                                      dayIndex,
                                      sessionIndex,
                                      "endTime",
                                      e.target.value,
                                    )
                                  }
                                />
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() =>
                                    removeSession(scheduleTab, dayIndex, sessionIndex)
                                  }
                                  title="Remove Session"
                                >
                                  <i className="bi bi-trash" aria-hidden="true"></i>
                                </button>
                              </div>
                            ))}

                          {d.available && d.sessions.length === 0 && (
                            <p className="text-muted small mb-0 mt-2">
                              No {scheduleTab === "online" ? "online consultation" : "in-clinic"} sessions added for {d.day}.
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center">
                      <label className="form-label mb-0">Leaves</label>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={addLeave}
                      >
                        <i className="bi bi-plus" aria-hidden="true"></i> Add
                        Leave
                      </button>
                    </div>
                    {data.leaves.length === 0 && (
                      <p className="text-muted small mb-0 mt-2">
                        No leaves added.
                      </p>
                    )}
                    {data.leaves.map((l, index) => (
                      <div key={index} className="leave-row row g-2 align-items-center">
                        <div className="col-md-3">
                          <input
                            className="form-control form-control-sm"
                            type="date"
                            value={l.fromDate}
                            onChange={(e) =>
                              updateLeave(index, "fromDate", e.target.value)
                            }
                          />
                        </div>
                        <div className="col-md-3">
                          <input
                            className="form-control form-control-sm"
                            type="date"
                            value={l.toDate}
                            onChange={(e) =>
                              updateLeave(index, "toDate", e.target.value)
                            }
                          />
                        </div>
                        <div className="col-md-5">
                          <input
                            className="form-control form-control-sm"
                            type="text"
                            placeholder="Reason"
                            value={l.reason}
                            onChange={(e) =>
                              updateLeave(index, "reason", e.target.value)
                            }
                          />
                        </div>
                        <div className="col-md-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => removeLeave(index)}
                          >
                            <i className="bi bi-trash" aria-hidden="true"></i>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                  <Link className="btn btn-outline-secondary" to="/doctor-schedule">
                    Cancel
                  </Link>
                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={postSubmit}
                  >
                    <i className="bi bi-check-circle" aria-hidden="true"></i>{" "}
                    Create Schedule
                  </button>
                </div>
              </div>
            </div>

            <div className="col-12 col-xl-4">
              <div className="panel h-100">
                <h2 className="h5 mb-3 section-title">
                  <i className="bi bi-list-check" aria-hidden="true"></i>
                  <span>Setup Checklist</span>
                </h2>
                <div className="activity-list">
                  {checklist.map(({ dot, title, body }) => (
                    <div key={title} className="activity-item">
                      <span className={`activity-dot ${dot}`}></span>
                      <div>
                        <p className="mb-1 fw-semibold">{title}</p>
                        <p className="text-muted small mb-0">{body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}