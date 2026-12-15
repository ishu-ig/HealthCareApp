import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getNurseAppointment } from "../../../Redux/ActionCreators/NurseAppointmentActionCreators";

const STATUS_BADGE = {
  Pending: "text-bg-warning",
  Accepted: "text-bg-info",
  "In Progress": "text-bg-info",
  Completed: "text-bg-success",
  Cancelled: "text-bg-danger",
};

function refDisplay(field, fallback = "N/A") {
  if (!field) return fallback;
  return typeof field === "object" ? field.name || field._id || fallback : field;
}

function refId(field) {
  if (!field) return "";
  return typeof field === "object" ? field._id ?? "" : field;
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

export default function NurseAppointment() {
  // When linked from a specific nurse's page, _id is that nurse's _id;
  // otherwise this shows every nurse appointment.
  const { _id } = useParams();
  const NurseAppointmentStateData = useSelector((state) => state.NurseAppointmentStateData);
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false); // default: today only

  useEffect(() => {
    dispatch(getNurseAppointment());
  }, [dispatch]);

  const allAppointments = NurseAppointmentStateData || [];

  const scopedAppointments = _id
    ? allAppointments.filter((item) => refId(item.nurse) === _id)
    : allAppointments;

  const dateFilteredAppointments = showAll
    ? scopedAppointments
    : scopedAppointments.filter((item) => isToday(item.date));

  const filteredData = dateFilteredAppointments.filter((item) => {
    const q = search.toLowerCase();
    if (!q) return true;
    return (
      item._id?.toLowerCase().includes(q) ||
      refDisplay(item.user, "").toLowerCase().includes(q)
    );
  });

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">

        <div className="page-heading">
          <div className="page-heading-copy">
            <div>
              <h1 className="h3 mb-1">Nurse Appointments</h1>
              <p className="text-muted mb-0">
                {showAll ? "All appointments" : "Today's appointments"} · {filteredData.length}
              </p>
            </div>
          </div>
        </div>

        <section className="panel mt-3">
          <div className="panel-header d-flex align-items-center gap-2">
            <div className="btn-group btn-group-sm" role="group">
              <button
                type="button"
                className={`btn ${!showAll ? "btn-primary" : "btn-outline-primary"}`}
                onClick={() => setShowAll(false)}
              >
                Today
              </button>
              <button
                type="button"
                className={`btn ${showAll ? "btn-primary" : "btn-outline-primary"}`}
                onClick={() => setShowAll(true)}
              >
                All
              </button>
            </div>

            <div className="ms-auto" style={{ minWidth: 240 }}>
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0"
                  placeholder="Search by patient name or ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button className="btn btn-outline-secondary" type="button" onClick={() => setSearch("")}>
                    <i className="bi bi-x"></i>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Appointment ID</th>
                  <th>Patient</th>
                  <th>Service</th>
                  <th>Date &amp; Time</th>
                  <th>Status</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((item, index) => (
                    <tr key={item._id}>
                      <td>{index + 1}</td>
                      <td>
                        <span
                          style={{ fontFamily: "monospace", fontSize: "0.78rem", color: "#6c757d" }}
                          title={item._id}
                        >
                          {item._id}
                        </span>
                      </td>
                      <td className="fw-semibold">{refDisplay(item.user)}</td>
                      <td>{item.serviceType}</td>
                      <td className="text-muted small">
                        {item.date ? new Date(item.date).toLocaleDateString() : "—"}
                        {item.appointmentTime ? ` · ${item.appointmentTime}` : ""}
                      </td>
                      <td>
                        <span className={`badge ${STATUS_BADGE[item.status] ?? "text-bg-info"}`}>
                          {item.status || "—"}
                        </span>
                      </td>
                      <td className="text-end">
                        <Link
                          to={`/${localStorage.getItem("role")}/${localStorage.getItem("userid")}/nurseAppointment/view/${item._id}`}
                        >
                          <i className="bi bi-eye"></i>
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center text-muted py-4">
                      {search
                        ? `No appointments found for "${search}"`
                        : showAll
                        ? "No appointments available."
                        : "No appointments today."}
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