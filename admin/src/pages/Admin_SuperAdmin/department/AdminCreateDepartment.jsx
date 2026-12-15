// ─── AdminCreateDepartment.jsx ──────────────────────────────────────────────
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import formValidator from "../../../FormValidators/formValidator";
import imageValidator from "../../../FormValidators/imageValidator";
import { createDepartment, getDepartment } from "../../../Redux/ActionCreators/DepartmentActionCreators";

const checklist = [
  { dot: "bg-primary", title: "Department Name", body: "Use a clear, canonical department name (e.g. Cardiology)." },
  { dot: "bg-success", title: "Upload Icon",      body: "Add a representative icon for the department."          },
  { dot: "bg-warning", title: "Set Status",       body: "Active departments appear in hospital department lists."},
];

export default function AdminCreateDepartment() {
  const [data, setData]   = useState({ name: "", icon: "", active: true });
  const [error, setError] = useState({ name: "Name Field is Mandatory", icon: "Icon is required" });
  const [imagePreview, setImagePreview] = useState(null);
  const [show, setShow]   = useState(false);
  const navigate          = useNavigate();
  const DepartmentStateData = useSelector((state) => state.DepartmentStateData);
  const dispatch          = useDispatch();

  function getInputData(e) {
    const name  = e.target.name;
    const value = e.target.files ? e.target.files[0] : e.target.value;
    if (name !== "active") {
      setError((old) => ({ ...old, [name]: e.target.files ? imageValidator(e) : formValidator(e) }));
    }
    if (name === "icon" && e.target.files?.[0]) setImagePreview(URL.createObjectURL(e.target.files[0]));
    setData((old) => ({ ...old, [name]: name === "active" ? (value === "1") : value }));
  }

  function postSubmit(e) {
    e.preventDefault();
    const errorItem = Object.values(error).find((x) => x !== "");
    if (errorItem) { setShow(true); return; }
    const duplicate = DepartmentStateData.find((x) => x.name.toLowerCase() === data.name.toLowerCase());
    if (duplicate) { setShow(true); setError((old) => ({ ...old, name: "Department Already Exists" })); return; }
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("icon", data.icon);
    formData.append("active", data.active);
    dispatch(createDepartment(formData));
    navigate("/department");
  }

  useEffect(() => { dispatch(getDepartment()); }, [DepartmentStateData.length]);

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon"><i className="bi bi-plus-circle" aria-hidden="true"></i></span>
            <div>
              <p className="eyebrow mb-1">Management</p>
              <h1 className="h3 mb-1">Add Department</h1>
              <p className="text-muted mb-0">Create a new canonical department entry.</p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/department">
              <i className="bi bi-arrow-left" aria-hidden="true"></i> Back
            </Link>
          </div>
        </div>

        {show && (
          <div className="alert alert-danger alert-dismissible" role="alert">
            {Object.values(error).find((x) => x !== "")}
            <button type="button" className="btn-close" onClick={() => setShow(false)} aria-label="Close" />
          </div>
        )}

        <section className="row g-3">
          <div className="col-12 col-xl-8">
            <div className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="h5 mb-1 section-title">
                    <i className="bi bi-hospital" aria-hidden="true"></i>
                    <span>Department Information</span>
                  </h2>
                  <p className="text-muted mb-0">Fill in the details to create a new department.</p>
                </div>
              </div>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label" htmlFor="name">Department Name</label>
                  <input id="name" type="text" name="name" className="form-control"
                    placeholder="e.g. Cardiology, Radiology" value={data.name} onChange={getInputData} />
                  {show && error.name && <div className="text-danger small mt-1">{error.name}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="icon">Department Icon</label>
                  <input id="icon" type="file" name="icon" className="form-control"
                    accept="image/jpeg,image/png,image/webp" onChange={getInputData} />
                  {show && error.icon && <div className="text-danger small mt-1">{error.icon}</div>}
                  {imagePreview && (
                    <img src={imagePreview} alt="Preview"
                      className="mt-2 rounded border"
                      style={{ height: 64, objectFit: "cover", borderRadius: 6 }} />
                  )}
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="active">Status</label>
                  <select id="active" name="active" className="form-select"
                    value={data.active ? "1" : "0"} onChange={getInputData}>
                    <option value="1">Active</option>
                    <option value="0">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                <Link className="btn btn-outline-secondary" to="/department">Cancel</Link>
                <button className="btn btn-primary" type="button" onClick={postSubmit}>
                  <i className="bi bi-check-circle" aria-hidden="true"></i> Create Department
                </button>
              </div>
            </div>
          </div>
          <div className="col-12 col-xl-4">
            <div className="panel h-100">
              <h2 className="h5 mb-3 section-title">
                <i className="bi bi-list-check" aria-hidden="true"></i>
                <span>Setup Checklist</span>
              </h2>
              <div className="activity-list">
                {checklist.map(({ dot, title, body }) => (
                  <div key={title} className="activity-item">
                    <span className={`activity-dot ${dot}`}></span>
                    <div>
                      <p className="mb-1 fw-semibold">{title}</p>
                      <p className="text-muted small mb-0">{body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}