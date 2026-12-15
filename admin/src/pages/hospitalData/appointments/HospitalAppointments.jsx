import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getDoctorAppointment,
  updateDoctorAppointment,
} from "../../../Redux/ActionCreators/DoctorAppointmentActionCreators";

export default function HospitalAppointments() {
  const { role, _id } = useParams();
  const hospitalId = _id || localStorage.getItem("userid");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const dispatch = useDispatch();
  const DoctorAppointmentStateData = useSelector((state) => state.DoctorAppointmentStateData);

  useEffect(() => {
    dispatch(getDoctorAppointment());
  }, [dispatch, DoctorAppointmentStateData?.length]);

  function handleStatusChange(item, newStatus) {
    dispatch(updateDoctorAppointment({ ...item, appointmentStatus: newStatus }));
  }

  const filteredData = (DoctorAppointmentStateData || []).filter((item) => {
    const matchesSearch =
      item.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.doctor?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.appointmentType?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      item.appointmentStatus?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-calendar2-heart" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Hospital Operations</p>
              <h1 className="h3 mb-1">Hospital Appointments</h1>
              <p className="text-muted mb-0">Overview of all outpatient and clinical consultations.</p>
            </div>
          </div>
        </div>

        <div className="panel animate-fade-in">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
            <div className="d-flex flex-wrap gap-2 flex-grow-1">
              <div className="search-box" style={{ maxWidth: 360 }}>
                <i className="bi bi-search search-icon" aria-hidden="true"></i>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Search patient, doctor, appointment type..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className="form-select form-select-sm"
                style={{ width: 180 }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div className="badge-count">
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2">
                Total Appointments: {filteredData.length}
              </span>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table modern-table align-middle mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date & Time</th>
                  <th>Type</th>
                  <th>Fee</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((item, index) => (
                    <tr key={item._id || index} className="table-row-hover">
                      <td>
                        <span className="text-muted fw-semibold">{index + 1}</span>
                      </td>
                      <td>
                        <div className="d-flex flex-column">
                          <strong className="text-dark">{item.user?.name || "Patient"}</strong>
                          <small className="text-muted">{item.user?.phone || item.user?.email}</small>
                        </div>
                      </td>
                      <td>
                        <div className="d-flex flex-column">
                          <strong className="text-dark">Dr. {item.doctor?.name || "Doctor"}</strong>
                          <small className="text-muted">{item.doctor?.specialization?.name || "Specialist"}</small>
                        </div>
                      </td>
                      <td>
                        <div className="d-flex flex-column">
                          <span className="small fw-semibold">{item.date || "N/A"}</span>
                          <small className="text-muted">{item.time || ""}</small>
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-light text-dark border">
                          {item.appointmentType || "General"}
                        </span>
                      </td>
                      <td>
                        <strong className="text-success">₹{item.fee || item.total || 500}</strong>
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          style={{ minWidth: 130, fontSize: "0.82rem" }}
                          value={item.appointmentStatus || "Confirmed"}
                          onChange={(e) => handleStatusChange(item, e.target.value)}
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Pending">Pending</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="text-end">
                        <Link
                          to={`/${role || "hospital"}/${hospitalId}/docAppointment/view/${item._id}`}
                          className="btn btn-sm btn-outline-primary"
                          title="View Details"
                        >
                          <i className="bi bi-eye"></i>
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center py-5 text-muted">
                      <i className="bi bi-calendar2-x fs-1 d-block mb-2 text-secondary opacity-50"></i>
                      No hospital appointments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
