import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getDepartment } from "../../../Redux/ActionCreators/DepartmentActionCreators";
import { getDoctor } from "../../../Redux/ActionCreators/DoctorActionCreators";

export default function UpdateHospitalDepartment() {
  const { role, _id, _deptId } = useParams();
  const hospitalId = _id || localStorage.getItem("userid");
  const deptLinkId = _deptId || _id;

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

    async function loadData() {
      try {
        const res = await fetch(
          `${process.env.REACT_APP_BACKEND_SERVER}/api/hospitalDepartment/${deptLinkId}`,
          { headers: { Authorization: localStorage.getItem("token") || "" } }
        );
        const resJson = await res.json();
        if (resJson.data) {
          setData({
            hospital: resJson.data.hospital?._id || resJson.data.hospital || hospitalId,
            department: resJson.data.department?._id || resJson.data.department || "",
            headOfDepartment: resJson.data.headOfDepartment?._id || resJson.data.headOfDepartment || "",
            description: resJson.data.description || "",
            active: resJson.data.active !== undefined ? resJson.data.active : true,
          });
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadData();
  }, [dispatch, deptLinkId, hospitalId]);

  function getInputData(e) {
    const { name, value } = e.target;
    setData((old) => ({
      ...old,
      [name]: name === "active" ? value === "1" : value,
    }));
  }

  async function postSubmit(e) {
    e.preventDefault();
    try {
      const res = await fetch(
        `${process.env.REACT_APP_BACKEND_SERVER}/api/hospitalDepartment/${deptLinkId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: localStorage.getItem("token") || "",
          },
          body: JSON.stringify({
            ...data,
            headOfDepartment: data.headOfDepartment || null,
          }),
        }
      );
      const resData = await res.json();
      if (resData.result === "Done") {
        navigate(`/${role || "hospital"}/${hospitalId}/departments`);
      } else {
        setError({ form: resData.reason || "Failed to update" });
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
              <i className="bi bi-pencil-square" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Hospital Management</p>
              <h1 className="h3 mb-1">Update Hospital Department</h1>
              <p className="text-muted mb-0">Modify head doctor and department description.</p>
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

        {show && error.form && (
          <div className="alert alert-danger alert-dismissible animate-fade-in" role="alert">
            {error.form}
            <button type="button" className="btn-close" onClick={() => setShow(false)} aria-label="Close" />
          </div>
        )}

        <div className="panel animate-slide-up">
          <form onSubmit={postSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="department">
                  Department
                </label>
                <select
                  id="department"
                  name="department"
                  className="form-select bg-light"
                  value={data.department}
                  disabled
                >
                  <option value="">Select Department</option>
                  {(DepartmentStateData || []).map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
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
                <i className="bi bi-check-circle me-1"></i> Update Department
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
