import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteLabtestCategory,
  getLabtestCategory,
} from "../../../Redux/ActionCreators/LabtestCategoryActionCreators";

export default function LabCategory() {
  const [searchTerm, setSearchTerm] = useState("");
  const LabtestCategoryStateData = useSelector((state) => state.LabtestCategoryStateData);
  const dispatch = useDispatch();

  function deleteItem(_id) {
    if (window.confirm("Are you sure you want to delete this lab category?")) {
      dispatch(deleteLabtestCategory({ _id }));
    }
  }

  useEffect(() => {
    dispatch(getLabtestCategory());
  }, [dispatch, LabtestCategoryStateData?.length]);

  const filteredData = (LabtestCategoryStateData || []).filter((item) =>
    item.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-tags" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Diagnostic Labs</p>
              <h1 className="h3 mb-1">Lab Test Categories</h1>
              <p className="text-muted mb-0">Organize pathology and diagnostic test categories.</p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-primary btn-sm" to="/labCategory/create">
              <i className="bi bi-plus-lg me-1" aria-hidden="true"></i> Add Category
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
                placeholder="Search category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="badge-count">
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2">
                Total Categories: {filteredData.length}
              </span>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table modern-table align-middle mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Icon / Image</th>
                  <th>Category Name</th>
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
                          src={item.pic || "https://placehold.co/48x48?text=Cat"}
                          alt={item.name}
                          className="rounded border"
                          style={{ width: 44, height: 44, objectFit: "cover" }}
                        />
                      </td>
                      <td>
                        <strong className="text-dark">{item.name}</strong>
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
                            to={`/labCategory/update/${item._id}`}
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
                    <td colSpan="5" className="text-center py-5 text-muted">
                      <i className="bi bi-tags fs-1 d-block mb-2 text-secondary opacity-50"></i>
                      No lab test categories found.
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
