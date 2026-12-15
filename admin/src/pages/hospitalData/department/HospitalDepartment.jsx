import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

export default function HospitalDepartment() {
  const { role, _id } = useParams();
  const hospitalId = _id || localStorage.getItem("userid");
  const [departments, setDepartments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  async function fetchDepartments() {
    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.REACT_APP_BACKEND_SERVER}/api/hospitalDepartment/hospital/${hospitalId}`,
        {
          headers: { Authorization: localStorage.getItem("token") || "" },
        }
      );
      const data = await res.json();
      if (data.data) {
        setDepartments(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDepartments();
  }, [hospitalId]);

  async function deleteItem(id) {
    if (window.confirm("Are you sure you want to remove this department?")) {
      try {
        await fetch(`${process.env.REACT_APP_BACKEND_SERVER}/api/hospitalDepartment/${id}`, {
          method: "DELETE",
          headers: { Authorization: localStorage.getItem("token") || "" },
        });
        fetchDepartments();
      } catch (err) {
        console.error(err);
      }
    }
  }

  const filteredData = departments.filter((item) =>
    item.department?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-building" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Hospital Management</p>
              <h1 className="h3 mb-1">Hospital Departments</h1>
              <p className="text-muted mb-0">Manage specialized clinical wings, facilities, and heads of department.</p>
            </div>
          </div>
          <div className="heading-actions">
            <Link
              className="btn btn-primary btn-sm"
              to={`/${role || "hospital"}/${hospitalId}/departments/create`}
            >
              <i className="bi bi-plus-lg me-1"></i> Add Department Link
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
                placeholder="Search department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="badge-count">
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2">
                Active Departments: {filteredData.length}
              </span>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table modern-table align-middle mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Department</th>
                  <th>Head of Department (Doctor)</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">
                      <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                      Loading departments...
                    </td>
                  </tr>
                ) : filteredData.length > 0 ? (
                  filteredData.map((item, index) => (
                    <tr key={item._id || index} className="table-row-hover">
                      <td>
                        <span className="text-muted fw-semibold">{index + 1}</span>
                      </td>
                      <td>
                        <strong className="text-dark">{item.department?.name || "General"}</strong>
                      </td>
                      <td>
                        <span className="small text-muted">
                          {item.headOfDepartment?.name || "Not Assigned"}
                        </span>
                      </td>
                      <td>
                        <span className="small text-muted text-truncate d-inline-block" style={{ maxWidth: 260 }}>
                          {item.description || "N/A"}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge ${item.active ? "badge-status-active" : "badge-status-inactive"
                            }`}
                        >
                          <span className="status-dot-sm me-1"></span>
                          {item.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <Link
                            to={`/${role || "hospital"}/${hospitalId}/departments/update/${item._id}`}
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
                    <td colSpan="6" className="text-center py-5 text-muted">
                      <i className="bi bi-building fs-1 d-block mb-2 text-secondary opacity-50"></i>
                      No hospital departments linked yet.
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
