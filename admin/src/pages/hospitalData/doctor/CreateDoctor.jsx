import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import formValidator from "../../../FormValidators/formValidator";
import imageValidator from "../../../FormValidators/imageValidator";
import { createDoctor } from "../../../Redux/ActionCreators/DoctorActionCreators";
import { getSpecialization } from "../../../Redux/ActionCreators/SpecializationActionCreators";
import { getHospital } from "../../../Redux/ActionCreators/HospitalActionCreators";

const CONSULTATION_MODES = ["Offline", "Online Video", "Chat And Audio call"];

const checklist = [
  {
    dot: "bg-success",
    title: "Basic details",
    body: "Name, email, phone, and password are required to create the account.",
  },
  {
    dot: "bg-primary",
    title: "Specialization & consultation fees",
    body: "Add at least one consultation mode with its fee.",
  },
  {
    dot: "bg-warning",
    title: "Profile photo (optional)",
    body: "Upload a photo — helps patients recognize the doctor.",
  },
];

export default function CreateDoctor() {
  // Hospital is implied by the page the admin is on, not chosen from a
  // dropdown — the route param carries the hospital's own _id.
  const { _id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [data, setData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    dob: "",
    specialization: "",
    bio: "",
    qualification: "",
    experience: 0,
    address: "",
    city: "",
    state: "",
    pincode: "",
    active: true,
    pic: null,
  });

  const [consultationType, setConsultationType] = useState([
    { mode: "Offline", fees: 0 },
  ]);

  const [error, setError] = useState({
    name: "Name Field is Mandatory",
    email: "Email Field is Mandatory",
    phone: "Phone Field is Mandatory",
    password: "Password Field is Mandatory",
  });

  const [show, setShow] = useState(false);

  const SpecializationStateData = useSelector(
    (state) => state.SpecializationStateData,
  );
  const HospitalStateData = useSelector((state) => state.HospitalStateData);

  useEffect(() => {
    dispatch(getSpecialization());
  }, [SpecializationStateData.length]);
  useEffect(() => {
    dispatch(getHospital());
  }, [HospitalStateData.length]);

  // Just for display — the hospital itself is fixed by the URL, not editable here.
  const currentHospital = HospitalStateData?.find((h) => h._id === _id);

  function getInputData(e) {
    const name = e.target.name;
    const value = e.target.files ? e.target.files[0] : e.target.value;

    if (name !== "active" && name !== "pic") {
      setError((old) => ({
        ...old,
        [name]: formValidator(e),
      }));
    }
    if (name === "pic") {
      setError((old) => ({ ...old, pic: imageValidator(e) }));
    }

    setData((old) => ({
      ...old,
      [name]: name === "active" ? value === "1" : value,
    }));
  }

  function addConsultationType() {
    setConsultationType((old) => [...old, { mode: "Offline", fees: 0 }]);
  }

  function removeConsultationType(index) {
    setConsultationType((old) => old.filter((_, i) => i !== index));
  }

  function updateConsultationType(index, field, value) {
    setConsultationType((old) =>
      old.map((c, i) => (i === index ? { ...c, [field]: value } : c)),
    );
  }

  function postSubmit(e) {
    e.preventDefault();
    const errorItem = Object.values(error).find((x) => x !== "");
    if (errorItem || consultationType.length === 0) {
      setShow(true);
      return;
    }

    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("phone", data.phone);
    formData.append("password", data.password);
    formData.append("dob", data.dob);
    formData.append("specialization", data.specialization);
    // Hospital is fixed by the route, not a user selection.
    formData.append("hospital", _id);
    formData.append("bio", data.bio);
    formData.append("qualification", data.qualification);
    formData.append("experience", parseInt(data.experience) || 0);
    formData.append("address", data.address);
    formData.append("city", data.city);
    formData.append("state", data.state);
    formData.append("pincode", data.pincode);
    formData.append("active", data.active);
    // Sent as a JSON string — multipart/form-data can't carry nested
    // arrays/objects natively, and the backend controller already expects
    // and parses consultationType as a JSON string.
    formData.append("consultationType", JSON.stringify(consultationType));
    if (data.pic) formData.append("pic", data.pic);

    dispatch(createDoctor(formData));
    navigate(`/hospital/${_id}/doctor`);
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
                Create a new doctor for{" "}
                {currentHospital?.name ?? "this hospital"}.
              </p>
            </div>
          </div>
          <div className="heading-actions">
            <Link
              className="btn btn-outline-secondary btn-sm"
              to={`/hospital/${_id}/doctor`}
            >
              <i className="bi bi-arrow-left" aria-hidden="true"></i> Back to
              Doctors
            </Link>
          </div>
        </div>

        {show && (
          <div className="alert alert-danger alert-dismissible" role="alert">
            {Object.values(error).find((x) => x !== "") ||
              "Add at least one consultation type."}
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
                    <i className="bi bi-person-badge" aria-hidden="true"></i>
                    <span>Doctor Information</span>
                  </h2>
                  <p className="text-muted mb-0">
                    Fill in the details to create a new doctor.
                  </p>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label" htmlFor="name">
                    Full Name
                  </label>
                  <input
                    className={`form-control ${show && error.name ? "is-invalid" : ""}`}
                    id="name"
                    type="text"
                    name="name"
                    onChange={getInputData}
                    placeholder="Enter Doctor's Full Name"
                  />
                  {show && error.name && (
                    <div className="text-danger small mt-1">{error.name}</div>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label" htmlFor="dob">
                    Date of Birth
                  </label>
                  <input
                    className="form-control"
                    id="dob"
                    type="date"
                    name="dob"
                    onChange={getInputData}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label" htmlFor="email">
                    Email
                  </label>
                  <input
                    className={`form-control ${show && error.email ? "is-invalid" : ""}`}
                    id="email"
                    type="email"
                    name="email"
                    onChange={getInputData}
                    placeholder="Enter Email Address"
                  />
                  {show && error.email && (
                    <div className="text-danger small mt-1">
                      {error.email}
                    </div>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label" htmlFor="phone">
                    Phone
                  </label>
                  <input
                    className={`form-control ${show && error.phone ? "is-invalid" : ""}`}
                    id="phone"
                    type="text"
                    name="phone"
                    onChange={getInputData}
                    placeholder="Enter Phone Number"
                  />
                  {show && error.phone && (
                    <div className="text-danger small mt-1">
                      {error.phone}
                    </div>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label" htmlFor="password">
                    Password
                  </label>
                  <input
                    className={`form-control ${show && error.password ? "is-invalid" : ""}`}
                    id="password"
                    type="password"
                    name="password"
                    onChange={getInputData}
                    placeholder="Set a Login Password"
                  />
                  {show && error.password && (
                    <div className="text-danger small mt-1">
                      {error.password}
                    </div>
                  )}
                  <div className="form-text">
                    The doctor will be emailed this password to log in.
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label" htmlFor="specialization">
                    Specialization
                  </label>
                  <select
                    className="form-select"
                    id="specialization"
                    name="specialization"
                    onChange={getInputData}
                  >
                    <option value="">Select Specialization</option>
                    {SpecializationStateData?.filter((x) => x.active).map(
                      (item) => (
                        <option key={item._id} value={item._id}>
                          {item.name}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Hospital</label>
                  <input
                    className="form-control"
                    type="text"
                    value={currentHospital?.name ?? "Loading…"}
                    disabled
                    readOnly
                  />
                  <div className="form-text">
                    Doctor will be created under this hospital.
                  </div>
                </div>

                <div className="col-md-4">
                  <label className="form-label" htmlFor="qualification">
                    Qualification
                  </label>
                  <input
                    className="form-control"
                    id="qualification"
                    type="text"
                    name="qualification"
                    onChange={getInputData}
                    placeholder="e.g. MBBS, MD"
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label" htmlFor="experience">
                    Experience (Years)
                  </label>
                  <input
                    className="form-control"
                    id="experience"
                    type="number"
                    name="experience"
                    onChange={getInputData}
                    placeholder="Enter Years of Experience"
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label" htmlFor="active">
                    Status
                  </label>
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

                <div className="col-12">
                  <label className="form-label">Bio</label>
                  <textarea
                    className="form-control"
                    name="bio"
                    rows={3}
                    onChange={getInputData}
                    placeholder="Short professional bio"
                  />
                </div>

                <div className="col-12">
                  <label className="form-label d-block">
                    Consultation Types &amp; Fees
                  </label>
                  {consultationType.map((c, index) => (
                    <div
                      key={index}
                      className="d-flex align-items-center gap-2 mb-2 flex-wrap"
                    >
                      <select
                        className="form-select form-select-sm"
                        style={{ maxWidth: 200 }}
                        value={c.mode}
                        onChange={(e) =>
                          updateConsultationType(index, "mode", e.target.value)
                        }
                      >
                        {CONSULTATION_MODES.map((mode) => (
                          <option key={mode} value={mode}>
                            {mode}
                          </option>
                        ))}
                      </select>
                      <input
                        className="form-control form-control-sm"
                        style={{ maxWidth: 140 }}
                        type="number"
                        placeholder="Fees"
                        value={c.fees}
                        onChange={(e) =>
                          updateConsultationType(
                            index,
                            "fees",
                            e.target.value,
                          )
                        }
                      />
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeConsultationType(index)}
                        disabled={consultationType.length === 1}
                      >
                        <i className="bi bi-trash" aria-hidden="true"></i>
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={addConsultationType}
                  >
                    <i className="bi bi-plus" aria-hidden="true"></i> Add
                    Consultation Type
                  </button>
                </div>

                <div className="col-md-4">
                  <label className="form-label" htmlFor="address">
                    Address
                  </label>
                  <input
                    className="form-control"
                    id="address"
                    type="text"
                    name="address"
                    onChange={getInputData}
                    placeholder="Enter Address"
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label" htmlFor="city">
                    City
                  </label>
                  <input
                    className="form-control"
                    id="city"
                    type="text"
                    name="city"
                    onChange={getInputData}
                    placeholder="Enter City"
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label" htmlFor="state">
                    State
                  </label>
                  <input
                    className="form-control"
                    id="state"
                    type="text"
                    name="state"
                    onChange={getInputData}
                    placeholder="Enter State"
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label" htmlFor="pincode">
                    Pincode
                  </label>
                  <input
                    className="form-control"
                    id="pincode"
                    type="text"
                    name="pincode"
                    onChange={getInputData}
                    placeholder="Enter Pincode"
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label" htmlFor="pic">
                    Profile Photo (optional)
                  </label>
                  <input
                    className={`form-control ${show && error.pic ? "is-invalid" : ""}`}
                    id="pic"
                    type="file"
                    name="pic"
                    accept="image/*"
                    onChange={getInputData}
                  />
                  {show &&
                    error.pic &&
                    (typeof error.pic === "string" ? (
                      <div className="text-danger small mt-1">{error.pic}</div>
                    ) : (
                      error.pic.map((err, index) => (
                        <div key={index} className="text-danger small mt-1">
                          {err}
                        </div>
                      ))
                    ))}
                </div>
              </div>

              <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                <Link
                  className="btn btn-outline-secondary"
                  to={`/hospital/${_id}/doctor`}
                >
                  Cancel
                </Link>
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={postSubmit}
                >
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