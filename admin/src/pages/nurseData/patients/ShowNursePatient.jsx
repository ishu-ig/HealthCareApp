import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getUser,
  updateUser, // e.g. toggling `active` — adjust/remove if you don't have this action
} from "../../../Redux/ActionCreators/UserActionCreators";

// `prescription` / `labReport` are arrays of ObjectId refs — populated only
// if the API populates them; otherwise they're plain id strings.
function refListDisplay(list, labelKey = "name") {
  if (!Array.isArray(list) || list.length === 0) return [];
  return list.map((item) =>
    typeof item === "object" ? item[labelKey] || item._id : item
  );
}

export default function ShowNursePatient() {
  // Route param carries the patient's real Mongo _id.
  const { _PatientId } = useParams();
  const UserStateData = useSelector((s) => s.UserStateData);
  const dispatch = useDispatch();

  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    dispatch(getUser());
  }, [dispatch]);

  useEffect(() => {
    if (UserStateData?.length) {
      const item = UserStateData.find((x) => x._id === _PatientId);
      if (item) {
        setData({ ...item });
        setNotFound(false);
      } else {
        setNotFound(true);
      }
    }
  }, [UserStateData, _PatientId]);

  function toggleActive() {
    if (window.confirm(`Are you sure you want to mark this patient as ${data.active ? "Inactive" : "Active"}?`)) {
      const updated = { ...data, active: !data.active };
      dispatch(updateUser(updated));
      setData(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  }

  if (notFound) {
    return (
      <main className="dashboard-content">
        <div className="container-fluid px-3 px-lg-4 py-4">
          <div className="panel text-center py-5">
            <p className="eyebrow mb-1">Not Found</p>
            <h1 className="h3 mb-2">This patient doesn't exist.</h1>
            <p className="text-muted">The patient ID in the URL doesn't match any record.</p>
            <Link to="/nurse-patients" className="btn btn-outline-secondary btn-sm mt-2">
              <i className="bi bi-arrow-left" aria-hidden="true"></i> Back to Patients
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
            <p className="text-muted">Loading patient…</p>
          </div>
        </div>
      </main>
    );
  }

  const prescriptions = refListDisplay(data.prescription);
  const labReports = refListDisplay(data.labReport);

  return (
    <main className="dashboard-content">
      <style>{`
        .detail-row { display: flex; align-items: flex-start; gap: 10px; font-size: 0.85rem; color: #495057; }
        .summary-row { display: flex; justify-content: space-between; padding: 0.4rem 0; font-size: 0.85rem; color: #495057; }
        .summary-row.total { font-size: 1rem; font-weight: 700; color: #212529; }
        .summary-row.total span:last-child { color: #0d6efd; }
        .patient-avatar { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; background: #e9ecef; }
      `}</style>

      <div className="container-fluid px-3 px-lg-4 py-4">

        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-person-badge" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Care Operations</p>
              <h1 className="h3 mb-1">Patient Details</h1>
              <p className="text-muted mb-0">ID: {data._id}</p>
            </div>
          </div>
          <div className="heading-actions d-flex flex-wrap gap-2 align-items-center">
            <span className={`badge ${data.active ? "text-bg-success" : "text-bg-secondary"}`}>
              {data.active ? "Active" : "Inactive"}
            </span>
            <span className="badge text-bg-info">{data.role || "Buyer"}</span>
            <Link className="btn btn-outline-secondary btn-sm" to="/nurse-patients">
              <i className="bi bi-arrow-left" aria-hidden="true"></i> Back to Patients
            </Link>
          </div>
        </div>

        {saved && (
          <div className="alert alert-success" role="alert">
            <i className="bi bi-check-circle me-2"></i>Patient status updated successfully
          </div>
        )}

        <section className="row g-3">

          <div className="col-12 col-lg-6">
            <div className="panel h-100">
              <h2 className="h5 mb-3 section-title">
                <i className="bi bi-person" aria-hidden="true"></i>
                <span>Basic Information</span>
              </h2>
              <div className="d-flex align-items-center gap-3 mb-3">
                {data.pic ? (
                  <img src={data.pic} alt={data.name} className="patient-avatar" />
                ) : (
                  <div className="patient-avatar d-flex align-items-center justify-content-center">
                    <i className="bi bi-person text-muted fs-4"></i>
                  </div>
                )}
                <div>
                  <div className="fw-bold">{data.name || "—"}</div>
                  <div className="text-muted small">@{data.username || "—"}</div>
                </div>
              </div>
              <div className="d-flex flex-column gap-2">
                {[
                  { icon: "bi-envelope", val: data.email },
                  { icon: "bi-telephone", val: data.phone },
                  { icon: "bi-calendar-event", val: data.dob },
                  {
                    icon: "bi-geo-alt",
                    val: [data.address, data.city, data.state, data.pin].filter(Boolean).join(", "),
                  },
                ]
                  .filter((r) => r.val)
                  .map(({ icon, val }) => (
                    <div key={icon} className="detail-row">
                      <i className={`bi ${icon} text-primary`}></i>
                      <span>{val}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <div className="panel h-100">
              <h2 className="h5 mb-3 section-title">
                <i className="bi bi-heart-pulse" aria-hidden="true"></i>
                <span>Health Metrics</span>
              </h2>
              <div className="summary-row"><span>Age</span><span>{data.age ?? "—"}</span></div>
              <div className="summary-row"><span>Weight</span><span>{data.weight ? `${data.weight} kg` : "—"}</span></div>
              <div className="summary-row"><span>Height</span><span>{data.height ? `${data.height} cm` : "—"}</span></div>
              <hr className="my-2" />
              <div className="summary-row total"><span>BMI</span><span>{data.bmi || "—"}</span></div>
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <div className="panel h-100">
              <h2 className="h5 mb-3 section-title">
                <i className="bi bi-file-earmark-medical" aria-hidden="true"></i>
                <span>Prescriptions</span>
              </h2>
              {prescriptions.length ? (
                <ul className="list-unstyled mb-0">
                  {prescriptions.map((p, i) => (
                    <li key={i} className="detail-row">
                      <i className="bi bi-file-earmark-text text-primary"></i>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-muted small">
                  <i className="bi bi-info-circle me-1"></i>
                  No prescriptions on file.
                </div>
              )}
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <div className="panel h-100">
              <h2 className="h5 mb-3 section-title">
                <i className="bi bi-clipboard2-pulse" aria-hidden="true"></i>
                <span>Lab Reports</span>
              </h2>
              {labReports.length ? (
                <ul className="list-unstyled mb-0">
                  {labReports.map((r, i) => (
                    <li key={i} className="detail-row">
                      <i className="bi bi-file-earmark-text text-primary"></i>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-muted small">
                  <i className="bi bi-info-circle me-1"></i>
                  No lab reports on file.
                </div>
              )}
            </div>
          </div>

          <div className="col-12">
            <div className="panel">
              <div className="panel-header">
                <h2 className="h5 mb-0 section-title">
                  <i className="bi bi-toggle-on" aria-hidden="true"></i>
                  <span>Account Status</span>
                </h2>
              </div>
              <div className="summary-row">
                <span>Current Status</span>
                <span className={`badge ${data.active ? "text-bg-success" : "text-bg-secondary"}`}>
                  {data.active ? "Active" : "Inactive"}
                </span>
              </div>
              <hr className="my-3" />
              <button className="btn btn-outline-danger" onClick={toggleActive}>
                <i className={`bi ${data.active ? "bi-slash-circle" : "bi-check-circle"}`} aria-hidden="true"></i>{" "}
                {data.active ? "Deactivate Patient" : "Activate Patient"}
              </button>
            </div>
          </div>

        </section>
      </div>
    </main>
  );
}