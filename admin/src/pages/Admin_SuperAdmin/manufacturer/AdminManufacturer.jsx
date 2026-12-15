import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteManufacturer,
  getManufacturer,
} from "../../../Redux/ActionCreators/ManufacturerActionCreators";

export default function AdminManufacturer() {
  const [searchTerm, setSearchTerm] = useState("");
  const ManufacturerStateData = useSelector((state) => state.ManufacturerStateData);
  const dispatch = useDispatch();

  function deleteItem(_id) {
    if (window.confirm("Are you sure you want to delete this manufacturer?")) {
      dispatch(deleteManufacturer({ _id }));
    }
  }

  useEffect(() => {
    dispatch(getManufacturer());
  }, [dispatch, ManufacturerStateData?.length]);

  const filteredData = (ManufacturerStateData || []).filter((item) =>
    item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.city?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-buildings" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Inventory & Medicine</p>
              <h1 className="h3 mb-1">Manufacturers</h1>
              <p className="text-muted mb-0">
                Manage medicine and healthcare equipment manufacturers.
              </p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-primary btn-sm" to="/manufacturer/create">
              <i className="bi bi-plus-lg me-1" aria-hidden="true"></i> Add Manufacturer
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
                placeholder="Search manufacturer, company, city..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="badge-count">
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2">
                Total Manufacturers: {filteredData.length}
              </span>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table modern-table align-middle mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Company & Name</th>
                  <th>Contact</th>
                  <th>License & GST</th>
                  <th>Location</th>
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
                          <strong className="text-dark">{item.companyName}</strong>
                          <small className="text-muted">Contact: {item.name}</small>
                          {item.establishedYear && (
                            <small className="text-muted">Est. {item.establishedYear}</small>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex flex-column">
                          <span className="small text-dark">
                            <i className="bi bi-envelope me-1 text-muted"></i>
                            {item.email}
                          </span>
                          <span className="small text-muted">
                            <i className="bi bi-telephone me-1"></i>
                            {item.phone}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="d-flex flex-column">
                          <span className="small font-monospace">Lic: {item.licenseNumber}</span>
                          <span className="small font-monospace text-muted">GST: {item.gstNumber}</span>
                        </div>
                      </td>
                      <td>
                        <span className="small">
                          {item.city}, {item.state}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            item.active
                              ? "badge-status-active"
                              : "badge-status-inactive"
                          }`}
                        >
                          <span className="status-dot-sm me-1"></span>
                          {item.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <Link
                            to={`/manufacturer/update/${item._id}`}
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
                    <td colSpan="7" className="text-center py-5 text-muted">
                      <i className="bi bi-buildings fs-1 d-block mb-2 text-secondary opacity-50"></i>
                      No manufacturers found.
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
