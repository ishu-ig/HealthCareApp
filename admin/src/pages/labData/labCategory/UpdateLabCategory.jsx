import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getLabtestCategory,
  updateLabtestCategory,
} from "../../../Redux/ActionCreators/LabtestCategoryActionCreators";

export default function UpdateLabCategory() {
  const { _id } = useParams();
  const [data, setData] = useState({
    name: "",
    pic: "",
    active: true,
  });
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState({});
  const [show, setShow] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const LabtestCategoryStateData = useSelector((state) => state.LabtestCategoryStateData);

  useEffect(() => {
    dispatch(getLabtestCategory());
  }, [dispatch]);

  useEffect(() => {
    if (LabtestCategoryStateData?.length && _id) {
      const item = LabtestCategoryStateData.find((x) => x._id === _id);
      if (item) {
        setData({
          name: item.name || "",
          pic: item.pic || "",
          active: item.active !== undefined ? item.active : true,
        });
        if (typeof item.pic === "string") {
          setPreview(item.pic);
        }
      }
    }
  }, [LabtestCategoryStateData, _id]);

  function getInputData(e) {
    const { name, value, files } = e.target;
    if (name === "pic" && files?.[0]) {
      setData((old) => ({ ...old, pic: files[0] }));
      setPreview(URL.createObjectURL(files[0]));
    } else {
      setData((old) => ({
        ...old,
        [name]: name === "active" ? value === "1" : value,
      }));
    }
  }

  function postSubmit(e) {
    e.preventDefault();
    const newErrors = {};
    if (!data.name) newErrors.name = "Category Name is Mandatory";

    if (Object.keys(newErrors).length > 0) {
      setError(newErrors);
      setShow(true);
      return;
    }

    const formData = new FormData();
    formData.append("_id", _id);
    formData.append("name", data.name);
    formData.append("active", data.active);
    if (data.pic && typeof data.pic !== "string") {
      formData.append("pic", data.pic);
    }

    dispatch(updateLabtestCategory(formData));
    navigate("/labCategory");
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
              <h1 className="h3 mb-1">Update Lab Test Category</h1>
              <p className="text-muted mb-0">Modify category name and icon image.</p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/labCategory">
              <i className="bi bi-arrow-left me-1"></i> Back to Categories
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
                  Category Name <span className="text-danger">*</span>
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

              <div className="col-12">
                <label className="form-label" htmlFor="pic">
                  Category Icon / Image
                </label>
                <input
                  id="pic"
                  name="pic"
                  type="file"
                  accept="image/*"
                  className="form-control"
                  onChange={getInputData}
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
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
              <Link to="/labCategory" className="btn btn-outline-secondary">
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-check-circle me-1"></i> Update Category
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
