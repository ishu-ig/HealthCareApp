import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import formValidator from "../../../FormValidators/formValidator";
import { updateNurse, getNurse } from "../../../Redux/ActionCreators/NurseActionCreators";
import { getHospital } from "../../../Redux/ActionCreators/HospitalActionCreators";
import { getDepartment } from "../../../Redux/ActionCreators/DepartmentActionCreators";

const checklist = [
  {
    dot: "bg-success",
    title: "Review details",
    body: "Confirm name, email, phone, and hospital assignment are correct.",
  },
  {
    dot: "bg-primary",
    title: "Update departments",
    body: "Adjust department assignments as the nurse's role changes.",
  },
  {
    dot: "bg-warning",
    title: "Refresh professional info",
    body: "Keep experience, qualification, and fees up to date.",
  },
];

export default function AdminUpdateNurse() {
  const { _id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [data, setData] = useState({
    name: "",
    email: "",
    dob: "",
    phone: "",
    password: "",       // left blank unless the admin wants to reset it
    bio: "",
    qualification: "",
    experience: 0,
    hospital: "",
    departments: [],
    fees: 0,
    address: "",
    pincode: "",
    city: "",
    state: "",
    active: true,
  });

  const [error, setError] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [show, setShow] = useState(false);

  const NurseStateData = useSelector((state) => state.NurseStateData);
  const HospitalStateData = useSelector((state) => state.HospitalStateData);
  const DepartmentStateData = useSelector((state) => state.DepartmentStateData);

  useEffect(() => { dispatch(getHospital()); }, [HospitalStateData.length]);
  useEffect(() => { dispatch(getDepartment()); }, [DepartmentStateData.length]);

  useEffect(() => {
    dispatch(getNurse());
    if (NurseStateData.length) {
      const item = NurseStateData.find((x) => x._id === _id);
      if (item) {
        setData({
          name:          item.name ?? "",
          email:         item.email ?? "",
          dob:           item.dob ?? "",
          phone:         item.phone ?? "",
          password:      "",
          bio:           item.bio ?? "",
          qualification: item.qualification ?? "",
          experience:    item.experience ?? 0,
          hospital:      typeof item.hospital === "object" ? item.hospital?._id : item.hospital ?? "",
          departments:   Array.isArray(item.departments)
            ? item.departments.map((d) => (typeof d === "object" ? d._id : d))
            : [],
          fees:          item.fees ?? 0,
          address:       item.address ?? "",
          pincode:       item.pincode ?? "",
          city:          item.city ?? "",
          state:         item.state ?? "",
          active:        item.active ?? true,
        });
      }
    }
  }, [NurseStateData.length]);

  function getInputData(e) {
    const name = e.target.name;
    const value = e.target.value;

    if (name === "name" || name === "email" || name === "phone") {
      setError((old) => ({
        ...old,
        [name]: formValidator(e),
      }));
    }

    setData((old) => ({
      ...old,
      [name]: name === "active" ? (value === "1" ? true : false) : value,
    }));
  }

  function getDepartmentSelection(e) {
    const selected = Array.from(e.target.selectedOptions).map((opt) => opt.value);
    setData((old) => ({ ...old, departments: selected }));
  }

  function postSubmit(e) {
    e.preventDefault();
    const errorItem = Object.values(error).find((x) => x !== "");
    if (errorItem) {
      setShow(true);
      return;
    }

    const formData = new FormData();
    formData.append("_id", data._id ?? _id);
    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("dob", data.dob);
    formData.append("phone", data.phone);
    // Only send a new password if the admin actually typed one
    if (data.password) formData.append("password", data.password);
    formData.append("bio", data.bio);
    formData.append("qualification", data.qualification);
    formData.append("experience", parseInt(data.experience) || 0);
    formData.append("hospital", data.hospital);
    data.departments.forEach((d) => formData.append("departments[]", d));
    formData.append("fees", parseInt(data.fees) || 0);
    formData.append("address", data.address);
    formData.append("pincode", data.pincode);
    formData.append("city", data.city);
    formData.append("state", data.state);
    formData.append("active", data.active);

    dispatch(updateNurse(formData));
    navigate("/nurse");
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
              <p className="eyebrow mb-1">Management</p>
              <h1 className="h3 mb-1">Update Nurse</h1>
              <p className="text-muted mb-0">
                Edit contact details, hospital, departments, and status.
              </p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/nurse">
              <i className="bi bi-arrow-left" aria-hidden="true"></i> Back to Nurses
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
                    <i className="bi bi-pencil-square" aria-hidden="true"></i>
                    <span>Nurse Information</span>
                  </h2>
                  <p className="text-muted mb-0">Update the details for this nurse.</p>
                </div>
              </div>

              <div className="row g-3">

                {/* Name */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="name">Full Name</label>
                  <input
                    className={`form-control ${show && error.name ? "is-invalid" : ""}`}
                    id="name" type="text" name="name"
                    value={data.name} onChange={getInputData}
                    placeholder="Enter Full Name"
                  />
                  {show && error.name && <div className="text-danger small mt-1">{error.name}</div>}
                </div>

                {/* Email */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="email">Email Address</label>
                  <input
                    className={`form-control ${show && error.email ? "is-invalid" : ""}`}
                    id="email" type="email" name="email"
                    value={data.email} onChange={getInputData}
                    placeholder="Enter Email Address"
                  />
                  {show && error.email && <div className="text-danger small mt-1">{error.email}</div>}
                </div>

                {/* Phone */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="phone">Phone Number</label>
                  <input
                    className={`form-control ${show && error.phone ? "is-invalid" : ""}`}
                    id="phone" type="text" name="phone"
                    value={data.phone} onChange={getInputData}
                    placeholder="Enter Phone Number"
                  />
                  {show && error.phone && <div className="text-danger small mt-1">{error.phone}</div>}
                </div>

                {/* DOB */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="dob">Date of Birth</label>
                  <input
                    className="form-control"
                    id="dob" type="date" name="dob"
                    value={data.dob} onChange={getInputData}
                  />
                </div>

                {/* Password */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="password">
                    Password <span className="text-muted fw-normal">(leave blank to keep current)</span>
                  </label>
                  <input
                    className="form-control"
                    id="password" type="password" name="password"
                    value={data.password} onChange={getInputData}
                    placeholder="Enter New Password"
                  />
                </div>

                {/* Hospital */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="hospital">Hospital</label>
                  <select
                    className="form-select" id="hospital" name="hospital"
                    value={data.hospital} onChange={getInputData}
                  >
                    {HospitalStateData?.filter((x) => x.active).map((item) => (
                      <option key={item._id} value={item._id}>{item.name}</option>
                    ))}
                  </select>
                </div>

                {/* Departments (multi-select) */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="departments">
                    Departments <span className="text-muted small fw-normal">(ctrl/cmd + click for multiple)</span>
                  </label>
                  <select
                    className="form-select"
                    id="departments"
                    name="departments"
                    multiple
                    value={data.departments}
                    onChange={getDepartmentSelection}
                  >
                    {DepartmentStateData?.filter((x) => x.active).map((item) => (
                      <option key={item._id} value={item._id}>{item.name}</option>
                    ))}
                  </select>
                </div>

                {/* Qualification */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="qualification">Qualification</label>
                  <input
                    className="form-control"
                    id="qualification" type="text" name="qualification"
                    value={data.qualification} onChange={getInputData}
                    placeholder="e.g. B.Sc Nursing"
                  />
                </div>

                {/* Experience */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="experience">Experience (Years)</label>
                  <input
                    className="form-control"
                    id="experience" type="number" name="experience"
                    value={data.experience} onChange={getInputData}
                    placeholder="Enter Experience"
                  />
                </div>

                {/* Fees */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="fees">Fees (₹)</label>
                  <input
                    className="form-control"
                    id="fees" type="number" name="fees"
                    value={data.fees} onChange={getInputData}
                    placeholder="Enter Fees"
                  />
                </div>

                {/* Bio */}
                <div className="col-12">
                  <label className="form-label" htmlFor="bio">Bio</label>
                  <textarea
                    className="form-control"
                    id="bio" name="bio" rows="3"
                    value={data.bio} onChange={getInputData}
                    placeholder="Short professional bio"
                  />
                </div>

                {/* Address */}
                <div className="col-12">
                  <label className="form-label" htmlFor="address">Address</label>
                  <input
                    className="form-control"
                    id="address" type="text" name="address"
                    value={data.address} onChange={getInputData}
                    placeholder="Enter Address"
                  />
                </div>

                {/* City */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="city">City</label>
                  <input
                    className="form-control"
                    id="city" type="text" name="city"
                    value={data.city} onChange={getInputData}
                    placeholder="Enter City"
                  />
                </div>

                {/* State */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="state">State</label>
                  <input
                    className="form-control"
                    id="state" type="text" name="state"
                    value={data.state} onChange={getInputData}
                    placeholder="Enter State"
                  />
                </div>

                {/* Pincode */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="pincode">Pincode</label>
                  <input
                    className="form-control"
                    id="pincode" type="text" name="pincode"
                    value={data.pincode} onChange={getInputData}
                    placeholder="Enter Pincode"
                  />
                </div>

                {/* Status */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="active">Status</label>
                  <select
                    className="form-select" id="active" name="active"
                    value={data.active ? "1" : "0"} onChange={getInputData}
                  >
                    <option value="1">Active</option>
                    <option value="0">Inactive</option>
                  </select>
                </div>

              </div>

              <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                <Link className="btn btn-outline-secondary" to="/nurse">Cancel</Link>
                <button className="btn btn-primary" type="button" onClick={postSubmit}>
                  <i className="bi bi-check-circle" aria-hidden="true"></i>{" "}
                  Update Nurse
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