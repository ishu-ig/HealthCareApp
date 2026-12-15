import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import formValidator from "../../../FormValidators/formValidator";
import imageValidator from "../../../FormValidators/imageValidator";
import { createHospital } from "../../../Redux/ActionCreators/HospitalActionCreators";
import { getDepartment } from "../../../Redux/ActionCreators/DepartmentActionCreators";

const checklist = [
  {
    dot: "bg-success",
    title: "Core details",
    body: "Add the hospital's name, email, phone, and a password for its login.",
  },
  {
    dot: "bg-primary",
    title: "Location & departments",
    body: "Fill in the address and select which departments this hospital offers.",
  },
  {
    dot: "bg-warning",
    title: "Upload photos",
    body: "Add one or more images — the first appears as the cover image.",
  },
];

export default function AdminCreateHospital() {
  const [data, setData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    dob: "",
    establishYear: "",
    address: "",
    pincode: "",
    city: "",
    state: "",
    accreditation: "",
    emergencyContact: "",
    departments: [],
    active: true,
  });

  const [pics, setPics] = useState([]); // File[]

  const [error, setError] = useState({
    name: "Name Field is Mandatory",
    email: "Email Field is Mandatory",
    phone: "Phone Field is Mandatory",
    password: "Password Field is Mandatory",
  });

  const [show, setShow] = useState(false);
  const navigate = useNavigate();

  const DepartmentStateData = useSelector((state) => state.DepartmentStateData);
  const dispatch = useDispatch();

  useEffect(() => { dispatch(getDepartment()); }, [DepartmentStateData.length]);

  function getInputData(e) {
    const name = e.target.name;
    const value = e.target.value;

    if (name !== "active") {
      setError((old) => ({ ...old, [name]: formValidator(e) }));
    }

    setData((old) => ({
      ...old,
      [name]: name === "active" ? (value === "1" ? true : false) : value,
    }));
  }

  function toggleDepartment(_id) {
    setData((old) => ({
      ...old,
      departments: old.departments.includes(_id)
        ? old.departments.filter((d) => d !== _id)
        : [...old.departments, _id],
    }));
  }

  function getPicData(e) {
    const files = Array.from(e.target.files || []);
    setError((old) => ({ ...old, pic: imageValidator(e) }));
    setPics((old) => [...old, ...files]);
  }

  function removePic(index) {
    setPics((old) => old.filter((_, i) => i !== index));
  }

  function postSubmit(e) {
    e.preventDefault();
    const errorItem = Object.values(error).find((x) => x !== "");
    if (errorItem) {
      setShow(true);
      return;
    }

    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("phone", data.phone);
    formData.append("password", data.password);
    formData.append("dob", data.dob);
    formData.append("establishYear", data.establishYear);
    formData.append("address", data.address);
    formData.append("pincode", data.pincode);
    formData.append("city", data.city);
    formData.append("state", data.state);
    formData.append("accreditation", data.accreditation);
    formData.append("emergencyContact", data.emergencyContact);
    formData.append("active", data.active);
    data.departments.forEach((d) => formData.append("departments", d));
    pics.forEach((file) => formData.append("pic", file));

    dispatch(createHospital(formData));
    navigate("/hospital");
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
              <p className="eyebrow mb-1">Management</p>
              <h1 className="h3 mb-1">Add Hospital</h1>
              <p className="text-muted mb-0">
                Register a new hospital with contact, location, and department details.
              </p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/hospital">
              <i className="bi bi-arrow-left" aria-hidden="true"></i> Back to
              Hospitals
            </Link>
          </div>
        </div>

        {show && (
          <div className="alert alert-danger alert-dismissible" role="alert">
            {Object.values(error).find((x) => x !== "")}
            <button
              type="button"
              className="btn-close"
              onClick={() => setShow(false)}
              aria-label="Close"
            />
          </div>
        )}

        <section className="row g-3">
          <div className="col-12 col-xl-8">
            <div className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="h5 mb-1 section-title">
                    <i className="bi bi-hospital" aria-hidden="true"></i>
                    <span>Hospital Information</span>
                  </h2>
                  <p className="text-muted mb-0">
                    Fill in the details to register a new hospital.
                  </p>
                </div>
              </div>

              <div className="row g-3">

                {/* Name */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="name">Name</label>
                  <input
                    className={`form-control ${show && error.name ? "is-invalid" : ""}`}
                    id="name" type="text" name="name"
                    onChange={getInputData}
                    placeholder="Enter Hospital Name"
                  />
                  {show && error.name && <div className="text-danger small mt-1">{error.name}</div>}
                </div>

                {/* Email */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="email">Email</label>
                  <input
                    className={`form-control ${show && error.email ? "is-invalid" : ""}`}
                    id="email" type="email" name="email"
                    onChange={getInputData}
                    placeholder="Enter Email Address"
                  />
                  {show && error.email && <div className="text-danger small mt-1">{error.email}</div>}
                </div>

                {/* Phone */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="phone">Phone</label>
                  <input
                    className={`form-control ${show && error.phone ? "is-invalid" : ""}`}
                    id="phone" type="text" name="phone"
                    onChange={getInputData}
                    placeholder="Enter Phone Number"
                  />
                  {show && error.phone && <div className="text-danger small mt-1">{error.phone}</div>}
                </div>

                {/* Password */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="password">Password</label>
                  <input
                    className={`form-control ${show && error.password ? "is-invalid" : ""}`}
                    id="password" type="password" name="password"
                    onChange={getInputData}
                    placeholder="Set Login Password"
                  />
                  {show && error.password && <div className="text-danger small mt-1">{error.password}</div>}
                </div>

                {/* DOB */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="dob">Date of Birth</label>
                  <input
                    className="form-control"
                    id="dob" type="date" name="dob"
                    onChange={getInputData}
                  />
                </div>

                {/* Establish Year */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="establishYear">Establish Year</label>
                  <input
                    className="form-control"
                    id="establishYear" type="number" name="establishYear"
                    onChange={getInputData}
                    placeholder="e.g. 1998"
                  />
                </div>

                {/* Accreditation */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="accreditation">Accreditation</label>
                  <input
                    className="form-control"
                    id="accreditation" type="text" name="accreditation"
                    onChange={getInputData}
                    placeholder="e.g. NABH, JCI"
                  />
                </div>

                {/* Emergency Contact */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="emergencyContact">Emergency Contact</label>
                  <input
                    className="form-control"
                    id="emergencyContact" type="text" name="emergencyContact"
                    onChange={getInputData}
                    placeholder="Emergency Contact Number"
                  />
                </div>

                {/* Address */}
                <div className="col-12">
                  <label className="form-label" htmlFor="address">Address</label>
                  <input
                    className="form-control"
                    id="address" type="text" name="address"
                    onChange={getInputData}
                    placeholder="Street Address"
                  />
                </div>

                {/* City */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="city">City</label>
                  <input
                    className="form-control"
                    id="city" type="text" name="city"
                    onChange={getInputData}
                    placeholder="City"
                  />
                </div>

                {/* State */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="state">State</label>
                  <input
                    className="form-control"
                    id="state" type="text" name="state"
                    onChange={getInputData}
                    placeholder="State"
                  />
                </div>

                {/* Pincode */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="pincode">Pincode</label>
                  <input
                    className="form-control"
                    id="pincode" type="number" name="pincode"
                    onChange={getInputData}
                    placeholder="Pincode"
                  />
                </div>

                {/* Departments */}
                <div className="col-12">
                  <label className="form-label">Departments</label>
                  <div className="border rounded p-2 d-flex flex-wrap gap-3" style={{ maxHeight: 160, overflowY: "auto" }}>
                    {DepartmentStateData?.filter((x) => x.active).map((item) => (
                      <div className="form-check" key={item._id}>
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`dept-${item._id}`}
                          checked={data.departments.includes(item._id)}
                          onChange={() => toggleDepartment(item._id)}
                        />
                        <label className="form-check-label" htmlFor={`dept-${item._id}`}>
                          {item.name}
                        </label>
                      </div>
                    ))}
                    {!DepartmentStateData?.length && (
                      <span className="text-muted small">No departments available.</span>
                    )}
                  </div>
                </div>

                {/* Image Upload (multiple) */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="pic">Upload Images</label>
                  <input
                    className={`form-control ${show && error.pic ? "is-invalid" : ""}`}
                    id="pic" type="file" name="pic"
                    accept="image/*" multiple
                    onChange={getPicData}
                  />
                  {show && error.pic && <div className="text-danger small mt-1">{error.pic}</div>}
                  {pics.length > 0 && (
                    <div className="d-flex flex-wrap gap-2 mt-2">
                      {pics.map((file, i) => (
                        <div key={i} className="position-relative" style={{ width: 64, height: 48 }}>
                          <img
                            src={URL.createObjectURL(file)}
                            alt={`preview-${i}`}
                            className="w-100 h-100 rounded border"
                            style={{ objectFit: "cover" }}
                          />
                          <button
                            type="button"
                            className="btn btn-sm btn-danger position-absolute top-0 end-0 p-0"
                            style={{ width: 18, height: 18, lineHeight: 1, fontSize: 11 }}
                            onClick={() => removePic(i)}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Status */}
                <div className="col-md-3">
                  <label className="form-label" htmlFor="active">Status</label>
                  <select
                    className="form-select"
                    id="active" name="active"
                    value={data.active ? "1" : "0"}
                    onChange={getInputData}
                  >
                    <option value="1">Active</option>
                    <option value="0">Inactive</option>
                  </select>
                </div>

              </div>

              <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                <Link className="btn btn-outline-secondary" to="/hospital">Cancel</Link>
                <button className="btn btn-primary" type="button" onClick={postSubmit}>
                  <i className="bi bi-check-circle" aria-hidden="true"></i>{" "}
                  Create Hospital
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