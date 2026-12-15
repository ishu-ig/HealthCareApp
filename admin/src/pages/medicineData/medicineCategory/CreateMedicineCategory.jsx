// ─── CreateMedicineCategory.jsx ─────────────────────────────────────────────
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import formValidator from "../../../FormValidators/formValidator";
import imageValidator from "../../../FormValidators/imageValidator";
import { createMedicineCategory, getMedicineCategory } from "../../../Redux/ActionCreators/MedicineCategoryActionCreators";

const checklist = [
  { dot: "bg-primary", title: "Category Name", body: "Use a clear medicine category name."           },
  { dot: "bg-success", title: "Add Image",      body: "Optional image shown in the storefront."       },
  { dot: "bg-warning", title: "Set Status",     body: "Active categories appear in the medicine store."},
];

export default function CreateMedicineCategory() {
  const [data, setData]   = useState({ name: "", image: "", description: "", active: true });
  const [error, setError] = useState({ name: "Name Field is Mandatory", image: "" });
  const [imagePreview, setImagePreview] = useState(null);
  const [show, setShow]   = useState(false);
  const navigate          = useNavigate();
  const MedicineCategoryStateData = useSelector((state) => state.MedicineCategoryStateData);
  const dispatch          = useDispatch();

  function getInputData(e) {
    const name  = e.target.name;
    const value = e.target.files ? e.target.files[0] : e.target.value;
    if (name === "name") {
      setError((old) => ({ ...old, name: formValidator(e) }));
    }
    if (name === "image" && e.target.files?.[0]) {
      setError((old) => ({ ...old, image: imageValidator(e) }));
      setImagePreview(URL.createObjectURL(e.target.files[0]));
    }
    setData((old) => ({ ...old, [name]: name === "active" ? (value === "1") : value }));
  }

  function postSubmit(e) {
    e.preventDefault();
    const errorItem = Object.values(error).find((x) => x !== "");
    if (errorItem) { setShow(true); return; }
    const duplicate = MedicineCategoryStateData.find((x) => x.name.toLowerCase() === data.name.toLowerCase());
    if (duplicate) { setShow(true); setError((old) => ({ ...old, name: "Category Already Exists" })); return; }
    const formData = new FormData();
    formData.append("name",        data.name);
    formData.append("image",       data.image);
    formData.append("description", data.description);
    formData.append("active",      data.active);
    dispatch(createMedicineCategory(formData));
    navigate("/medicine-category");
  }

  useEffect(() => { dispatch(getMedicineCategory()); }, [MedicineCategoryStateData.length]);

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon"><i className="bi bi-plus-circle" aria-hidden="true"></i></span>
            <div>
              <p className="eyebrow mb-1">Management</p>
              <h1 className="h3 mb-1">Add Medicine Category</h1>
              <p className="text-muted mb-0">Create a new medicine category.</p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/medicine-category">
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
                    <i className="bi bi-capsule" aria-hidden="true"></i>
                    <span>Category Information</span>
                  </h2>
                  <p className="text-muted mb-0">Fill in the details to create a new medicine category.</p>
                </div>
              </div>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label" htmlFor="name">Category Name</label>
                  <input id="name" type="text" name="name" className="form-control"
                    placeholder="e.g. Pain Relief, Antibiotics" value={data.name} onChange={getInputData} />
                  {show && error.name && <div className="text-danger small mt-1">{error.name}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label" htmlFor="image">
                    Category Image <span className="text-muted fw-normal">(optional)</span>
                  </label>
                  <input id="image" type="file" name="image" className="form-control"
                    accept="image/jpeg,image/png,image/webp" onChange={getInputData} />
                  {show && error.image && <div className="text-danger small mt-1">{error.image}</div>}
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

                <div className="col-12">
                  <label className="form-label" htmlFor="description">
                    Description <span className="text-muted fw-normal">(optional)</span>
                  </label>
                  <textarea id="description" name="description" className="form-control" rows={3}
                    placeholder="A short summary of this category" value={data.description}
                    onChange={getInputData} />
                </div>
              </div>
              <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                <Link className="btn btn-outline-secondary" to="/medicine-category">Cancel</Link>
                <button className="btn btn-primary" type="button" onClick={postSubmit}>
                  <i className="bi bi-check-circle" aria-hidden="true"></i> Create Category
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