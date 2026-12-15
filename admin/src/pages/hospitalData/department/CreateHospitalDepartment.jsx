import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getDepartment } from "../../../Redux/ActionCreators/DepartmentActionCreators";
import { getDoctor } from "../../../Redux/ActionCreators/DoctorActionCreators";

export default function CreateHospitalDepartment() {
  const { role, _id } = useParams();
  const hospitalId = _id || localStorage.getItem("userid");

  const [data, setData] = useState({
    hospital: hospitalId,
    department: "",
    headOfDepartment: "",
    description: "",
    active: true,
  });

  const [error, setError] = useState({});
  const [show, setShow] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const DepartmentStateData = useSelector((state) => state.DepartmentStateData);
  const DoctorStateData = useSelector((state) => state.DoctorStateData);

  useEffect(() => {
    dispatch(getDepartment());
    dispatch(getDoctor());
  }, [dispatch]);

  function getInputData(e) {
    const { name, value } = e.target;
    setData((old) => ({
      ...old,
      [name]: name === "active" ? value === "1" : value,
    }));
  }

  async function postSubmit(e) {
    e.preventDefault();
    if (!data.department) {
      setError({ department: "Please select a department" });
      setShow(true);
      return;
    }

    try {
      const res = await fetch(`${process.env.REACT_APP_BACKEND_SERVER}/api/hospitalDepartment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: localStorage.getItem("token") || "",
        },
        body: JSON.stringify({
          ...data,
          headOfDepartment: data.headOfDepartment || null,
        }),
      });
      const resData = await res.json();
      if (resData.result === "Done") {
        navigate(`/${role || "hospital"}/${hospitalId}/departments`);
      } else {
        setError({ form: resData.reason?.department || resData.reason || "Failed to create link" });
        setShow(true);
      }
    } catch (err) {
      setError({ form: "Internal server error" });
      setShow(true);
    }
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
              <p className="eyebrow mb-1">Hospital Management</p>
              <h1 className="h3 mb-1">Link Hospital Department</h1>
              <p className="text-muted mb-0">Associate clinical department with head doctor and facilities.</p>
            </div>
          </div>
          <div className="heading-actions">
            <Link
              className="btn btn-outline-secondary btn-sm"
              to={`/${role || "hospital"}/${hospitalId}/departments`}
            >
              <i className="bi bi-arrow-left me-1"></i> Back to Departments
            </Link>
          </div>
        </div>

        {show && (error.department || error.form) && (
          <div className="alert alert-danger alert-dismissible animate-fade-in" role="alert">
            {error.department || error.form}
            <button type="button" className="btn-close" onClick={() => setShow(false)} aria-label="Close" />
          </div>
        )}

        <div className="panel animate-slide-up">
          <form onSubmit={postSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="department">
                  Department <span className="text-danger">*</span>
                </label>
                <select
                  id="department"
                  name="department"
                  className={`form-select ${show && error.department ? "is-invalid" : ""}`}
                  value={data.department}
                  onChange={getInputData}
                >
                  <option value="">Select Department</option>
                  {(DepartmentStateData || []).map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
                {show && error.department && <div className="invalid-feedback">{error.department}</div>}
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="headOfDepartment">
                  Head of Department (Doctor)
                </label>
                <select
                  id="headOfDepartment"
                  name="headOfDepartment"
                  className="form-select"
                  value={data.headOfDepartment}
                  onChange={getInputData}
                >
                  <option value="">Select Doctor (Optional)</option>
                  {(DoctorStateData || []).map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      Dr. {doc.name} ({doc.specialization?.name || "Specialist"})
                    </option>
                  ))}
                </select>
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
                <label className="form-label" htmlFor="description">
                  Department Description & Services
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  className="form-control"
                  placeholder="Describe facilities, equipment, ICU wards, specialized care available..."
                  value={data.description}
                  onChange={getInputData}
                />
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
              <Link
                to={`/${role || "hospital"}/${hospitalId}/departments`}
                className="btn btn-outline-secondary"
              >
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-check-circle me-1"></i> Link Department
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
