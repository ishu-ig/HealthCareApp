import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import formValidator from "../../../FormValidators/formValidator";
import imageValidator from "../../../FormValidators/imageValidator";
import { createNurse } from "../../../Redux/ActionCreators/NurseActionCreators";
import { getDepartment } from "../../../Redux/ActionCreators/DepartmentActionCreators";
import { getHospital } from "../../../Redux/ActionCreators/HospitalActionCreators";

const checklist = [
  {
    dot: "bg-success",
    title: "Basic details",
    body: "Name, email, phone, and password are required to create the account.",
  },
  {
    dot: "bg-primary",
    title: "Departments & fees",
    body: "Assign the departments this nurse supports and set their fee.",
  },
  {
    dot: "bg-warning",
    title: "Profile photo (optional)",
    body: "Upload a photo — helps patients recognize the nurse.",
  },
];

export default function CreateNurse() {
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
    bio: "",
    qualification: "",
    experience: 0,
    fees: 0,
    address: "",
    city: "",
    state: "",
    pincode: "",
    active: true,
    pic: null,
  });

  const [departments, setDepartments] = useState([]);

  const [error, setError] = useState({
    name: "Name Field is Mandatory",
    email: "Email Field is Mandatory",
    phone: "Phone Field is Mandatory",
    password: "Password Field is Mandatory",
  });

  const [show, setShow] = useState(false);

  const DepartmentStateData = useSelector((state) => state.DepartmentStateData);
  const HospitalStateData = useSelector((state) => state.HospitalStateData);

  useEffect(() => {
    dispatch(getDepartment());
  }, [DepartmentStateData.length]);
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

  function toggleDepartment(deptId) {
    setDepartments((old) =>
      old.includes(deptId)
        ? old.filter((d) => d !== deptId)
        : [...old, deptId],
    );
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
    // Hospital is fixed by the route, not a user selection.
    formData.append("hospital", _id);
    formData.append("bio", data.bio);
    formData.append("qualification", data.qualification);
    formData.append("experience", parseInt(data.experience) || 0);
    formData.append("fees", parseInt(data.fees) || 0);
    formData.append("address", data.address);
    formData.append("city", data.city);
    formData.append("state", data.state);
    formData.append("pincode", data.pincode);
    formData.append("active", data.active);
    // Sent as a JSON string — multipart/form-data can't carry nested
    // arrays natively; the backend controller parses it back into an array
    // of Department ObjectIds.
    formData.append("departments", JSON.stringify(departments));
    if (data.pic) formData.append("pic", data.pic);

    dispatch(createNurse(formData));
    navigate(`/${localStorage.getItem("role")}/${_id}/hospitalNurse`);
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
              <h1 className="h3 mb-1">Add Nurse</h1>
              <p className="text-muted mb-0">
                Create a new nurse for {currentHospital?.name ?? "this hospital"}.
              </p>
            </div>
          </div>
          <div className="heading-actions">
            <Link
              className="btn btn-outline-secondary btn-sm"
              to={`/${localStorage.getItem("role")}/${_id}/hospitalNurse`}
            >
              <i className="bi bi-arrow-left" aria-hidden="true"></i> Back to
              Nurses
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
                    <i className="bi bi-person-badge" aria-hidden="true"></i>
                    <span>Nurse Information</span>
                  </h2>
                  <p className="text-muted mb-0">
                    Fill in the details to create a new nurse.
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
                    placeholder="Enter Nurse's Full Name"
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
                    The nurse will be emailed this password to log in.
                  </div>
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
                    Nurse will be created under this hospital.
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
                    placeholder="e.g. GNM, B.Sc Nursing"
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
                  <label className="form-label" htmlFor="fees">
                    Fees
                  </label>
                  <input
                    className="form-control"
                    id="fees"
                    type="number"
                    name="fees"
                    onChange={getInputData}
                    placeholder="Enter Fees"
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
                  <label className="form-label d-block">Departments</label>
                  <div className="d-flex flex-wrap gap-2">
                    {DepartmentStateData?.filter((d) => d.active).map((dept) => (
                      <div key={dept._id} className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`dept-${dept._id}`}
                          checked={departments.includes(dept._id)}
                          onChange={() => toggleDepartment(dept._id)}
                        />
                        <label
                          className="form-check-label"
                          htmlFor={`dept-${dept._id}`}
                        >
                          {dept.name}
                        </label>
                      </div>
                    ))}
                    {!DepartmentStateData?.length && (
                      <p className="text-muted small mb-0">
                        No departments available.
                      </p>
                    )}
                  </div>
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
                  to={`/${localStorage.getItem("role")}/${_id}/hospitalNurse`}
                >
                  Cancel
                </Link>
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={postSubmit}
                >
                  <i className="bi bi-check-circle" aria-hidden="true"></i>{" "}
                  Create Nurse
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