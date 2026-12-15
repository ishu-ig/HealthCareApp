import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import formValidator from "../../../FormValidators/formValidator";
import imageValidator from "../../../FormValidators/imageValidator";
import { getSpecialization, updateSpecialization } from "../../../Redux/ActionCreators/SpecializationActionCreators";

const checklist = [
  { dot: "bg-success", title: "Review Name",  body: "Ensure the specialization name is correct." },
  { dot: "bg-primary", title: "Update Icon or Pic", body: "Choose either a Bootstrap icon or an uploaded pic — not both." },
  { dot: "bg-warning", title: "Save Changes", body: "Changes take effect immediately on the site." },
];

export default function AdminUpdateSpecialization() {
  const { _id }                 = useParams();
  const navigate                 = useNavigate();
  const SpecializationStateData  = useSelector((state) => state.SpecializationStateData);
  const dispatch                 = useDispatch();

  const [data, setData]     = useState({ name: "", icon: "", pic: "", description: "", active: true });
  const [error, setError]   = useState({ name: "", pic: "" });
  const [mediaType, setMediaType] = useState("icon"); // "icon" | "pic"
  const [imagePreview, setImagePreview] = useState(null);
  const [show, setShow]     = useState(false);

  function getInputData(e) {
    const name  = e.target.name;
    const value = e.target.files ? e.target.files[0] : e.target.value;
    if (name === "name") {
      setError((old) => ({ ...old, name: formValidator(e) }));
    }
    if (name === "pic" && e.target.files?.[0]) {
      setError((old) => ({ ...old, pic: imageValidator(e) }));
      setImagePreview(URL.createObjectURL(e.target.files[0]));
    }
    setData((old) => ({ ...old, [name]: name === "active" ? (value === "1") : value }));
  }

  function switchMediaType(type) {
    setMediaType(type);
    setError((old) => ({ ...old, pic: "" }));
    if (type === "icon") {
      setImagePreview(null);
      setData((old) => ({ ...old, pic: "" }));
    } else {
      setData((old) => ({ ...old, icon: "" }));
    }
  }

  function postSubmit(e) {
    e.preventDefault();
    const errorItem = Object.values(error).find((x) => x !== "");
    if (errorItem) { setShow(true); return; }
    const duplicate = SpecializationStateData.find(
      (x) => x._id !== _id && x.name.toLowerCase() === data.name.toLowerCase()
    );
    if (duplicate) { setShow(true); setError((old) => ({ ...old, name: "Specialization Already Exists" })); return; }
    const formData = new FormData();
    formData.append("_id",         data._id);
    formData.append("name",        data.name);
    formData.append("mediaType",   mediaType);
    formData.append("icon",        mediaType === "icon" ? data.icon : "");
    formData.append("pic",         mediaType === "pic"  ? data.pic  : "");
    formData.append("description", data.description);
    formData.append("active",      data.active);
    dispatch(updateSpecialization(formData));
    navigate("/specialization");
  }

  useEffect(() => {
    dispatch(getSpecialization());
    if (SpecializationStateData.length) {
      const item = SpecializationStateData.find((x) => x._id === _id);
      if (item) {
        setData({ ...item });
        if (item.pic) {
          setMediaType("pic");
          setImagePreview(item.pic);
        } else {
          setMediaType("icon");
        }
      }
    }
  }, [SpecializationStateData.length]);

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon"><i className="bi bi-pencil-square" aria-hidden="true"></i></span>
            <div>
              <p className="eyebrow mb-1">Management</p>
              <h1 className="h3 mb-1">Update Specialization</h1>
              <p className="text-muted mb-0">Edit the specialization details below.</p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/specialization">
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
                    <i className="bi bi-grid" aria-hidden="true"></i>
                    <span>Specialization Information</span>
                  </h2>
                  <p className="text-muted mb-0">Update the details for this specialization.</p>
                </div>
              </div>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label" htmlFor="name">Specialization Name</label>
                  <input id="name" type="text" name="name" className="form-control"
                    placeholder="e.g. Cardiology, Orthopedics" value={data.name} onChange={getInputData} />
                  {show && error.name && <div className="text-danger small mt-1">{error.name}</div>}
                </div>
                <div className="col-md-12">
                  <label className="form-label" htmlFor="description">
                    Description <span className="text-muted fw-normal">(optional)</span>
                  </label>
                  <textarea id="description" name="description" className="form-control" rows={3}
                    placeholder="A short summary of this specialization" value={data.description}
                    onChange={getInputData} />
                </div>
                <div className="col-12">
                  <label className="form-label d-block">
                    Display Type <span className="text-muted fw-normal">(choose one)</span>
                  </label>
                  <div className="btn-group" role="group" aria-label="Media type">
                    <input type="radio" className="btn-check" name="mediaType" id="mediaType-icon"
                      autoComplete="off" checked={mediaType === "icon"}
                      onChange={() => switchMediaType("icon")} />
                    <label className="btn btn-outline-primary btn-sm" htmlFor="mediaType-icon">
                      <i className="bi bi-emoji-smile me-1" aria-hidden="true"></i> Use Icon
                    </label>

                    <input type="radio" className="btn-check" name="mediaType" id="mediaType-pic"
                      autoComplete="off" checked={mediaType === "pic"}
                      onChange={() => switchMediaType("pic")} />
                    <label className="btn btn-outline-primary btn-sm" htmlFor="mediaType-pic">
                      <i className="bi bi-image me-1" aria-hidden="true"></i> Use Pic
                    </label>
                  </div>
                </div>

                {mediaType === "icon" ? (
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="icon">
                      Icon <span className="text-muted fw-normal">(optional, Bootstrap Icon class)</span>
                    </label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className={`bi ${data.icon || "bi-question-circle"}`} aria-hidden="true"></i>
                      </span>
                      <input id="icon" type="text" name="icon" className="form-control"
                        placeholder="e.g. bi-heart-pulse" value={data.icon} onChange={getInputData} />
                    </div>
                  </div>
                ) : (
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="pic">
                      Pic <span className="text-muted fw-normal">(leave blank to keep current)</span>
                    </label>
                    <input id="pic" type="file" name="pic" className="form-control"
                      accept="image/jpeg,image/png,image/webp" onChange={getInputData} />
                    {show && error.pic && <div className="text-danger small mt-1">{error.pic}</div>}
                    {imagePreview && (
                      <img src={imagePreview} alt="Preview"
                        className="mt-2 rounded border"
                        style={{ height: 64, objectFit: "cover", borderRadius: 6 }} />
                    )}
                  </div>
                )}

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
                <Link className="btn btn-outline-secondary" to="/specialization">Cancel</Link>
                <button className="btn btn-primary" type="button" onClick={postSubmit}>
                  <i className="bi bi-check-circle" aria-hidden="true"></i> Update Specialization
                </button>
              </div>
            </div>
          </div>
          <div className="col-12 col-xl-4">
            <div className="panel h-100">
              <h2 className="h5 mb-3 section-title">
                <i className="bi bi-list-check" aria-hidden="true"></i>
                <span>Update Checklist</span>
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