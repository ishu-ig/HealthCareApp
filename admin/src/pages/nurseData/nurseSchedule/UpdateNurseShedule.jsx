import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  updateNurseSchedule,
  getNurseSchedule,
} from "../../../Redux/ActionCreators/NurseScheduleActionCreators";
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

const SHIFT_TYPES = ["Morning", "Evening", "Night", "Custom"];

const checklist = [
  {
    dot: "bg-success",
    title: "Review availability",
    body: "Confirm days, shifts, and patient limits are still accurate.",
  },
  {
    dot: "bg-primary",
    title: "Update leaves",
    body: "Add upcoming leave dates or remove ones that have passed.",
  },
  {
    dot: "bg-warning",
    title: "Check status",
    body: "Deactivate the schedule if the nurse is temporarily unavailable.",
  },
];

function emptyWeeklySchedule() {
  return DAYS.map((day) => ({ day, available: true, shifts: [] }));
}

function getRefId(field) {
  if (!field) return "";
  return typeof field === "object" ? field._id ?? "" : field;
}

export default function UpdateNurseSchedule() {
  const { _nurseId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [data, setData] = useState({
    _id: "",
    nurse: "",
    hospital: "",
    maxPatientsPerDay: 10,
    homeVisit: false,
    onlineConsultation: false,
    active: true,
    weeklySchedule: emptyWeeklySchedule(),
    leaves: [],
  });

  const [show, setShow] = useState(false);

  const NurseScheduleStateData = useSelector(
    (state) => state.NurseScheduleStateData,
  );
  const HospitalStateData = useSelector((state) => state.HospitalStateData);

  // Fetch reference data once on mount.
  useEffect(() => {
    dispatch(getHospital());
    dispatch(getNurseSchedule());
  }, []);

  // Populate the form whenever the schedule list (or the target id) changes,
  // instead of re-dispatching the fetch on every length change.
  useEffect(() => {
    const item = NurseScheduleStateData?.find((x) => x._id === _nurseId);
    if (item) {
      setData({
        _id: item._id,
        nurse: item.nurse,
        hospital: getRefId(item.hospital),
        maxPatientsPerDay: item.maxPatientsPerDay,
        homeVisit: item.homeVisit ?? false,
        onlineConsultation: item.onlineConsultation ?? false,
        active: item.active,
        weeklySchedule: item.weeklySchedule?.length
          ? item.weeklySchedule
          : emptyWeeklySchedule(),
        leaves: item.leaves ?? [],
      });
    }
  }, [NurseScheduleStateData, _nurseId]);

  function getInputData(e) {
    const name = e.target.name;
    const value = e.target.value;
    setData((old) => ({
      ...old,
      [name]: name === "active" ? value === "1" : value,
    }));
  }

  function toggleBooleanFlag(flag) {
    setData((old) => ({ ...old, [flag]: !old[flag] }));
  }

  function toggleDayAvailable(dayIndex) {
    setData((old) => ({
      ...old,
      weeklySchedule: old.weeklySchedule.map((d, i) =>
        i === dayIndex ? { ...d, available: !d.available } : d,
      ),
    }));
  }

  function addShift(dayIndex) {
    setData((old) => ({
      ...old,
      weeklySchedule: old.weeklySchedule.map((d, i) =>
        i === dayIndex
          ? {
              ...d,
              shifts: [
                ...d.shifts,
                { startTime: "", endTime: "", shift: "Custom" },
              ],
            }
          : d,
      ),
    }));
  }

  function removeShift(dayIndex, shiftIndex) {
    setData((old) => ({
      ...old,
      weeklySchedule: old.weeklySchedule.map((d, i) =>
        i === dayIndex
          ? { ...d, shifts: d.shifts.filter((_, si) => si !== shiftIndex) }
          : d,
      ),
    }));
  }

  function updateShift(dayIndex, shiftIndex, field, value) {
    setData((old) => ({
      ...old,
      weeklySchedule: old.weeklySchedule.map((d, i) =>
        i === dayIndex
          ? {
              ...d,
              shifts: d.shifts.map((s, si) =>
                si === shiftIndex ? { ...s, [field]: value } : s,
              ),
            }
          : d,
      ),
    }));
  }

  function addLeave() {
    setData((old) => ({
      ...old,
      leaves: [...old.leaves, { from: "", to: "", reason: "" }],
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

    if (!data._id) {
      setShow(true);
      return;
    }

    const payload = {
      _id: data._id,
      hospital: data.hospital || undefined,
      maxPatientsPerDay: parseInt(data.maxPatientsPerDay),
      homeVisit: data.homeVisit,
      onlineConsultation: data.onlineConsultation,
      active: data.active,
      weeklySchedule: data.weeklySchedule,
      leaves: data.leaves,
    };

    dispatch(updateNurseSchedule(payload));
    navigate("/nurse-schedule");
  }

  const matchedItem = NurseScheduleStateData?.find(
    (x) => x._id === _nurseId,
  );
  const nurseName =
    (typeof matchedItem?.nurse === "object"
      ? matchedItem.nurse?.name
      : matchedItem?.nurse) ?? "—";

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
          flex-wrap: wrap;
        }
        .session-row:first-of-type { border-top: none; }
        .session-row .bi-arrow-right { color: var(--admin-muted); }
        .session-row .shift-type-select { max-width: 130px; }
        .leave-row {
          border: 1px solid var(--admin-border);
          border-left: 3px solid var(--admin-warning);
          border-radius: 8px;
          padding: 10px 12px;
          margin-top: 8px;
          background: var(--admin-surface);
        }
      `}</style>

      <main className="dashboard-content">
        <div className="container-fluid px-3 px-lg-4 py-4">
          <div className="page-heading">
            <div className="page-heading-copy">
              <span className="page-icon">
                <i className="bi bi-pencil-square" aria-hidden="true"></i>
              </span>
              <div>
                <p className="eyebrow mb-1">Management</p>
                <h1 className="h3 mb-1">Update Nurse Schedule</h1>
                <p className="text-muted mb-0">
                  Edit availability, shift timings, and leaves.
                </p>
              </div>
            </div>
            <div className="heading-actions">
              <Link
                className="btn btn-outline-secondary btn-sm"
                to="/nurse-schedule"
              >
                <i className="bi bi-arrow-left" aria-hidden="true"></i> Back to
                Schedules
              </Link>
            </div>
          </div>

          {show && (
            <div className="alert alert-danger alert-dismissible" role="alert">
              Something needs your attention before saving.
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
                      Update the details for this schedule.
                    </p>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Nurse</label>
                    <input
                      className="form-control"
                      type="text"
                      value={nurseName}
                      disabled
                      readOnly
                    />
                    <div className="form-text">
                      Nurse can't be changed here. Delete and recreate the
                      schedule to reassign it.
                    </div>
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
                      {HospitalStateData?.filter((x) => x.active).map(
                        (item) => (
                          <option key={item._id} value={item._id}>
                            {item.name}
                          </option>
                        ),
                      )}
                    </select>
                  </div>

                  <div className="col-md-6">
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

                  <div className="col-md-6">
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
                    <label className="form-label">Service Options</label>
                    <div className="d-flex gap-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="homeVisit"
                          checked={data.homeVisit}
                          onChange={() => toggleBooleanFlag("homeVisit")}
                        />
                        <label className="form-check-label" htmlFor="homeVisit">
                          Home Visit
                        </label>
                      </div>
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="onlineConsultation"
                          checked={data.onlineConsultation}
                          onChange={() =>
                            toggleBooleanFlag("onlineConsultation")
                          }
                        />
                        <label
                          className="form-check-label"
                          htmlFor="onlineConsultation"
                        >
                          Online Consultation
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="col-12">
                    <label className="form-label d-block">
                      Weekly Schedule
                    </label>
                    {data.weeklySchedule.map((d, dayIndex) => (
                      <div key={d.day} className={`day-card ${d.available ? "" : "is-off"}`}>
                        <div className="day-card-head">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id={`day-${d.day}`}
                              checked={d.available}
                              onChange={() => toggleDayAvailable(dayIndex)}
                            />
                            <label
                              className="form-check-label fw-semibold"
                              htmlFor={`day-${d.day}`}
                            >
                              {d.day}
                            </label>
                          </div>
                          {d.available && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => addShift(dayIndex)}
                            >
                              <i className="bi bi-plus" aria-hidden="true"></i>{" "}
                              Add Shift
                            </button>
                          )}
                        </div>

                        {d.available &&
                          d.shifts.map((s, shiftIndex) => (
                            <div key={shiftIndex} className="session-row">
                              <select
                                className="form-select form-select-sm shift-type-select"
                                value={s.shift}
                                onChange={(e) =>
                                  updateShift(
                                    dayIndex,
                                    shiftIndex,
                                    "shift",
                                    e.target.value,
                                  )
                                }
                              >
                                {SHIFT_TYPES.map((type) => (
                                  <option key={type} value={type}>
                                    {type}
                                  </option>
                                ))}
                              </select>
                              <input
                                className="form-control form-control-sm"
                                type="time"
                                value={s.startTime}
                                onChange={(e) =>
                                  updateShift(
                                    dayIndex,
                                    shiftIndex,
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
                                  updateShift(
                                    dayIndex,
                                    shiftIndex,
                                    "endTime",
                                    e.target.value,
                                  )
                                }
                              />
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() =>
                                  removeShift(dayIndex, shiftIndex)
                                }
                              >
                                <i className="bi bi-trash" aria-hidden="true"></i>
                              </button>
                            </div>
                          ))}

                        {d.available && d.shifts.length === 0 && (
                          <p className="text-muted small mb-0 mt-2">
                            No shifts added yet.
                          </p>
                        )}
                      </div>
                    ))}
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
                            value={l.from ? l.from.substring(0, 10) : ""}
                            onChange={(e) =>
                              updateLeave(index, "from", e.target.value)
                            }
                          />
                        </div>
                        <div className="col-md-3">
                          <input
                            className="form-control form-control-sm"
                            type="date"
                            value={l.to ? l.to.substring(0, 10) : ""}
                            onChange={(e) =>
                              updateLeave(index, "to", e.target.value)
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
                  <Link className="btn btn-outline-secondary" to="/nurse-schedule">
                    Cancel
                  </Link>
                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={postSubmit}
                  >
                    <i className="bi bi-check-circle" aria-hidden="true"></i>{" "}
                    Update Schedule
                  </button>
                </div>
              </div>
            </div>

            <div className="col-12 col-xl-4">
              <div className="panel h-100">
                <h2 className="h5 mb-3 section-title">
                  <i className="bi bi-list-check" aria-hidden="true"></i>
                  <span>Update Checklist</span>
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