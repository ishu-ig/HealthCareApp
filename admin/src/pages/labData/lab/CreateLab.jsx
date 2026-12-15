import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { createLab } from "../../../Redux/ActionCreators/LabActionCreators";

const daysList = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function CreateLab() {
  const [data, setData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    openingTime: "08:00",
    closingTime: "20:00",
    address: "",
    city: "",
    state: "",
    pincode: "",
    active: true,
  });

  const [selectedDays, setSelectedDays] = useState(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]);
  const [pic, setPic] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState({});
  const [show, setShow] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  function getInputData(e) {
    const { name, value } = e.target;
    setData((old) => ({
      ...old,
      [name]: name === "active" ? value === "1" : value,
    }));
  }

  function handleDayToggle(day) {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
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
    if (!data.name) newErrors.name = "Lab Name is Mandatory";
    if (!data.email) newErrors.email = "Email Address is Mandatory";
    if (!data.phone) newErrors.phone = "Phone Number is Mandatory";
    if (!data.password) newErrors.password = "Password is Mandatory";
    if (data.password && data.password.length < 8) newErrors.password = "Password must be at least 8 characters";
    if (!pic) newErrors.pic = "Lab logo/image is required";
    if (selectedDays.length === 0) newErrors.availableDays = "Select at least one operating day";

    if (Object.keys(newErrors).length > 0) {
      setError(newErrors);
      setShow(true);
      return;
    }

    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("phone", data.phone);
    formData.append("password", data.password);
    formData.append("openingTime", data.openingTime);
    formData.append("closingTime", data.closingTime);
    formData.append("address", data.address);
    formData.append("city", data.city);
    formData.append("state", data.state);
    formData.append("pincode", data.pincode);
    formData.append("active", data.active);
    formData.append("availableDays", JSON.stringify(selectedDays));
    if (pic) formData.append("pic", pic);

    dispatch(createLab(formData));
    navigate("/lab");
  }

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-plus-circle" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Diagnostic Labs</p>
              <h1 className="h3 mb-1">Add Diagnostic Lab</h1>
              <p className="text-muted mb-0">Register a diagnostic center, laboratory or pathology branch.</p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/lab">
              <i className="bi bi-arrow-left me-1"></i> Back to Labs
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
            <h5 className="mb-3 text-primary border-bottom pb-2">
              <i className="bi bi-building me-2"></i> Lab Details & Credentials
            </h5>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label" htmlFor="name">
                  Lab Name <span className="text-danger">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className={`form-control ${show && error.name ? "is-invalid" : ""}`}
                  placeholder="e.g. Metropolis Healthcare Lab"
                  value={data.name}
                  onChange={getInputData}
                />
                {show && error.name && <div className="invalid-feedback">{error.name}</div>}
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="email">
                  Email Address <span className="text-danger">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={`form-control ${show && error.email ? "is-invalid" : ""}`}
                  placeholder="e.g. lab@metropolis.com"
                  value={data.email}
                  onChange={getInputData}
                />
                {show && error.email && <div className="invalid-feedback">{error.email}</div>}
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="phone">
                  Phone Number <span className="text-danger">*</span>
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  className={`form-control ${show && error.phone ? "is-invalid" : ""}`}
                  placeholder="e.g. +91 9876543210"
                  value={data.phone}
                  onChange={getInputData}
                />
                {show && error.phone && <div className="invalid-feedback">{error.phone}</div>}
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="password">
                  Password <span className="text-danger">*</span>
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  className={`form-control ${show && error.password ? "is-invalid" : ""}`}
                  placeholder="Minimum 8 characters"
                  value={data.password}
                  onChange={getInputData}
                />
                {show && error.password && <div className="invalid-feedback">{error.password}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="openingTime">
                  Opening Time
                </label>
                <input
                  id="openingTime"
                  name="openingTime"
                  type="time"
                  className="form-control"
                  value={data.openingTime}
                  onChange={getInputData}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="closingTime">
                  Closing Time
                </label>
                <input
                  id="closingTime"
                  name="closingTime"
                  type="time"
                  className="form-control"
                  value={data.closingTime}
                  onChange={getInputData}
                />
              </div>

              <div className="col-md-4">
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
                <label className="form-label">Available Operating Days</label>
                <div className="d-flex flex-wrap gap-2">
                  {daysList.map((day) => (
                    <button
                      key={day}
                      type="button"
                      className={`btn btn-sm ${
                        selectedDays.includes(day)
                          ? "btn-primary"
                          : "btn-outline-secondary"
                      }`}
                      onClick={() => handleDayToggle(day)}
                    >
                      {day}
                    </button>
                  ))}
                </div>
                {show && error.availableDays && (
                  <div className="text-danger small mt-1">{error.availableDays}</div>
                )}
              </div>

              <div className="col-12">
                <label className="form-label" htmlFor="pic">
                  Lab Logo / Photo <span className="text-danger">*</span>
                </label>
                <input
                  id="pic"
                  name="pic"
                  type="file"
                  accept="image/*"
                  className={`form-control ${show && error.pic ? "is-invalid" : ""}`}
                  onChange={handleFileChange}
                />
                {show && error.pic && <div className="invalid-feedback">{error.pic}</div>}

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

            <h5 className="mb-3 text-primary border-bottom pb-2">
              <i className="bi bi-geo-alt me-2"></i> Location & Address
            </h5>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label" htmlFor="address">
                  Street Address
                </label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  className="form-control"
                  placeholder="e.g. 102 Health Avenue, Central Plaza"
                  value={data.address}
                  onChange={getInputData}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="city">
                  City
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Mumbai"
                  value={data.city}
                  onChange={getInputData}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="state">
                  State
                </label>
                <input
                  id="state"
                  name="state"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Maharashtra"
                  value={data.state}
                  onChange={getInputData}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="pincode">
                  Pincode
                </label>
                <input
                  id="pincode"
                  name="pincode"
                  type="number"
                  className="form-control"
                  placeholder="e.g. 400001"
                  value={data.pincode}
                  onChange={getInputData}
                />
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
              <Link to="/lab" className="btn btn-outline-secondary">
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-check-circle me-1"></i> Register Lab
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
