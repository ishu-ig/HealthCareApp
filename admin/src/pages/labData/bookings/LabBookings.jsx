import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteLabtestCheckout,
  getLabtestCheckout,
  updateLabtestCheckout,
} from "../../../Redux/ActionCreators/LabtestCheckoutActionCreators";

export default function LabBookings() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const LabtestCheckoutStateData = useSelector((state) => state.LabtestCheckoutStateData);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getLabtestCheckout());
  }, [dispatch, LabtestCheckoutStateData?.length]);

  function deleteItem(_id) {
    if (window.confirm("Are you sure you want to delete this lab test booking?")) {
      dispatch(deleteLabtestCheckout({ _id }));
    }
  }

  function handleStatusChange(item, newStatus) {
    dispatch(updateLabtestCheckout({ ...item, orderStatus: newStatus }));
  }

  const filteredData = (LabtestCheckoutStateData || []).filter((item) => {
    const matchesSearch =
      item._id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.paymentMode?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || item.orderStatus?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-calendar2-check" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Diagnostic Labs</p>
              <h1 className="h3 mb-1">Lab Test Bookings</h1>
              <p className="text-muted mb-0">Manage diagnostic sample pickups, test orders, and reports.</p>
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
                  placeholder="Search booking ID, patient name, payment..."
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
                <option value="Order is Placed">Booking Placed</option>
                <option value="Sample Collected">Sample Collected</option>
                <option value="In Lab Processing">In Lab Processing</option>
                <option value="Report Ready">Report Ready</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div className="badge-count">
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2">
                Total Bookings: {filteredData.length}
              </span>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table modern-table align-middle mb-0">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Patient</th>
                  <th>Tests</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Booking Status</th>
                  <th>Date</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((item) => (
                    <tr key={item._id} className="table-row-hover">
                      <td>
                        <span className="font-monospace text-primary small fw-semibold">
                          #{item._id?.slice(-6).toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex flex-column">
                          <strong className="text-dark">{item.user?.name || "Patient"}</strong>
                          <small className="text-muted">{item.user?.phone || item.user?.email}</small>
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-secondary-subtle text-secondary border">
                          {item.labtests?.length || 0} tests
                        </span>
                      </td>
                      <td>
                        <strong className="text-success">₹{item.total}</strong>
                      </td>
                      <td>
                        <div className="d-flex flex-column">
                          <span className="small fw-semibold">{item.paymentMode || "COD"}</span>
                          <span
                            className={`badge ${
                              item.paymentStatus === "Done"
                                ? "bg-success-subtle text-success"
                                : "bg-warning-subtle text-warning"
                            } border`}
                            style={{ fontSize: "0.7rem" }}
                          >
                            {item.paymentStatus || "Pending"}
                          </span>
                        </div>
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          style={{ minWidth: 150, fontSize: "0.82rem" }}
                          value={item.orderStatus || "Order is Placed"}
                          onChange={(e) => handleStatusChange(item, e.target.value)}
                        >
                          <option value="Order is Placed">Booking Placed</option>
                          <option value="Sample Collected">Sample Collected</option>
                          <option value="In Lab Processing">In Processing</option>
                          <option value="Report Ready">Report Ready</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td>
                        <small className="text-muted">
                          {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "N/A"}
                        </small>
                      </td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <Link
                            to={`/labBookings/view/${item._id}`}
                            className="btn btn-outline-primary"
                            title="View Details"
                          >
                            <i className="bi bi-eye"></i>
                          </Link>
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            onClick={() => deleteItem(item._id)}
                            title="Delete"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center py-5 text-muted">
                      <i className="bi bi-calendar2-x fs-1 d-block mb-2 text-secondary opacity-50"></i>
                      No lab test bookings found.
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
