import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import formValidator from "../../../FormValidators/formValidator";
import imageValidator from "../../../FormValidators/imageValidator";
import {
  updateDoctor,
  getDoctor,
} from "../../../Redux/ActionCreators/DoctorActionCreators";
import { getSpecialization } from "../../../Redux/ActionCreators/SpecializationActionCreators";
import { getHospital } from "../../../Redux/ActionCreators/HospitalActionCreators";

const CONSULTATION_MODES = ["Offline", "Online Video", "Chat And Audio call"];

const checklist = [
  {
    dot: "bg-success",
    title: "Review details",
    body: "Confirm specialization, hospital, and qualification are correct.",
  },
  {
    dot: "bg-primary",
    title: "Check consultation fees",
    body: "Update fees for each consultation mode as needed.",
  },
  {
    dot: "bg-warning",
    title: "Manage photo",
    body: "Replace the profile photo or remove it if outdated.",
  },
];

// hospital / specialization come back as populated objects ({ _id, name })
// or plain id strings depending on whether the API populated them.
function getRefId(field) {
  if (!field) return "";
  return typeof field === "object" ? field._id ?? "" : field;
}

export default function UpdateDoctor() {
  const { _doctorId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [oldPic, setOldPic] = useState("");
  const [removePic, setRemovePic] = useState(false);

  const [data, setData] = useState({
    _id: "",
    name: "",
    email: "",
    phone: "",
    dob: "",
    specialization: "",
    hospital: "",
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
    name: "",
    email: "",
    phone: "",
    pic: "",
  });

  const [show, setShow] = useState(false);

  const DoctorStateData = useSelector((state) => state.DoctorStateData);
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

  useEffect(() => {
    dispatch(getDoctor());
  }, []);

  useEffect(() => {
    const item = DoctorStateData?.find((x) => x._id === _doctorId);
    if (item) {
      setData({
        _id: item._id,
        name: item.name,
        email: item.email,
        phone: item.phone,
        dob: item.dob ?? "",
        specialization: getRefId(item.specialization),
        hospital: getRefId(item.hospital),
        bio: item.bio ?? "",
        qualification: item.qualification ?? "",
        experience: item.experience ?? 0,
        address: item.address ?? "",
        city: item.city ?? "",
        state: item.state ?? "",
        pincode: item.pincode ?? "",
        active: item.active,
        pic: null,
      });
      setOldPic(item.pic ?? "");
      setConsultationType(
        item.consultationType?.length
          ? item.consultationType
          : [{ mode: "Offline", fees: 0 }],
      );
    }
  }, [DoctorStateData, _doctorId]);

  function getInputData(e) {
    const name = e.target.name;
    const value = e.target.files ? e.target.files[0] : e.target.value;

    if (name === "pic") {
      setError((old) => ({ ...old, pic: imageValidator(e) }));
      setRemovePic(false);
    } else if (name !== "active") {
      setError((old) => ({ ...old, [name]: formValidator(e) }));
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

  function clearPic() {
    setOldPic("");
    setRemovePic(true);
  }

  function postSubmit(e) {
    e.preventDefault();
    const errorItem = Object.values(error).find((x) => x !== "");
    if (errorItem || consultationType.length === 0) {
      setShow(true);
      return;
    }

    const formData = new FormData();
    formData.append("_id", data._id);
    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("phone", data.phone);
    formData.append("dob", data.dob);
    formData.append("specialization", data.specialization);
    formData.append("hospital", data.hospital);
    formData.append("bio", data.bio);
    formData.append("qualification", data.qualification);
    formData.append("experience", parseInt(data.experience) || 0);
    formData.append("address", data.address);
    formData.append("city", data.city);
    formData.append("state", data.state);
    formData.append("pincode", data.pincode);
    formData.append("active", data.active);
    formData.append("consultationType", JSON.stringify(consultationType));
    if (removePic) formData.append("removePic", "true");
    if (data.pic) formData.append("pic", data.pic);

    dispatch(updateDoctor(formData));
    navigate("/doctor");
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
              <h1 className="h3 mb-1">Update Doctor</h1>
              <p className="text-muted mb-0">
                Edit specialization, hospital, fees, and status.
              </p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/doctor">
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
                    <i className="bi bi-pencil-square" aria-hidden="true"></i>
                    <span>Doctor Information</span>
                  </h2>
                  <p className="text-muted mb-0">
                    Update the details for this doctor.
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
                    value={data.name}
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
                    value={data.dob}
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
                    value={data.email}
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
                    value={data.phone}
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
                  <label className="form-label" htmlFor="specialization">
                    Specialization
                  </label>
                  <select
                    className="form-select"
                    id="specialization"
                    name="specialization"
                    value={data.specialization}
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
                  <label className="form-label" htmlFor="hospital">
                    Hospital
                  </label>
                  <select
                    className="form-select"
                    id="hospital"
                    name="hospital"
                    value={data.hospital}
                    onChange={getInputData}
                  >
                    <option value="">Select Hospital</option>
                    {HospitalStateData?.filter((x) => x.active).map(
                      (item) => (
                        <option key={item._id} value={item._id}>
                          {item.name}
                        </option>
                      ),
                    )}
                  </select>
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
                    value={data.qualification}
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
                    value={data.experience}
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
                    value={data.bio}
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
                    value={data.address}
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
                    value={data.city}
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
                    value={data.state}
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
                    value={data.pincode}
                    onChange={getInputData}
                    placeholder="Enter Pincode"
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label" htmlFor="pic">
                    Replace Profile Photo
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

                <div className="col-12">
                  <label className="form-label">
                    Current Photo
                    <span className="text-muted fw-normal ms-1">
                      (click ✕ to remove)
                    </span>
                  </label>
                  {oldPic ? (
                    <div
                      className="position-relative"
                      style={{ width: 96, height: 96 }}
                    >
                      <img
                        src={oldPic}
                        alt="doctor"
                        className="rounded border w-100 h-100"
                        style={{ objectFit: "cover" }}
                      />
                      <button
                        type="button"
                        onClick={clearPic}
                        className="position-absolute top-0 end-0 btn btn-sm btn-danger p-0 d-flex align-items-center justify-content-center"
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: "0 4px 0 4px",
                        }}
                        title="Remove photo"
                      >
                        <i className="bi bi-x" style={{ fontSize: "0.75rem" }}></i>
                      </button>
                    </div>
                  ) : (
                    <p className="text-muted small mb-0">
                      {data.pic
                        ? "New photo selected — will replace on save."
                        : "No profile photo set."}
                    </p>
                  )}
                </div>
              </div>

              <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                <Link className="btn btn-outline-secondary" to="/doctor">
                  Cancel
                </Link>
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={postSubmit}
                >
                  <i className="bi bi-check-circle" aria-hidden="true"></i>{" "}
                  Update Doctor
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