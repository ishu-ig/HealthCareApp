import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { createManufacturer } from "../../../Redux/ActionCreators/ManufacturerActionCreators";

export default function AdminCreateManufacturer() {
  const [data, setData] = useState({
    name: "",
    email: "",
    phone: "",
    companyName: "",
    licenseNumber: "",
    gstNumber: "",
    establishedYear: "",
    website: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    active: true,
  });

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

  function postSubmit(e) {
    e.preventDefault();
    const newErrors = {};
    if (!data.name) newErrors.name = "Contact Person Name is Mandatory";
    if (!data.email) newErrors.email = "Email Address is Mandatory";
    if (!data.phone) newErrors.phone = "Phone Number is Mandatory";
    if (!data.companyName) newErrors.companyName = "Company Name is Mandatory";
    if (!data.licenseNumber) newErrors.licenseNumber = "License Number is Mandatory";
    if (!data.gstNumber) newErrors.gstNumber = "GST Number is Mandatory";
    if (!data.address) newErrors.address = "Address is Mandatory";
    if (!data.city) newErrors.city = "City is Mandatory";
    if (!data.state) newErrors.state = "State is Mandatory";
    if (!data.pincode) newErrors.pincode = "Pincode is Mandatory";
    if (!data.country) newErrors.country = "Country is Mandatory";

    if (Object.keys(newErrors).length > 0) {
      setError(newErrors);
      setShow(true);
      return;
    }

    dispatch(createManufacturer(data));
    navigate("/manufacturer");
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
              <p className="eyebrow mb-1">Manufacturer Management</p>
              <h1 className="h3 mb-1">Add Manufacturer</h1>
              <p className="text-muted mb-0">Register a new medicine or equipment manufacturer.</p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/manufacturer">
              <i className="bi bi-arrow-left me-1"></i> Back to Manufacturers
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
              <i className="bi bi-building me-2"></i> Company Details
            </h5>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label" htmlFor="companyName">
                  Company Name <span className="text-danger">*</span>
                </label>
                <input
                  id="companyName"
                  name="companyName"
                  type="text"
                  className={`form-control ${show && error.companyName ? "is-invalid" : ""}`}
                  placeholder="e.g. Sun Pharma Ltd."
                  value={data.companyName}
                  onChange={getInputData}
                />
                {show && error.companyName && <div className="invalid-feedback">{error.companyName}</div>}
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="name">
                  Contact Person Name <span className="text-danger">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className={`form-control ${show && error.name ? "is-invalid" : ""}`}
                  placeholder="e.g. Dr. Rajesh Sharma"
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
                  placeholder="e.g. contact@sunpharma.com"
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

              <div className="col-md-4">
                <label className="form-label" htmlFor="licenseNumber">
                  Drug License Number <span className="text-danger">*</span>
                </label>
                <input
                  id="licenseNumber"
                  name="licenseNumber"
                  type="text"
                  className={`form-control ${show && error.licenseNumber ? "is-invalid" : ""}`}
                  placeholder="e.g. DL-MH-12345"
                  value={data.licenseNumber}
                  onChange={getInputData}
                />
                {show && error.licenseNumber && <div className="invalid-feedback">{error.licenseNumber}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="gstNumber">
                  GST Number <span className="text-danger">*</span>
                </label>
                <input
                  id="gstNumber"
                  name="gstNumber"
                  type="text"
                  className={`form-control ${show && error.gstNumber ? "is-invalid" : ""}`}
                  placeholder="e.g. 27AAAAA0000A1Z5"
                  value={data.gstNumber}
                  onChange={getInputData}
                />
                {show && error.gstNumber && <div className="invalid-feedback">{error.gstNumber}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="establishedYear">
                  Established Year
                </label>
                <input
                  id="establishedYear"
                  name="establishedYear"
                  type="number"
                  className="form-control"
                  placeholder="e.g. 1995"
                  value={data.establishedYear}
                  onChange={getInputData}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="website">
                  Website URL
                </label>
                <input
                  id="website"
                  name="website"
                  type="url"
                  className="form-control"
                  placeholder="e.g. https://sunpharma.com"
                  value={data.website}
                  onChange={getInputData}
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
            </div>

            <h5 className="mb-3 text-primary border-bottom pb-2">
              <i className="bi bi-geo-alt me-2"></i> Address & Location
            </h5>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label" htmlFor="address">
                  Street Address <span className="text-danger">*</span>
                </label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  className={`form-control ${show && error.address ? "is-invalid" : ""}`}
                  placeholder="e.g. Plot No 42, MIDC Industrial Area"
                  value={data.address}
                  onChange={getInputData}
                />
                {show && error.address && <div className="invalid-feedback">{error.address}</div>}
              </div>

              <div className="col-md-3">
                <label className="form-label" htmlFor="city">
                  City <span className="text-danger">*</span>
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  className={`form-control ${show && error.city ? "is-invalid" : ""}`}
                  placeholder="e.g. Mumbai"
                  value={data.city}
                  onChange={getInputData}
                />
                {show && error.city && <div className="invalid-feedback">{error.city}</div>}
              </div>

              <div className="col-md-3">
                <label className="form-label" htmlFor="state">
                  State <span className="text-danger">*</span>
                </label>
                <input
                  id="state"
                  name="state"
                  type="text"
                  className={`form-control ${show && error.state ? "is-invalid" : ""}`}
                  placeholder="e.g. Maharashtra"
                  value={data.state}
                  onChange={getInputData}
                />
                {show && error.state && <div className="invalid-feedback">{error.state}</div>}
              </div>

              <div className="col-md-3">
                <label className="form-label" htmlFor="pincode">
                  Pincode <span className="text-danger">*</span>
                </label>
                <input
                  id="pincode"
                  name="pincode"
                  type="text"
                  className={`form-control ${show && error.pincode ? "is-invalid" : ""}`}
                  placeholder="e.g. 400001"
                  value={data.pincode}
                  onChange={getInputData}
                />
                {show && error.pincode && <div className="invalid-feedback">{error.pincode}</div>}
              </div>

              <div className="col-md-3">
                <label className="form-label" htmlFor="country">
                  Country <span className="text-danger">*</span>
                </label>
                <input
                  id="country"
                  name="country"
                  type="text"
                  className={`form-control ${show && error.country ? "is-invalid" : ""}`}
                  placeholder="e.g. India"
                  value={data.country}
                  onChange={getInputData}
                />
                {show && error.country && <div className="invalid-feedback">{error.country}</div>}
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
              <Link to="/manufacturer" className="btn btn-outline-secondary">
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-check-circle me-1"></i> Save Manufacturer
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
