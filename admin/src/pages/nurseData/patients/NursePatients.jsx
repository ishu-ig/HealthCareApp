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
  return typeof field === "object"
    ? field.name || field._id || fallback
    : field;
}

function refId(field) {
  if (!field) return "";
  return typeof field === "object" ? (field._id ?? "") : field;
}

export default function NursePatients() {
  // When linked from a specific nurse's page, _id is that nurse's _id;
  // otherwise this shows patients across all nurses.
  const { _id } = useParams();
  const NurseAppointmentStateData = useSelector(
    (state) => state.NurseAppointmentStateData,
  );
  console.log(_id)
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(getNurseAppointment());
  }, [dispatch]);

  const allAppointments = NurseAppointmentStateData || [];

  const scopedAppointments = _id
    ? allAppointments.filter((item) => refId(item.nurse) === _id)
    : allAppointments;

  // Dedupe to one row per distinct patient
  const uniquePatientsMap = new Map();
  scopedAppointments.forEach((item) => {
    const patientId = refId(item.user);
    if (patientId && !uniquePatientsMap.has(patientId)) {
      uniquePatientsMap.set(patientId, item);
    }
  });
  const uniquePatients = Array.from(uniquePatientsMap.values());

  const filteredData = uniquePatients.filter((item) => {
    const q = search.toLowerCase();
    return (
      refDisplay(item.user, "").toLowerCase().includes(q) ||
      item.status?.toLowerCase().includes(q)
    );
  });

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <div>
              <h1 className="h3 mb-1">Patients</h1>
              <p className="text-muted mb-0">
                {uniquePatients.length} patient
                {uniquePatients.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>

        <section className="panel mt-3">
          <div className="panel-header">
            <div className="ms-auto" style={{ minWidth: 220 }}>
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0"
                  placeholder="Search patients..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Patient</th>
                  <th>Last Service</th>
                  <th>Status</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((item, index) => (
                    <tr key={item._id}>
                      <td>{index + 1}</td>
                      <td className="fw-semibold">{refDisplay(item.user)}</td>
                      <td>{item.serviceType}</td>
                      <td>
                        <span
                          className={`badge ${STATUS_BADGE[item.status] ?? "text-bg-info"}`}
                        >
                          {item.status || "—"}
                        </span>
                      </td>
                      <td className="text-end">
                        <Link
                          to={`/${localStorage.getItem("role")}/${localStorage.getItem("userid")}/nursePatient/view/${refId(item.user)}`}
                        >
                          <i className="bi bi-eye"></i>
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-4">
                      {search
                        ? `No patients found for "${search}"`
                        : "No patients available."}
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