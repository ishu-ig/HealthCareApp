import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { deleteMedicine, getMedicine } from "../../../Redux/ActionCreators/MedicineActionCreators";

export default function Medicine() {
  const [searchTerm, setSearchTerm] = useState("");
  const MedicineStateData = useSelector((state) => state.MedicineStateData);
  const dispatch = useDispatch();

  function deleteItem(_id) {
    if (window.confirm("Are you sure you want to delete this medicine?")) {
      dispatch(deleteMedicine({ _id }));
    }
  }

  useEffect(() => {
    dispatch(getMedicine());
  }, [dispatch, MedicineStateData?.length]);

  const filteredData = (MedicineStateData || []).filter((item) =>
    item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.medicineCategory?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.manufacturer?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-capsule" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Pharmacy & Inventory</p>
              <h1 className="h3 mb-1">Medicines</h1>
              <p className="text-muted mb-0">
                Manage medicine catalogue, pricing, stock, and manufacturers.
              </p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-primary btn-sm" to="/medicine/create">
              <i className="bi bi-plus-lg me-1" aria-hidden="true"></i> Add Medicine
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
                placeholder="Search medicine name, category, manufacturer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="badge-count">
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2">
                Total Products: {filteredData.length}
              </span>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table modern-table align-middle mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Image</th>
                  <th>Medicine Name</th>
                  <th>Category</th>
                  <th>Manufacturer</th>
                  <th>Price & Discount</th>
                  <th>Stock</th>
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
                          src={
                            item.pic && item.pic.length > 0
                              ? item.pic[0]
                              : "https://placehold.co/60x60?text=Medicine"
                          }
                          alt={item.name}
                          className="rounded border"
                          style={{ width: 48, height: 48, objectFit: "cover" }}
                        />
                      </td>
                      <td>
                        <div className="d-flex flex-column">
                          <strong className="text-dark">{item.name}</strong>
                          <small className="text-muted">Exp: {item.expireDate || "N/A"}</small>
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-light text-dark border">
                          {item.medicineCategory?.name || "General"}
                        </span>
                      </td>
                      <td>
                        <span className="small text-muted">
                          {item.manufacturer?.name || item.manufacturer?.companyName || "N/A"}
                        </span>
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
                            item.stockQuantity > 10
                              ? "bg-success-subtle text-success border border-success-subtle"
                              : item.stockQuantity > 0
                              ? "bg-warning-subtle text-warning border border-warning-subtle"
                              : "bg-danger-subtle text-danger border border-danger-subtle"
                          }`}
                        >
                          {item.stockQuantity > 0 ? `${item.stockQuantity} in stock` : "Out of stock"}
                        </span>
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
                            to={`/medicine/update/${item._id}`}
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
                      <i className="bi bi-capsule fs-1 d-block mb-2 text-secondary opacity-50"></i>
                      No medicines found.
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
