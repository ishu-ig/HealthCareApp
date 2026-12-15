import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getNurseAppointment,
  updateNurseAppointment,
} from "../../../Redux/ActionCreators/NurseAppointmentActionCreators";

// `nurse` / `hospital` come back as populated objects ({ _id, name, ... })
// only if the API populates them; otherwise they're plain id strings.
// Fall back to showing the raw id rather than a blank value.
function refDisplay(field) {
  if (!field) return "—";
  return typeof field === "object" ? field.name || field._id || "—" : field;
}

const STATUS_BADGE = {
  Pending: "text-bg-warning",
  Accepted: "text-bg-info",
  "In Progress": "text-bg-info",
  Completed: "text-bg-success",
  Cancelled: "text-bg-danger",
};

export default function ShowNurseAppointment() {
  // The route param name is "_AppointmentId" (however the <Route path> was
  // declared), but the value it carries is the appointment's real Mongo _id —
  // there is no separate "_AppointmentId" field on the document itself.
  const { _AppointmentId } = useParams();
  const NurseAppointmentStateData = useSelector((s) => s.NurseAppointmentStateData);
  const dispatch = useDispatch();

  const [data, setData] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState("");
  const [saved, setSaved] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    dispatch(getNurseAppointment());
  }, [dispatch]);

  useEffect(() => {
    if (NurseAppointmentStateData?.length) {
      // Match against the document's real _id, not a nonexistent "_AppointmentId" field.
      const item = NurseAppointmentStateData.find((x) => x._id === _AppointmentId);
      if (item) {
        setData({ ...item });
        setPaymentStatus(item.paymentStatus || "Pending");
        setNotFound(false);
      } else {
        setNotFound(true);
      }
    }
  }, [NurseAppointmentStateData, _AppointmentId]);

  function updateRecord() {
    if (window.confirm("Are you sure you want to update the payment status?")) {
      const updated = { ...data, paymentStatus };
      dispatch(updateNurseAppointment(updated));
      setData(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  }

  // "appointmentStatus" is a boolean flag on the document — the actual
  // human-readable state (Pending/Accepted/In Progress/Completed/Cancelled)
  // lives in "status". Payment can be updated as long as the appointment
  // isn't cancelled and payment isn't already marked Done.
  const isCancelled = data?.status === "Cancelled";
  const isCompleted = data?.status === "Completed" && data?.paymentStatus === "Done";
  const canUpdate = data && data.status !== "Cancelled" && data.paymentStatus !== "Done";

  if (notFound) {
    return (
      <main className="dashboard-content">
        <div className="container-fluid px-3 px-lg-4 py-4">
          <div className="panel text-center py-5">
            <p className="eyebrow mb-1">Not Found</p>
            <h1 className="h3 mb-2">This appointment doesn't exist.</h1>
            <p className="text-muted">The appointment ID in the URL doesn't match any record.</p>
            <Link to="/nurseAppointment" className="btn btn-outline-secondary btn-sm mt-2">
              <i className="bi bi-arrow-left" aria-hidden="true"></i> Back to Appointments
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="dashboard-content">
        <div className="container-fluid px-3 px-lg-4 py-4 d-flex align-items-center justify-content-center" style={{ minHeight: "60vh" }}>
          <div className="text-center">
            <div className="spinner-border text-primary mb-3"></div>
            <p className="text-muted">Loading appointment…</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="dashboard-content">
      <style>{`
        .detail-row { display: flex; align-items: flex-start; gap: 10px; font-size: 0.85rem; color: #495057; }
        .summary-row { display: flex; justify-content: space-between; padding: 0.4rem 0; font-size: 0.85rem; color: #495057; }
        .summary-row.total { font-size: 1rem; font-weight: 700; color: #212529; }
        .summary-row.total span:last-child { color: #0d6efd; }
      `}</style>

      <div className="container-fluid px-3 px-lg-4 py-4">

        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-calendar2-heart" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Care Operations</p>
              <h1 className="h3 mb-1">Appointment Details</h1>
              <p className="text-muted mb-0">ID: {data._id}</p>
            </div>
          </div>
          <div className="heading-actions d-flex flex-wrap gap-2 align-items-center">
            <span className={`badge ${STATUS_BADGE[data.status] ?? "text-bg-info"}`}>{data.status || "—"}</span>
            <span className={`badge ${data.paymentStatus === "Done" ? "text-bg-success" : "text-bg-warning"}`}>
              {data.paymentStatus || "—"}
            </span>
            <Link className="btn btn-outline-secondary btn-sm" to="/nurseAppointment">
              <i className="bi bi-arrow-left" aria-hidden="true"></i> Back to Appointments
            </Link>
          </div>
        </div>

        {saved && (
          <div className="alert alert-success" role="alert">
            <i className="bi bi-check-circle me-2"></i>Payment status updated successfully
          </div>
        )}

        <section className="row g-3">

          {isCancelled && (
            <div className="col-12">
              <div className="alert alert-danger d-flex align-items-center gap-3 mb-0" role="alert">
                <i className="bi bi-x-circle fs-3"></i>
                <div>
                  <div className="fw-bold">Appointment Cancelled</div>
                  <div className="small">This appointment has been cancelled and cannot be updated.</div>
                </div>
              </div>
            </div>
          )}

          <div className="col-12 col-lg-6">
            <div className="panel h-100">
              <h2 className="h5 mb-3 section-title">
                <i className="bi bi-person" aria-hidden="true"></i>
                <span>Patient</span>
              </h2>
              <div className="d-flex flex-column gap-2">
                {[
                  { icon: "bi-person", val: data.user?.name },
                  { icon: "bi-telephone", val: data.user?.phone },
                  {
                    icon: "bi-geo-alt",
                    val: [data.user?.city, data.user?.state, data.user?.pin].filter(Boolean).join(", "),
                  },
                ]
                  .filter((r) => r.val)
                  .map(({ icon, val }) => (
                    <div key={icon} className="detail-row">
                      <i className={`bi ${icon} text-primary`}></i>
                      <span>{val}</span>
                    </div>
                  ))}
                {!data.user?.name && (
                  <div className="text-muted small">
                    <i className="bi bi-info-circle me-1"></i>
                    Patient details aren't loaded yet.
                  </div>
                )}
                {data.address && (
                  <div className="detail-row">
                    <i className="bi bi-house-door text-primary"></i>
                    <span>{data.address}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <div className="panel h-100">
              <h2 className="h5 mb-3 section-title">
                <i className="bi bi-file-earmark-text" aria-hidden="true"></i>
                <span>Appointment Info</span>
              </h2>
              <div className="summary-row"><span>Nurse</span><span>{refDisplay(data.nurse)}</span></div>
              <div className="summary-row"><span>Hospital</span><span>{refDisplay(data.hospital)}</span></div>
              <div className="summary-row"><span>Service Type</span><span>{data.serviceType || "Other"}</span></div>
              <div className="summary-row">
                <span>Date</span>
                <span>
                  {data.date
                    ? new Date(data.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                    : "—"}
                </span>
              </div>
              <div className="summary-row"><span>Appointment Time</span><span>{data.appointmentTime || "—"}</span></div>
              <div className="summary-row"><span>Reporting Time</span><span>{data.reportingTime || "—"}</span></div>
              <div className="summary-row">
                <span>Duration</span>
                <span>{data.duration ? `${data.duration} hr${data.duration > 1 ? "s" : ""}` : "—"}</span>
              </div>
              <hr className="my-2" />
              <div className="summary-row total"><span>Fees</span><span>₹{data.fees ?? "—"}</span></div>
            </div>
          </div>

          <div className="col-12">
            <div className="panel">
              <div className="panel-header">
                <h2 className="h5 mb-0 section-title">
                  <i className="bi bi-credit-card" aria-hidden="true"></i>
                  <span>Payment</span>
                </h2>
              </div>
              <div className="summary-row"><span>Payment Mode</span><span>{data.paymentMode || "—"}</span></div>
              <div className="summary-row">
                <span>Payment Status</span>
                <span className={`badge ${data.paymentStatus === "Done" ? "text-bg-success" : "text-bg-warning"}`}>
                  {data.paymentStatus || "—"}
                </span>
              </div>
              {data.rppid && (
                <div className="summary-row">
                  <span>Razorpay ID</span>
                  <span className="small" style={{ wordBreak: "break-all" }}>{data.rppid}</span>
                </div>
              )}

              {canUpdate && (
                <>
                  <hr className="my-3" />
                  <div className="row g-3 align-items-end">
                    <div className="col-md-4">
                      <label className="form-label">Update Payment Status</label>
                      <select className="form-select" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
                        <option value="Pending">Pending</option>
                        <option value="Done">Done</option>
                        <option value="Failed">Failed</option>
                      </select>
                    </div>
                    <div className="col-md-4">
                      <button className="btn btn-primary" onClick={updateRecord}>
                        <i className="bi bi-check-circle" aria-hidden="true"></i> Save Changes
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {isCompleted && (
            <div className="col-12">
              <div className="alert alert-success d-flex align-items-center gap-3 mb-0" role="alert">
                <i className="bi bi-check-circle fs-3"></i>
                <div>
                  <div className="fw-bold">Appointment Completed</div>
                  <div className="small">This appointment has been completed and payment received.</div>
                </div>
              </div>
            </div>
          )}

        </section>
      </div>
    </main>
  );
}