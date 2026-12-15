import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getLabtest, updateLabtest } from "../../../Redux/ActionCreators/LabtestActionCreators";
import { getLabtestCategory } from "../../../Redux/ActionCreators/LabtestCategoryActionCreators";
import { getLab } from "../../../Redux/ActionCreators/LabActionCreators";

export default function UpdateLabTest() {
  const { _id } = useParams();
  const [data, setData] = useState({
    name: "",
    labtestCategory: "",
    lab: "",
    description: "",
    sampleRequired: "",
    preperation: "",
    reportTime: "",
    basePrice: "",
    discount: "0",
    finalPrice: "",
    active: true,
  });

  const [pic, setPic] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState({});
  const [show, setShow] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const LabtestStateData = useSelector((state) => state.LabtestStateData);
  const LabtestCategoryStateData = useSelector((state) => state.LabtestCategoryStateData);
  const LabStateData = useSelector((state) => state.LabStateData);

  useEffect(() => {
    dispatch(getLabtest());
    dispatch(getLabtestCategory());
    dispatch(getLab());
  }, [dispatch]);

  useEffect(() => {
    if (LabtestStateData?.length && _id) {
      const item = LabtestStateData.find((x) => x._id === _id);
      if (item) {
        setData({
          name: item.name || "",
          labtestCategory: item.labtestCategory?._id || item.labtestCategory || "",
          lab: item.lab?._id || item.lab || "",
          description: item.description || "",
          sampleRequired: item.sampleRequired || "",
          preperation: item.preperation || "",
          reportTime: item.reportTime || "",
          basePrice: item.basePrice || "",
          discount: item.discount ?? 0,
          finalPrice: item.finalPrice || item.basePrice || "",
          active: item.active !== undefined ? item.active : true,
        });
        if (item.pic) setPreview(item.pic);
      }
    }
  }, [LabtestStateData, _id]);

  function getInputData(e) {
    const { name, value } = e.target;

    setData((old) => {
      const updated = {
        ...old,
        [name]: name === "active" ? value === "1" : value,
      };

      if (name === "basePrice" || name === "discount") {
        const bp = Number(name === "basePrice" ? value : old.basePrice) || 0;
        const disc = Number(name === "discount" ? value : old.discount) || 0;
        updated.finalPrice = Math.max(0, Math.round(bp - (bp * disc) / 100));
      }

      return updated;
    });
  }

  function handleFileChange(e) {
    if (e.target.files?.[0]) {
      setPic(e.target.files[0]);
      setPreview(URL.createObjectURL(e.target.files[0]));
    }
  }

  function postSubmit(e) {
    e.preventDefault();
    const newErrors = {};
    if (!data.name) newErrors.name = "Test Name is Mandatory";
    if (!data.labtestCategory) newErrors.labtestCategory = "Category is Mandatory";
    if (!data.lab) newErrors.lab = "Lab is Mandatory";
    if (!data.description) newErrors.description = "Description is Mandatory";
    if (!data.sampleRequired) newErrors.sampleRequired = "Sample type is Mandatory";
    if (!data.reportTime) newErrors.reportTime = "Report time is Mandatory";
    if (!data.basePrice) newErrors.basePrice = "Base Price is Mandatory";
    if (data.discount === "") newErrors.discount = "Discount is Mandatory";

    if (Object.keys(newErrors).length > 0) {
      setError(newErrors);
      setShow(true);
      return;
    }

    const formData = new FormData();
    formData.append("_id", _id);
    formData.append("name", data.name);
    formData.append("labtestCategory", data.labtestCategory);
    formData.append("lab", data.lab);
    formData.append("description", data.description);
    formData.append("sampleRequired", data.sampleRequired);
    formData.append("preperation", data.preperation);
    formData.append("reportTime", data.reportTime);
    formData.append("basePrice", data.basePrice);
    formData.append("discount", data.discount);
    formData.append("finalPrice", data.finalPrice || data.basePrice);
    formData.append("active", data.active);
    if (pic) formData.append("pic", pic);

    dispatch(updateLabtest(formData));
    navigate("/labTest");
  }

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-pencil-square" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Diagnostic Labs</p>
              <h1 className="h3 mb-1">Update Diagnostic Lab Test</h1>
              <p className="text-muted mb-0">Modify test package parameters and pricing.</p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/labTest">
              <i className="bi bi-arrow-left me-1"></i> Back to Tests
            </Link>
          </div>
        </div>

        {show && Object.keys(error).length > 0 && (
          <div className="alert alert-danger alert-dismissible animate-fade-in" role="alert">
            Please fill in all mandatory fields correctly.
            <button type="button" className="btn-close" onClick={() => setShow(false)} aria-label="Close" />
          </div>
        )}

        <div className="panel animate-slide-up">
          <form onSubmit={postSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="name">
                  Test Name <span className="text-danger">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className={`form-control ${show && error.name ? "is-invalid" : ""}`}
                  value={data.name}
                  onChange={getInputData}
                />
                {show && error.name && <div className="invalid-feedback">{error.name}</div>}
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="labtestCategory">
                  Test Category <span className="text-danger">*</span>
                </label>
                <select
                  id="labtestCategory"
                  name="labtestCategory"
                  className={`form-select ${show && error.labtestCategory ? "is-invalid" : ""}`}
                  value={data.labtestCategory}
                  onChange={getInputData}
                >
                  <option value="">Select Category</option>
                  {(LabtestCategoryStateData || []).map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {show && error.labtestCategory && (
                  <div className="invalid-feedback">{error.labtestCategory}</div>
                )}
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="lab">
                  Diagnostic Lab <span className="text-danger">*</span>
                </label>
                <select
                  id="lab"
                  name="lab"
                  className={`form-select ${show && error.lab ? "is-invalid" : ""}`}
                  value={data.lab}
                  onChange={getInputData}
                >
                  <option value="">Select Lab</option>
                  {(LabStateData || []).map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.name}
                    </option>
                  ))}
                </select>
                {show && error.lab && <div className="invalid-feedback">{error.lab}</div>}
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="sampleRequired">
                  Sample Required <span className="text-danger">*</span>
                </label>
                <input
                  id="sampleRequired"
                  name="sampleRequired"
                  type="text"
                  className={`form-control ${show && error.sampleRequired ? "is-invalid" : ""}`}
                  value={data.sampleRequired}
                  onChange={getInputData}
                />
                {show && error.sampleRequired && (
                  <div className="invalid-feedback">{error.sampleRequired}</div>
                )}
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="preperation">
                  Preparation Instructions
                </label>
                <input
                  id="preperation"
                  name="preperation"
                  type="text"
                  className="form-control"
                  value={data.preperation}
                  onChange={getInputData}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="reportTime">
                  Report Delivery Time <span className="text-danger">*</span>
                </label>
                <input
                  id="reportTime"
                  name="reportTime"
                  type="text"
                  className={`form-control ${show && error.reportTime ? "is-invalid" : ""}`}
                  value={data.reportTime}
                  onChange={getInputData}
                />
                {show && error.reportTime && <div className="invalid-feedback">{error.reportTime}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="basePrice">
                  Base Price (₹) <span className="text-danger">*</span>
                </label>
                <input
                  id="basePrice"
                  name="basePrice"
                  type="number"
                  min="0"
                  className={`form-control ${show && error.basePrice ? "is-invalid" : ""}`}
                  value={data.basePrice}
                  onChange={getInputData}
                />
                {show && error.basePrice && <div className="invalid-feedback">{error.basePrice}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="discount">
                  Discount (%) <span className="text-danger">*</span>
                </label>
                <input
                  id="discount"
                  name="discount"
                  type="number"
                  min="0"
                  max="100"
                  className={`form-control ${show && error.discount ? "is-invalid" : ""}`}
                  value={data.discount}
                  onChange={getInputData}
                />
                {show && error.discount && <div className="invalid-feedback">{error.discount}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="finalPrice">
                  Final Price (₹)
                </label>
                <input
                  id="finalPrice"
                  name="finalPrice"
                  type="number"
                  className="form-control bg-light"
                  value={data.finalPrice}
                  readOnly
                />
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="active">
                  Status
                </label>
                <select
                  id="active"
                  name="active"
                  className="form-select"
                  value={data.active ? "1" : "0"}
                  onChange={getInputData}
                >
                  <option value="1">Active</option>
                  <option value="0">Inactive</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="pic">
                  Update Test Banner / Photo
                </label>
                <input
                  id="pic"
                  name="pic"
                  type="file"
                  accept="image/*"
                  className="form-control"
                  onChange={handleFileChange}
                />

                {preview && (
                  <img
                    src={preview}
                    alt="Preview"
                    className="mt-2 rounded border"
                    style={{ width: 80, height: 80, objectFit: "cover" }}
                  />
                )}
              </div>

              <div className="col-12">
                <label className="form-label" htmlFor="description">
                  Description <span className="text-danger">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  className={`form-control ${show && error.description ? "is-invalid" : ""}`}
                  value={data.description}
                  onChange={getInputData}
                />
                {show && error.description && <div className="invalid-feedback">{error.description}</div>}
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
              <Link to="/labTest" className="btn btn-outline-secondary">
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-check-circle me-1"></i> Update Lab Test
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
