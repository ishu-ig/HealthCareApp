import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getHospital, deleteHospital, updateHospital } from "../../../Redux/ActionCreators/HospitalActionCreators";

export default function AdminHospital() {
  const HospitalStateData = useSelector((state) => state.HospitalStateData);
  const dispatch = useDispatch();
  const [flag, setFlag] = useState(false);
  const [search, setSearch] = useState("");

  const totalCount      = HospitalStateData?.length ?? 0;
  const activeCount     = HospitalStateData?.filter((i) => i.active).length ?? 0;
  const inactiveCount   = totalCount - activeCount;
  const accreditedCount = HospitalStateData?.filter((i) => i.accreditation).length ?? 0;

  function deleteRecord(_id) {
    if (window.confirm("Are you sure you want to delete this hospital?")) {
      dispatch(deleteHospital({ _id }));
      setFlag((f) => !f);
    }
  }

  function toggleActive(_id) {
    const item = HospitalStateData.find((h) => h._id === _id);
    if (!item) return;
    const formData = new FormData();
    formData.append("_id", item._id);
    formData.append("name", item.name);
    formData.append("active", !item.active);
    dispatch(updateHospital(formData));
    setFlag((f) => !f);
  }

  useEffect(() => { dispatch(getHospital()); }, [flag]);

  const filteredData = HospitalStateData?.filter((item) =>
    item.name?.toLowerCase().includes(search.toLowerCase()) ||
    item.email?.toLowerCase().includes(search.toLowerCase()) ||
    item.city?.toLowerCase().includes(search.toLowerCase()) ||
    item.state?.toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  return (
    <>
      <style>{`
        .act-strip {
          display: inline-flex; align-items: center; gap: 2px;
          background: var(--bs-tertiary-bg, #f8f9fa);
          border: 1px solid var(--bs-border-color, #dee2e6);
          border-radius: 8px; padding: 3px;
        }
        .act-btn {
          display: inline-flex; align-items: center; justify-content: center;
          width: 30px; height: 30px; border-radius: 6px;
          border: none; background: transparent; cursor: pointer;
          font-size: 0.88rem; color: #6c757d;
          transition: background .13s, color .13s, transform .1s;
          text-decoration: none; position: relative;
        }
        .act-btn:hover { transform: scale(1.1); }
        .act-btn-edit:hover  { background: #cfe2ff; color: #0d6efd; }
        .act-btn-on:hover    { background: #d1e7dd; color: #198754; }
        .act-btn-off:hover   { background: #fff3cd; color: #856404; }
        .act-btn-del:hover   { background: #f8d7da; color: #dc3545; }
        .act-sep { width: 1px; height: 16px; background: var(--bs-border-color, #dee2e6); flex-shrink: 0; }
        .act-btn::after {
          content: attr(data-tip);
          position: absolute; bottom: calc(100% + 6px); left: 50%;
          transform: translateX(-50%);
          background: #212529; color: #fff;
          font-size: 0.67rem; font-weight: 600;
          padding: 3px 7px; border-radius: 4px; white-space: nowrap;
          pointer-events: none; z-index: 20;
          opacity: 0; transition: opacity .12s;
        }
        .act-btn:hover::after { opacity: 1; }
        .hospital-thumb {
          width: 64px; height: 48px; object-fit: cover;
          border-radius: 6px; border: 1px solid var(--bs-border-color, #dee2e6);
        }
        .dept-badge { font-size: 0.7rem; }
      `}</style>

      <main className="dashboard-content">
        <div className="container-fluid px-3 px-lg-4 py-4">

          <div className="page-heading">
            <div className="page-heading-copy">
              <span className="page-icon">
                <i className="bi bi-hospital" aria-hidden="true"></i>
              </span>
              <div>
                <p className="eyebrow mb-1">Management</p>
                <h1 className="h3 mb-1">Hospitals</h1>
                <p className="text-muted mb-0">Review and manage registered hospitals.</p>
              </div>
            </div>
            <div className="heading-actions">
              <Link className="btn btn-primary btn-sm" to="/hospital/create">
                <i className="bi bi-plus-circle" aria-hidden="true"></i> Add Hospital
              </Link>
            </div>
          </div>

          {/* Summary Cards */}
          <section className="row g-3 mt-2 mb-1" aria-label="Hospital summary">
            <div className="col-12 col-sm-6 col-xl-3">
              <article className="metric-card text-white">
                <div className="metric-top">
                  <span className="metric-label">Total</span>
                  <span className="metric-icon"><i className="bi bi-hospital"></i></span>
                </div>
                <div className="metric-value">{totalCount}</div>
                <div className="metric-meta"><span>all</span><span>hospitals</span></div>
              </article>
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <article className="metric-card text-white">
                <div className="metric-top">
                  <span className="metric-label">Active</span>
                  <span className="metric-icon"><i className="bi bi-check-circle-fill"></i></span>
                </div>
                <div className="metric-value">{activeCount}</div>
                <div className="metric-meta"><span>currently</span><span>listed</span></div>
              </article>
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <article className="metric-card">
                <div className="metric-top">
                  <span className="metric-label">Inactive</span>
                  <span className="metric-icon"><i className="bi bi-eye-slash-fill"></i></span>
                </div>
                <div className="metric-value">{inactiveCount}</div>
                <div className="metric-meta"><span>hidden</span><span>from listing</span></div>
              </article>
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <article className="metric-card text-white">
                <div className="metric-top">
                  <span className="metric-label">Accredited</span>
                  <span className="metric-icon"><i className="bi bi-award-fill"></i></span>
                </div>
                <div className="metric-value">{accreditedCount}</div>
                <div className="metric-meta"><span>with</span><span>accreditation</span></div>
              </article>
            </div>
          </section>

          {/* Table */}
          <section className="panel mt-3">
            <div className="panel-header">
              <div>
                <h2 className="h5 mb-1 section-title">
                  <i className="bi bi-table" aria-hidden="true"></i>
                  <span>Hospital List</span>
                </h2>
                <p className="text-muted mb-0">Search, review, and manage hospitals.</p>
              </div>
              <div className="ms-auto" style={{ minWidth: 220 }}>
                <div className="input-group input-group-sm">
                  <span className="input-group-text bg-white">
                    <i className="bi bi-search text-muted"></i>
                  </span>
                  <input
                    type="text" className="form-control border-start-0"
                    placeholder="Search hospitals..." value={search}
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
                    <th>Image</th>
                    <th>Name</th>
                    <th>Contact</th>
                    <th>Location</th>
                    <th>Departments</th>
                    <th>Established</th>
                    <th>Status</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item, index) => (
                      <tr key={item._id}>
                        <td>{index + 1}</td>

                        {/* Image */}
                        <td>
                          {item.pic?.[0] ? (
                            <a href={item.pic[0]} target="_blank" rel="noreferrer">
                              <img src={item.pic[0]} className="hospital-thumb" alt={item.name} />
                            </a>
                          ) : (
                            <div className="hospital-thumb d-flex align-items-center justify-content-center bg-light">
                              <i className="bi bi-image text-muted"></i>
                            </div>
                          )}
                        </td>

                        {/* Name */}
                        <td>
                          <div className="fw-semibold">{item.name}</div>
                          {item.accreditation && (
                            <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                              <i className="bi bi-award"></i> {item.accreditation}
                            </div>
                          )}
                        </td>

                        {/* Contact */}
                        <td>
                          <div className="small">{item.email}</div>
                          <div className="text-muted" style={{ fontSize: "0.75rem" }}>{item.phone}</div>
                        </td>

                        {/* Location */}
                        <td>
                          <div className="small">{item.city || "—"}{item.city && item.state ? ", " : ""}{item.state}</div>
                          <div className="text-muted" style={{ fontSize: "0.75rem" }}>{item.pincode}</div>
                        </td>

                        {/* Departments */}
                        <td>
                          {item.departments?.length ? (
                            <div className="d-flex flex-wrap gap-1" style={{ maxWidth: 180 }}>
                              {item.departments.slice(0, 3).map((d) => (
                                <span key={d._id ?? d} className="badge text-bg-light border dept-badge">
                                  {d.name ?? d}
                                </span>
                              ))}
                              {item.departments.length > 3 && (
                                <span className="badge text-bg-light border dept-badge">
                                  +{item.departments.length - 3}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted small">—</span>
                          )}
                        </td>

                        {/* Established */}
                        <td>{item.establishYear || "—"}</td>

                        {/* Status */}
                        <td>
                          <span className={`badge ${item.active ? "text-bg-success" : "text-bg-secondary"}`}>
                            {item.active ? "Active" : "Inactive"}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="text-end">
                          <div className="act-strip">
                            <Link
                              className="act-btn act-btn-edit"
                              to={`/hospital/update/${item._id}`}
                              data-tip="Edit"
                            >
                              <i className="bi bi-pencil-square"></i>
                            </Link>
                            <span className="act-sep"></span>
                            <button
                              className={`act-btn ${item.active ? "act-btn-off" : "act-btn-on"}`}
                              onClick={() => toggleActive(item._id)}
                              data-tip={item.active ? "Deactivate" : "Activate"}
                            >
                              <i className={`bi ${item.active ? "bi-pause-fill" : "bi-play-fill"}`}></i>
                            </button>
                            {localStorage.getItem("role") === "Admin" && (
                              <>
                                <span className="act-sep"></span>
                                <button
                                  className="act-btn act-btn-del"
                                  onClick={() => deleteRecord(item._id)}
                                  data-tip="Delete"
                                >
                                  <i className="bi bi-trash3-fill"></i>
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="9" className="text-center text-muted py-4">
                        {search ? `No hospitals found for "${search}"` : "No hospitals available."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

        </div>
      </main>
    </>
  );
}