import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getMedicineCheckout,
  updateMedicineCheckout,
} from "../../../Redux/ActionCreators/MedicineCheckoutActionCreators";

export default function ShowMedicineOrder() {
  const { _id } = useParams();
  const dispatch = useDispatch();
  const MedicineCheckoutStateData = useSelector((state) => state.MedicineCheckoutStateData);
  const [order, setOrder] = useState(null);

  useEffect(() => {
    dispatch(getMedicineCheckout());
  }, [dispatch]);

  useEffect(() => {
    if (MedicineCheckoutStateData?.length && _id) {
      const found = MedicineCheckoutStateData.find((x) => x._id === _id);
      if (found) setOrder(found);
    }
  }, [MedicineCheckoutStateData, _id]);

  function updateStatus(newStatus) {
    if (order) {
      const updated = { ...order, orderStatus: newStatus };
      dispatch(updateMedicineCheckout(updated));
      setOrder(updated);
    }
  }

  function updatePaymentStatus(newStatus) {
    if (order) {
      const updated = { ...order, paymentStatus: newStatus };
      dispatch(updateMedicineCheckout(updated));
      setOrder(updated);
    }
  }

  if (!order) {
    return (
      <main className="dashboard-content">
        <div className="container-fluid px-3 px-lg-4 py-5 text-center">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2 text-muted">Loading order details...</p>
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
              <i className="bi bi-receipt" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Order Details</p>
              <h1 className="h3 mb-1">Invoice #{order._id?.slice(-8).toUpperCase()}</h1>
              <p className="text-muted mb-0">
                Placed on {order.createdAt ? new Date(order.createdAt).toLocaleString() : "N/A"}
              </p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/medicineOrders">
              <i className="bi bi-arrow-left me-1"></i> Back to Orders
            </Link>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-12 col-xl-8">
            <div className="panel animate-fade-in mb-3">
              <h5 className="border-bottom pb-2 mb-3 text-primary">
                <i className="bi bi-bag-check me-2"></i> Ordered Items
              </h5>
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Quantity</th>
                      <th>Unit Price</th>
                      <th className="text-end">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(order.medicines || []).map((item, idx) => (
                      <tr key={idx}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img
                              src={
                                item.pic && item.pic.length > 0
                                  ? item.pic[0]
                                  : "https://placehold.co/48x48?text=Med"
                              }
                              alt={item.name}
                              className="rounded border"
                              style={{ width: 44, height: 44, objectFit: "cover" }}
                            />
                            <div>
                              <strong className="text-dark d-block">{item.name}</strong>
                              <small className="text-muted">
                                {item.medicineCategory?.name || "Medicine"}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>{item.qty || 1}</td>
                        <td>₹{item.price || item.finalPrice}</td>
                        <td className="text-end fw-bold">
                          ₹{(item.qty || 1) * (item.price || item.finalPrice)}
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
                    <span>₹{order.subtotal}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-1 small text-muted">
                    <span>Shipping:</span>
                    <span>₹{order.shipping}</span>
                  </div>
                  <div className="d-flex justify-content-between border-top pt-2 fw-bold text-dark fs-5">
                    <span>Total:</span>
                    <span className="text-success">₹{order.total}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-4">
            <div className="panel animate-fade-in mb-3">
              <h5 className="border-bottom pb-2 mb-3 text-primary">
                <i className="bi bi-person me-2"></i> Customer Info
              </h5>
              <p className="mb-1">
                <strong>Name:</strong> {order.user?.name || "Patient"}
              </p>
              <p className="mb-1">
                <strong>Email:</strong> {order.user?.email || "N/A"}
              </p>
              <p className="mb-1">
                <strong>Phone:</strong> {order.user?.phone || "N/A"}
              </p>
              <p className="mb-0">
                <strong>Address:</strong>{" "}
                {order.user?.address
                  ? `${order.user.address}, ${order.user.city || ""}, ${order.user.state || ""}`
                  : "Address on file"}
              </p>
            </div>

            <div className="panel animate-fade-in">
              <h5 className="border-bottom pb-2 mb-3 text-primary">
                <i className="bi bi-gear me-2"></i> Order Management
              </h5>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Order Status</label>
                <select
                  className="form-select"
                  value={order.orderStatus || "Order is Placed"}
                  onChange={(e) => updateStatus(e.target.value)}
                >
                  <option value="Order is Placed">Order Placed</option>
                  <option value="Packed">Packed</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Payment Status</label>
                <select
                  className="form-select"
                  value={order.paymentStatus || "Pending"}
                  onChange={(e) => updatePaymentStatus(e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="Done">Done (Paid)</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>

              <div className="small text-muted border-top pt-2">
                <p className="mb-1">
                  <strong>Payment Mode:</strong> {order.paymentMode || "COD"}
                </p>
                {order.rppid && (
                  <p className="mb-0">
                    <strong>Transaction ID:</strong> {order.rppid}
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
