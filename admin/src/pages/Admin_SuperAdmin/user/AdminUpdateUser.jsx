import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import formValidator from "../../../FormValidators/formValidator";
import imageValidator from "../../../FormValidators/imageValidator";
import { updateUser, getUser } from "../../../Redux/ActionCreators/UserActionCreators";

// Adjust to match the roles actually used in your app.
const ROLES = ["Buyer", "Admin", "Doctor", "Lab"];

function calcAge(dob) {
  if (!dob) return "";
  const birth = new Date(dob);
  if (isNaN(birth)) return "";
  const diff = Date.now() - birth.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}

function calcBmi(weight, height) {
  const w = parseFloat(weight);
  const h = parseFloat(height);
  if (!w || !h) return "";
  const meters = h / 100; // assumes height is entered in cm
  return (w / (meters * meters)).toFixed(1);
}

const checklist = [
  {
    dot: "bg-success",
    title: "Review details",
    body: "Confirm name, username, email, and phone are correct.",
  },
  {
    dot: "bg-primary",
    title: "Check health stats",
    body: "Update weight and height to keep BMI accurate.",
  },
  {
    dot: "bg-warning",
    title: "Update photo",
    body: "Replace the profile picture with a fresh one if needed.",
  },
];

export default function AdminUpdateUser() {
  const { _id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [data, setData] = useState({
    name: "",
    username: "",
    email: "",
    dob: "",
    age: "",
    weight: "",
    height: "",
    bmi: "",
    phone: "",
    password: "",   // only sent if the user chooses to change it
    role: ROLES[0],
    address: "",
    pin: "",
    city: "",
    state: "",
    pic: null,      // new file chosen by user (File object or null)
    active: true,
  });

  const [existingPic, setExistingPic] = useState(""); // current saved pic path

  const [error, setError] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
  });

  const [show, setShow] = useState(false);

  const UserStateData = useSelector((state) => state.UserStateData);

  useEffect(() => {
    dispatch(getUser());
    if (UserStateData.length) {
      const item = UserStateData.find((x) => x._id === _id);
      if (item) {
        setData({
          name: item.name ?? "",
          username: item.username ?? "",
          email: item.email ?? "",
          dob: item.dob ?? "",
          age: item.age ?? "",
          weight: item.weight ?? "",
          height: item.height ?? "",
          bmi: item.bmi ?? "",
          phone: item.phone ?? "",
          password: "",
          role: item.role ?? ROLES[0],
          address: item.address ?? "",
          pin: item.pin ?? "",
          city: item.city ?? "",
          state: item.state ?? "",
          pic: null,
          active: item.active ?? true,
        });
        setExistingPic(item.pic ?? "");
      }
    }
  }, [UserStateData.length]);

  function getInputData(e) {
    const name = e.target.name;
    const value = e.target.files ? e.target.files[0] : e.target.value;

    if (name !== "active" && name !== "password") {
      setError((old) => ({
        ...old,
        [name]: e.target.files ? imageValidator(e) : formValidator(e),
      }));
    }

    setData((old) => {
      const next = {
        ...old,
        [name]: name === "active" ? (value === "1" ? true : false) : value,
      };

      if (name === "dob") {
        next.age = calcAge(value);
      }
      if (name === "weight" || name === "height") {
        next.bmi = calcBmi(
          name === "weight" ? value : old.weight,
          name === "height" ? value : old.height
        );
      }
      return next;
    });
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
    formData.append("username", data.username);
    formData.append("email", data.email);
    formData.append("dob", data.dob);
    formData.append("age", data.age);
    formData.append("weight", data.weight);
    formData.append("height", data.height);
    formData.append("bmi", data.bmi);
    formData.append("phone", data.phone);
    formData.append("role", data.role);
    formData.append("address", data.address);
    formData.append("pin", data.pin);
    formData.append("city", data.city);
    formData.append("state", data.state);
    formData.append("active", data.active);
    // Keep existing pic path so backend knows what's already stored
    formData.append("existingPic", existingPic);
    // Only append new file if the user selected one
    if (data.pic) formData.append("pic", data.pic);
    // Only send password if the user chose to change it
    if (data.password) formData.append("password", data.password);

    dispatch(updateUser(formData));
    navigate("/user");
  }

  const previewSrc = data.pic ? URL.createObjectURL(data.pic) : existingPic;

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
              <h1 className="h3 mb-1">Update User</h1>
              <p className="text-muted mb-0">
                Edit contact, health, role, photo, and status.
              </p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/user">
              <i className="bi bi-arrow-left" aria-hidden="true"></i> Back to Users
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
                    <span>User Information</span>
                  </h2>
                  <p className="text-muted mb-0">Update the details for this user.</p>
                </div>
              </div>

              <div className="row g-3">

                {/* Name */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="name">Name</label>
                  <input
                    className={`form-control ${show && error.name ? "is-invalid" : ""}`}
                    id="name" type="text" name="name"
                    value={data.name} onChange={getInputData}
                    placeholder="Enter Full Name"
                  />
                  {show && error.name && <div className="text-danger small mt-1">{error.name}</div>}
                </div>

                {/* Username */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="username">Username</label>
                  <input
                    className={`form-control ${show && error.username ? "is-invalid" : ""}`}
                    id="username" type="text" name="username"
                    value={data.username} onChange={getInputData}
                    placeholder="Enter Username"
                  />
                  {show && error.username && <div className="text-danger small mt-1">{error.username}</div>}
                </div>

                {/* Email */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="email">Email</label>
                  <input
                    className={`form-control ${show && error.email ? "is-invalid" : ""}`}
                    id="email" type="email" name="email"
                    value={data.email} onChange={getInputData}
                    placeholder="Enter Email Address"
                  />
                  {show && error.email && <div className="text-danger small mt-1">{error.email}</div>}
                </div>

                {/* Phone */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="phone">Phone</label>
                  <input
                    className={`form-control ${show && error.phone ? "is-invalid" : ""}`}
                    id="phone" type="text" name="phone"
                    value={data.phone} onChange={getInputData}
                    placeholder="Enter Phone Number"
                  />
                  {show && error.phone && <div className="text-danger small mt-1">{error.phone}</div>}
                </div>

                {/* Password */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="password">
                    Password
                    <span className="text-muted fw-normal ms-1">(leave blank to keep current)</span>
                  </label>
                  <input
                    className="form-control"
                    id="password" type="password" name="password"
                    value={data.password} onChange={getInputData}
                    placeholder="Enter New Password"
                  />
                </div>

                {/* Role */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="role">Role</label>
                  <select
                    className="form-select" id="role" name="role"
                    value={data.role} onChange={getInputData}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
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

                {/* Age */}
                <div className="col-md-2">
                  <label className="form-label" htmlFor="age">Age</label>
                  <input
                    className="form-control"
                    id="age" type="number" name="age"
                    value={data.age} onChange={getInputData}
                    placeholder="Age"
                  />
                </div>

                {/* Weight */}
                <div className="col-md-3">
                  <label className="form-label" htmlFor="weight">Weight (kg)</label>
                  <input
                    className="form-control"
                    id="weight" type="number" name="weight"
                    value={data.weight} onChange={getInputData}
                    placeholder="Enter Weight"
                  />
                </div>

                {/* Height */}
                <div className="col-md-3">
                  <label className="form-label" htmlFor="height">Height (cm)</label>
                  <input
                    className="form-control"
                    id="height" type="number" name="height"
                    value={data.height} onChange={getInputData}
                    placeholder="Enter Height"
                  />
                </div>

                {/* BMI (read-only preview) */}
                <div className="col-md-3">
                  <label className="form-label">BMI</label>
                  <input
                    className="form-control bg-light"
                    type="text" readOnly
                    value={data.bmi || ""}
                    placeholder="Auto-calculated"
                  />
                  <div className="text-muted small mt-1">Calculated automatically</div>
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

                {/* Pin */}
                <div className="col-md-4">
                  <label className="form-label" htmlFor="pin">Pin Code</label>
                  <input
                    className="form-control"
                    id="pin" type="text" name="pin"
                    value={data.pin} onChange={getInputData}
                    placeholder="Enter Pin Code"
                  />
                </div>

                {/* Image Upload */}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="pic">
                    Replace Photo
                    <span className="text-muted fw-normal ms-1">(leave blank to keep current)</span>
                  </label>
                  <input
                    className="form-control"
                    id="pic" type="file" name="pic"
                    accept="image/*"
                    onChange={getInputData}
                  />
                </div>

                {/* Status */}
                <div className="col-md-3">
                  <label className="form-label" htmlFor="active">Status</label>
                  <select
                    className="form-select" id="active" name="active"
                    value={data.active ? "1" : "0"} onChange={getInputData}
                  >
                    <option value="1">Active</option>
                    <option value="0">Inactive</option>
                  </select>
                </div>

                {/* Current / Preview Image */}
                <div className="col-12">
                  <label className="form-label">
                    {data.pic ? "New Photo Preview" : "Current Photo"}
                  </label>
                  {previewSrc ? (
                    <div style={{ width: 100, height: 100 }}>
                      <img
                        src={previewSrc}
                        alt="user"
                        className="rounded-circle border w-100 h-100"
                        style={{ objectFit: "cover" }}
                      />
                    </div>
                  ) : (
                    <p className="text-muted small mb-0">No photo available.</p>
                  )}
                </div>

              </div>

              <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                <Link className="btn btn-outline-secondary" to="/user">Cancel</Link>
                <button className="btn btn-primary" type="button" onClick={postSubmit}>
                  <i className="bi bi-check-circle" aria-hidden="true"></i>{" "}
                  Update User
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