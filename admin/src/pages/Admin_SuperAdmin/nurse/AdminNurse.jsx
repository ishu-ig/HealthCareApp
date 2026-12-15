import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getNurse, deleteNurse, updateNurse } from "../../../Redux/ActionCreators/NurseActionCreators";

export default function AdminNurse() {
  const NurseStateData = useSelector((state) => state.NurseStateData);
  const dispatch = useDispatch();
  const [flag, setFlag] = useState(false);
  const [search, setSearch] = useState("");

  const totalCount    = NurseStateData?.length ?? 0;
  const activeCount   = NurseStateData?.filter((i) => i.active).length ?? 0;
  const inactiveCount = totalCount - activeCount;
  const avgExperience = totalCount
    ? (NurseStateData.reduce((sum, i) => sum + (i.experience ?? 0), 0) / totalCount).toFixed(1)
    : 0;

  function deleteRecord(_id) {
    if (window.confirm("Are you sure you want to delete this nurse?")) {
      dispatch(deleteNurse({ _id }));
      setFlag((f) => !f);
    }
  }

  function toggleActive(_id) {
    const item = NurseStateData.find((n) => n._id === _id);
    if (!item) return;
    const formData = new FormData();
    formData.append("_id", item._id);
    formData.append("name", item.name);
    formData.append("active", !item.active);
    dispatch(updateNurse(formData));
    setFlag((f) => !f);
  }

  useEffect(() => { dispatch(getNurse()); }, [flag]);

  const filteredData = NurseStateData?.filter((item) =>
    item.name?.toLowerCase().includes(search.toLowerCase()) ||
    item.email?.toLowerCase().includes(search.toLowerCase()) ||
    item.phone?.toLowerCase().includes(search.toLowerCase()) ||
    item.hospital?.name?.toLowerCase().includes(search.toLowerCase()) ||
    item.city?.toLowerCase().includes(search.toLowerCase())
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
        .nurse-avatar {
          width: 42px; height: 42px; border-radius: 50%;
          object-fit: cover; border: 1px solid var(--bs-border-color, #dee2e6);
        }
        .dept-badge { font-size: 0.68rem; }
      `}</style>

      <main className="dashboard-content">
        <div className="container-fluid px-3 px-lg-4 py-4">

          <div className="page-heading">
            <div className="page-heading-copy">
              <span className="page-icon">
                <i className="bi bi-person-heart" aria-hidden="true"></i>
              </span>
              <div>
                <p className="eyebrow mb-1">Management</p>
                <h1 className="h3 mb-1">Nurses</h1>
                <p className="text-muted mb-0">Review and manage nurse profiles.</p>
              </div>
            </div>
            <div className="heading-actions">
              <Link className="btn btn-primary btn-sm" to="/nurse/create">
                <i className="bi bi-plus-circle" aria-hidden="true"></i> Add Nurse
              </Link>
            </div>
          </div>

          {/* Summary Cards */}
          <section className="row g-3 mt-2 mb-1" aria-label="Nurse summary">
            <div className="col-12 col-sm-6 col-xl-3">
              <article className="metric-card text-white">
                <div className="metric-top">
                  <span className="metric-label">Total</span>
                  <span className="metric-icon"><i className="bi bi-people-fill"></i></span>
                </div>
                <div className="metric-value">{totalCount}</div>
                <div className="metric-meta"><span>all</span><span>nurses</span></div>
              </article>
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <article className="metric-card text-white">
                <div className="metric-top">
                  <span className="metric-label">Active</span>
                  <span className="metric-icon"><i className="bi bi-check-circle-fill"></i></span>
                </div>
                <div className="metric-value">{activeCount}</div>
                <div className="metric-meta"><span>currently</span><span>on duty</span></div>
              </article>
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <article className="metric-card">
                <div className="metric-top">
                  <span className="metric-label">Inactive</span>
                  <span className="metric-icon"><i className="bi bi-eye-slash-fill"></i></span>
                </div>
                <div className="metric-value">{inactiveCount}</div>
                <div className="metric-meta"><span>hidden</span><span>from listings</span></div>
              </article>
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <article className="metric-card text-white">
                <div className="metric-top">
                  <span className="metric-label">Avg. Experience</span>
                  <span className="metric-icon"><i className="bi bi-mortarboard-fill"></i></span>
                </div>
                <div className="metric-value">{avgExperience}</div>
                <div className="metric-meta"><span>years</span><span>on average</span></div>
              </article>
            </div>
          </section>

          {/* Table */}
          <section className="panel mt-3">
            <div className="panel-header">
              <div>
                <h2 className="h5 mb-1 section-title">
                  <i className="bi bi-table" aria-hidden="true"></i>
                  <span>Nurse List</span>
                </h2>
                <p className="text-muted mb-0">Search, review, and manage nurses.</p>
              </div>
              <div className="ms-auto" style={{ minWidth: 220 }}>
                <div className="input-group input-group-sm">
                  <span className="input-group-text bg-white">
                    <i className="bi bi-search text-muted"></i>
                  </span>
                  <input
                    type="text" className="form-control border-start-0"
                    placeholder="Search nurses..." value={search}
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
                    <th>Name</th>
                    <th>Contact</th>
                    <th>Hospital</th>
                    <th>Departments</th>
                    <th>Experience</th>
                    <th>Fees</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item, index) => (
                      <tr key={item._id}>
                        <td>{index + 1}</td>

                        {/* Name */}
                        <td>
                          <div className="fw-semibold">{item.name}</div>
                          <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                            {item.qualification || "—"}
                          </div>
                        </td>

                        {/* Contact */}
                        <td>
                          <div className="small">{item.email}</div>
                          <div className="text-muted" style={{ fontSize: "0.75rem" }}>{item.phone}</div>
                        </td>

                        {/* Hospital */}
                        <td>{item.hospital?.name ?? "—"}</td>

                        {/* Departments */}
                        <td>
                          {item.departments?.length ? (
                            item.departments.map((d) => (
                              <span key={d._id ?? d} className="badge text-bg-light dept-badge me-1 mb-1">
                                {d.name ?? d}
                              </span>
                            ))
                          ) : (
                            <span className="text-muted small">—</span>
                          )}
                        </td>

                        {/* Experience */}
                        <td>{item.experience ? `${item.experience} yrs` : "—"}</td>

                        {/* Fees */}
                        <td>{item.fees ? `₹${item.fees}` : "—"}</td>

                        {/* Location */}
                        <td>
                          <div className="small">{item.city || "—"}</div>
                          <div className="text-muted" style={{ fontSize: "0.75rem" }}>{item.state}</div>
                        </td>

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
                              to={`/nurse/update/${item._id}`}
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
                      <td colSpan="10" className="text-center text-muted py-4">
                        {search ? `No nurses found for "${search}"` : "No nurses available."}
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