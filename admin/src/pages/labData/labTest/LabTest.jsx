import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { deleteLabtest, getLabtest } from "../../../Redux/ActionCreators/LabtestActionCreators";

export default function LabTest() {
  const [searchTerm, setSearchTerm] = useState("");
  const LabtestStateData = useSelector((state) => state.LabtestStateData);
  const dispatch = useDispatch();

  function deleteItem(_id) {
    if (window.confirm("Are you sure you want to delete this lab test?")) {
      dispatch(deleteLabtest({ _id }));
    }
  }

  useEffect(() => {
    dispatch(getLabtest());
  }, [dispatch, LabtestStateData?.length]);

  const filteredData = (LabtestStateData || []).filter((item) =>
    item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.labtestCategory?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.lab?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sampleRequired?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-file-earmark-medical" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Diagnostic Labs</p>
              <h1 className="h3 mb-1">Diagnostic Lab Tests</h1>
              <p className="text-muted mb-0">Manage pathology tests, pricing, samples, and report timings.</p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-primary btn-sm" to="/labTest/create">
              <i className="bi bi-plus-lg me-1" aria-hidden="true"></i> Add Lab Test
            </Link>
          </div>
        </div>

        <div className="panel animate-fade-in">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
            <div className="search-box">
              <i className="bi bi-search search-icon" aria-hidden="true"></i>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Search test name, category, lab center..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="badge-count">
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2">
                Total Tests: {filteredData.length}
              </span>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table modern-table align-middle mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Image</th>
                  <th>Test Name</th>
                  <th>Category</th>
                  <th>Lab Center</th>
                  <th>Sample & Report</th>
                  <th>Price</th>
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
                        <img
                          src={item.pic || "https://placehold.co/48x48?text=Test"}
                          alt={item.name}
                          className="rounded border"
                          style={{ width: 44, height: 44, objectFit: "cover" }}
                        />
                      </td>
                      <td>
                        <strong className="text-dark d-block">{item.name}</strong>
                        {item.preperation && (
                          <small className="text-muted text-truncate d-inline-block" style={{ maxWidth: 180 }}>
                            Prep: {item.preperation}
                          </small>
                        )}
                      </td>
                      <td>
                        <span className="badge bg-light text-dark border">
                          {item.labtestCategory?.name || "General"}
                        </span>
                      </td>
                      <td>
                        <span className="small text-muted">{item.lab?.name || "All Labs"}</span>
                      </td>
                      <td>
                        <div className="d-flex flex-column">
                          <span className="small">
                            <i className="bi bi-droplet-half me-1 text-danger"></i>
                            {item.sampleRequired || "Blood"}
                          </span>
                          <small className="text-muted">
                            <i className="bi bi-clock me-1"></i>
                            {item.reportTime || "24 hours"}
                          </small>
                        </div>
                      </td>
                      <td>
                        <div className="d-flex flex-column">
                          <span className="fw-bold text-success">₹{item.finalPrice}</span>
                          {item.discount > 0 && (
                            <small className="text-muted text-decoration-line-through">
                              ₹{item.basePrice} ({item.discount}% off)
                            </small>
                          )}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            item.active ? "badge-status-active" : "badge-status-inactive"
                          }`}
                        >
                          <span className="status-dot-sm me-1"></span>
                          {item.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <Link
                            to={`/labTest/update/${item._id}`}
                            className="btn btn-outline-primary"
                            title="Edit"
                          >
                            <i className="bi bi-pencil"></i>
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
                    <td colSpan="9" className="text-center py-5 text-muted">
                      <i className="bi bi-file-earmark-medical fs-1 d-block mb-2 text-secondary opacity-50"></i>
                      No lab tests found.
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
