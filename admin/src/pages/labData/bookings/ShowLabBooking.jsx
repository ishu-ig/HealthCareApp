import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getLabtestCheckout,
  updateLabtestCheckout,
} from "../../../Redux/ActionCreators/LabtestCheckoutActionCreators";

export default function ShowLabBooking() {
  const { _id } = useParams();
  const dispatch = useDispatch();
  const LabtestCheckoutStateData = useSelector((state) => state.LabtestCheckoutStateData);
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    dispatch(getLabtestCheckout());
  }, [dispatch]);

  useEffect(() => {
    if (LabtestCheckoutStateData?.length && _id) {
      const found = LabtestCheckoutStateData.find((x) => x._id === _id);
      if (found) setBooking(found);
    }
  }, [LabtestCheckoutStateData, _id]);

  function updateStatus(newStatus) {
    if (booking) {
      const updated = { ...booking, orderStatus: newStatus };
      dispatch(updateLabtestCheckout(updated));
      setBooking(updated);
    }
  }

  function updatePaymentStatus(newStatus) {
    if (booking) {
      const updated = { ...booking, paymentStatus: newStatus };
      dispatch(updateLabtestCheckout(updated));
      setBooking(updated);
    }
  }

  if (!booking) {
    return (
      <main className="dashboard-content">
        <div className="container-fluid px-3 px-lg-4 py-5 text-center">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2 text-muted">Loading booking details...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-file-earmark-text" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Diagnostic Booking</p>
              <h1 className="h3 mb-1">Booking #{booking._id?.slice(-8).toUpperCase()}</h1>
              <p className="text-muted mb-0">
                Created on {booking.createdAt ? new Date(booking.createdAt).toLocaleString() : "N/A"}
              </p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/labBookings">
              <i className="bi bi-arrow-left me-1"></i> Back to Bookings
            </Link>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-12 col-xl-8">
            <div className="panel animate-fade-in mb-3">
              <h5 className="border-bottom pb-2 mb-3 text-primary">
                <i className="bi bi-eyedropper me-2"></i> Booked Lab Tests
              </h5>
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Test Name</th>
                      <th>Sample</th>
                      <th>Report Time</th>
                      <th className="text-end">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(booking.labtests || []).map((item, idx) => (
                      <tr key={idx}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img
                              src={item.pic || "https://placehold.co/44x44?text=Test"}
                              alt={item.name}
                              className="rounded border"
                              style={{ width: 44, height: 44, objectFit: "cover" }}
                            />
                            <div>
                              <strong className="text-dark d-block">{item.name}</strong>
                              <small className="text-muted">
                                {item.labtestCategory?.name || "Diagnostic Test"}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="badge bg-light text-dark border">
                            {item.sampleRequired || "Blood Sample"}
                          </span>
                        </td>
                        <td>
                          <small className="text-muted">{item.reportTime || "24 Hours"}</small>
                        </td>
                        <td className="text-end fw-bold text-success">
                          ₹{item.price || item.finalPrice}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-top pt-3 mt-3 d-flex justify-content-end">
                <div style={{ width: 260 }}>
                  <div className="d-flex justify-content-between mb-1 small text-muted">
                    <span>Subtotal:</span>
                    <span>₹{booking.subtotal}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-1 small text-muted">
                    <span>Sample Collection:</span>
                    <span>₹{booking.deliveryCharge || 0}</span>
                  </div>
                  <div className="d-flex justify-content-between border-top pt-2 fw-bold text-dark fs-5">
                    <span>Total:</span>
                    <span className="text-success">₹{booking.total}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-4">
            <div className="panel animate-fade-in mb-3">
              <h5 className="border-bottom pb-2 mb-3 text-primary">
                <i className="bi bi-person me-2"></i> Patient Information
              </h5>
              <p className="mb-1">
                <strong>Name:</strong> {booking.user?.name || "Patient"}
              </p>
              <p className="mb-1">
                <strong>Email:</strong> {booking.user?.email || "N/A"}
              </p>
              <p className="mb-1">
                <strong>Phone:</strong> {booking.user?.phone || "N/A"}
              </p>
              <p className="mb-0">
                <strong>Address:</strong>{" "}
                {booking.user?.address
                  ? `${booking.user.address}, ${booking.user.city || ""}`
                  : "Address on file"}
              </p>
            </div>

            <div className="panel animate-fade-in">
              <h5 className="border-bottom pb-2 mb-3 text-primary">
                <i className="bi bi-gear me-2"></i> Booking Management
              </h5>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Status</label>
                <select
                  className="form-select"
                  value={booking.orderStatus || "Order is Placed"}
                  onChange={(e) => updateStatus(e.target.value)}
                >
                  <option value="Order is Placed">Booking Placed</option>
                  <option value="Sample Collected">Sample Collected</option>
                  <option value="In Lab Processing">In Processing</option>
                  <option value="Report Ready">Report Ready</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Payment Status</label>
                <select
                  className="form-select"
                  value={booking.paymentStatus || "Pending"}
                  onChange={(e) => updatePaymentStatus(e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="Done">Done (Paid)</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>

              <div className="small text-muted border-top pt-2">
                <p className="mb-1">
                  <strong>Payment Mode:</strong> {booking.paymentMode || "COD"}
                </p>
                {booking.rppid && (
                  <p className="mb-0">
                    <strong>Transaction ID:</strong> {booking.rppid}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
