import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import formValidator from "../../../FormValidators/formValidator";
import { createDoctor } from "../../../Redux/ActionCreators/DoctorActionCreators";
import { getSpecialization } from "../../../Redux/ActionCreators/SpecializationActionCreators";
import { getHospital } from "../../../Redux/ActionCreators/HospitalActionCreators";

const checklist = [
  {
    dot: "bg-success",
    title: "Personal details",
    body: "Add name, contact info, and a secure password for the doctor's login.",
  },
  {
    dot: "bg-primary",
    title: "Address",
    body: "Add the doctor's address, city, state, and pincode.",
  },
  {
    dot: "bg-warning",
    title: "Consultancy fees",
    body: "Add one or more consultation modes, each with its own fee.",
  },
];

const CONSULTATION_MODES = ["Offline", "Online Video", "Chat And Audio call"];

export default function AdminCreateDoctor() {
  const [data, setData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    dob: "",
    specialization: "",
    hospital: "",
    qualification: "",
    experience: 0,
    bio: "",
    address: "",
    pincode: "",
    city: "",
    state: "",
    active: true,
  });

  const [consultationType, setConsultationType] = useState([
    { mode: "Offline", fees: 0 },
  ]);

  const [error, setError] = useState({
    name: "Name Field is Mandatory",
    email: "Email Field is Mandatory",
    phone: "Phone Field is Mandatory",
    password: "Password Field is Mandatory",
    confirmPassword: "Confirm Password Field is Mandatory",
  });

  const [show, setShow] = useState(false);
  const navigate = useNavigate();

  const SpecializationStateData = useSelector((state) => state.SpecializationStateData);
  const HospitalStateData = useSelector((state) => state.HospitalStateData);
  const dispatch = useDispatch();

  useEffect(() => { dispatch(getSpecialization()); }, [SpecializationStateData.length]);
  useEffect(() => { dispatch(getHospital()); }, [HospitalStateData.length]);

  function getInputData(e) {
    const name = e.target.name;
    const value = e.target.value;

    if (name !== "active") {
      setError((old) => ({
        ...old,
        [name]: formValidator(e),
      }));
    }

    setData((old) => {
      const updated = {
        ...old,
        [name]: name === "active" ? (value === "1" ? true : false) : value,
      };

      // Keep confirmPassword's error in sync whenever either password
      // field changes, since its validity depends on both.
      if (name === "password" || name === "confirmPassword") {
        setError((oldErr) => ({
          ...oldErr,
          confirmPassword:
            updated.confirmPassword && updated.confirmPassword !== updated.password
              ? "Passwords do not match"
              : updated.confirmPassword
                ? ""
                : "Confirm Password Field is Mandatory",
        }));
      }

      return updated;
    });
  }

  function updateConsultation(index, field, value) {
    setConsultationType((old) =>
      old.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  }

  function addConsultationRow() {
    setConsultationType((old) => [...old, { mode: "Offline" }]);
  }

  function removeConsultationRow(index) {
    setConsultationType((old) => old.filter((_, i) => i !== index));
  }

  function postSubmit(e) {
    e.preventDefault();

    if (data.password !== data.confirmPassword) {
      setError((old) => ({ ...old, confirmPassword: "Passwords do not match" }));
      setShow(true);
      return;
    }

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
    formData.append("specialization", data.specialization ? data.specialization : SpecializationStateData[0]?._id);
    formData.append("hospital", data.hospital ? data.hospital : HospitalStateData[0]?._id);
    formData.append("qualification", data.qualification);
    formData.append("experience", parseInt(data.experience) || 0);
    formData.append("bio", data.bio);
    formData.append("consultationType", JSON.stringify(consultationType));
    formData.append("address", data.address);
    formData.append("pincode", data.pincode);
    formData.append("city", data.city);
    formData.append("state", data.state);
    formData.append("active", data.active);

    dispatch(createDoctor(formData));
    navigate("/doctor");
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
              <h1 className="h3 mb-1">Add Doctor</h1>
              <p className="text-muted mb-0">
                Create a new doctor with hospital, specialization, and consultation fees.
              </p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/doctor">
              <i className="bi bi-arrow-left" aria-hidden="true"></i> Back to Doctors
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

            {/* ── Section 1: Personal Details ───────────────────────────── */}
            <div className="panel mb-3">
              <div className="panel-header">
                <div>
                  <h2 className="h5 mb-1 section-title">
                    <i className="bi bi-person-badge" aria-hidden="true"></i>
                    <span>Personal Details</span>
                  </h2>
                  <p className="text-muted mb-0">
                    Basic info, login credentials, hospital & specialization.
                  </p>
                </div>
              </div>

              <div className="row g-3">

                {/* Name */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="name">Name</label>
                  <input
                    className={`form-control ${show && error.name ? "is-invalid" : ""}`}
                    id="name"
                    type="text"
                    name="name"
                    onChange={getInputData}
                    placeholder="Enter Full Name"
                  />
                  {show && error.name && (
                    <div className="text-danger small mt-1">{error.name}</div>
                  )}
                </div>

                {/* Email */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="email">Email</label>
                  <input
                    className={`form-control ${show && error.email ? "is-invalid" : ""}`}
                    id="email"
                    type="email"
                    name="email"
                    onChange={getInputData}
                    placeholder="Enter Email Address"
                  />
                  {show && error.email && (
                    <div className="text-danger small mt-1">{error.email}</div>
                  )}
                </div>

                {/* Phone */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="phone">Phone</label>
                  <input
                    className={`form-control ${show && error.phone ? "is-invalid" : ""}`}
                    id="phone"
                    type="text"
                    name="phone"
                    onChange={getInputData}
                    placeholder="Enter Phone Number"
                  />
                  {show && error.phone && (
                    <div className="text-danger small mt-1">{error.phone}</div>
                  )}
                </div>

                {/* DOB */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="dob">Date of Birth</label>
                  <input
                    className="form-control"
                    id="dob"
                    type="date"
                    name="dob"
                    onChange={getInputData}
                  />
                </div>

                {/* Password */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="password">Password</label>
                  <input
                    className={`form-control ${show && error.password ? "is-invalid" : ""}`}
                    id="password"
                    type="password"
                    name="password"
                    autoComplete="new-password"
                    onChange={getInputData}
                    placeholder="Enter Password"
                  />
                  {show && error.password && (
                    <div className="text-danger small mt-1">{error.password}</div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
                  <input
                    className={`form-control ${show && error.confirmPassword ? "is-invalid" : ""}`}
                    id="confirmPassword"
                    type="password"
                    name="confirmPassword"
                    autoComplete="new-password"
                    onChange={getInputData}
                    placeholder="Re-enter Password"
                  />
                  {show && error.confirmPassword && (
                    <div className="text-danger small mt-1">{error.confirmPassword}</div>
                  )}
                </div>

                {/* Specialization */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="specialization">Specialization</label>
                  <select
                    className="form-select"
                    id="specialization"
                    name="specialization"
                    onChange={getInputData}
                  >
                    {SpecializationStateData?.filter((x) => x.active).map((item) => (
                      <option key={item._id} value={item._id}>{item.name}</option>
                    ))}
                  </select>
                </div>

                {/* Hospital */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="hospital">Hospital</label>
                  <select
                    className="form-select"
                    id="hospital"
                    name="hospital"
                    onChange={getInputData}
                  >
                    {HospitalStateData?.filter((x) => x.active).map((item) => (
                      <option key={item._id} value={item._id}>{item.name}</option>
                    ))}
                  </select>
                </div>

                {/* Qualification */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="qualification">Qualification</label>
                  <input
                    className="form-control"
                    id="qualification"
                    type="text"
                    name="qualification"
                    onChange={getInputData}
                    placeholder="e.g. MBBS, MD (Cardiology)"
                  />
                </div>

                {/* Experience */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="experience">Experience (years)</label>
                  <input
                    className="form-control"
                    id="experience"
                    type="number"
                    name="experience"
                    onChange={getInputData}
                    placeholder="0"
                  />
                </div>

                {/* Bio */}
                <div className="col-12">
                  <label className="form-label" htmlFor="bio">Bio</label>
                  <textarea
                    className="form-control"
                    id="bio"
                    name="bio"
                    rows={4}
                    onChange={getInputData}
                    placeholder="Short professional bio"
                  />
                </div>

                {/* Status */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="active">Status</label>
                  <select
                    className="form-select"
                    id="active"
                    name="active"
                    value={data.active ? "1" : "0"}
                    onChange={getInputData}
                  >
                    <option value="1">Active</option>
                    <option value="0">Inactive</option>
                  </select>
                </div>

              </div>
            </div>

            {/* ── Section 2: Address ────────────────────────────────────── */}
            <div className="panel mb-3">
              <div className="panel-header">
                <div>
                  <h2 className="h5 mb-1 section-title">
                    <i className="bi bi-geo-alt" aria-hidden="true"></i>
                    <span>Address</span>
                  </h2>
                  <p className="text-muted mb-0">
                    Where the doctor is located.
                  </p>
                </div>
              </div>

              <div className="row g-3">

                {/* Address */}
                <div className="col-12">
                  <label className="form-label" htmlFor="address">Address</label>
                  <input
                    className="form-control"
                    id="address"
                    type="text"
                    name="address"
                    onChange={getInputData}
                    placeholder="Enter Address"
                  />
                </div>

                {/* City */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="city">City</label>
                  <input
                    className="form-control"
                    id="city"
                    type="text"
                    name="city"
                    onChange={getInputData}
                    placeholder="Enter City"
                  />
                </div>

                {/* State */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="state">State</label>
                  <input
                    className="form-control"
                    id="state"
                    type="text"
                    name="state"
                    onChange={getInputData}
                    placeholder="Enter State"
                  />
                </div>

                {/* Pincode */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="pincode">Pincode</label>
                  <input
                    className="form-control"
                    id="pincode"
                    type="number"
                    name="pincode"
                    onChange={getInputData}
                    placeholder="Enter Pincode"
                  />
                </div>

              </div>
            </div>

            {/* ── Section 3: Consultancy Fees ───────────────────────────── */}
            <div className="panel mb-3">
              <div className="panel-header">
                <div>
                  <h2 className="h5 mb-1 section-title">
                    <i className="bi bi-cash-coin" aria-hidden="true"></i>
                    <span>Consultancy Fees</span>
                  </h2>
                  <p className="text-muted mb-0">
                    Add one or more consultation modes, each with its own fee.
                  </p>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-12">
                  <div className="d-flex flex-column gap-2">
                    {consultationType.map((row, index) => (
                      <div className="row g-2 align-items-center" key={index}>
                        <div className="col-5">
                          <select
                            className="form-select"
                            value={row.mode}
                            onChange={(e) => updateConsultation(index, "mode", e.target.value)}
                          >
                            {CONSULTATION_MODES.map((mode) => (
                              <option key={mode} value={mode}>{mode}</option>
                            ))}
                          </select>
                        </div>
                        <div className="col-5">
                          <input
                            className="form-control"
                            type="number"
                            onChange={(e) => updateConsultation(index, "fees", parseInt(e.target.value) || 0)}
                            placeholder="Fees (₹)"
                          />
                        </div>
                        <div className="col-2">
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm w-100"
                            onClick={() => removeConsultationRow(index)}
                            disabled={consultationType.length === 1}
                          >
                            <i className="bi bi-trash3" aria-hidden="true"></i>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm mt-2"
                    onClick={addConsultationRow}
                  >
                    <i className="bi bi-plus-lg" aria-hidden="true"></i> Add Consultation Type
                  </button>
                </div>
              </div>

              <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                <Link className="btn btn-outline-secondary" to="/doctor">Cancel</Link>
                <button className="btn btn-primary" type="button" onClick={postSubmit}>
                  <i className="bi bi-check-circle" aria-hidden="true"></i>{" "}
                  Create Doctor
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