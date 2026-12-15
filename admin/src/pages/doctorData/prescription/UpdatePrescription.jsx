import React, { useEffect, useState, useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import formValidator from "../../../FormValidators/formValidator";
import {
  updatePrescription,
  getPrescription,
} from "../../../Redux/ActionCreators/PrescriptionActionCreators";
import { getDoctorAppointment } from "../../../Redux/ActionCreators/DoctorAppointmentActionCreators";
import { getDoctor } from "../../../Redux/ActionCreators/DoctorActionCreators";
import { getUser } from "../../../Redux/ActionCreators/UserActionCreators";
import { getHospital } from "../../../Redux/ActionCreators/HospitalActionCreators";
import { getMedicine } from "../../../Redux/ActionCreators/MedicineActionCreators";

const timingOptions = [
  "Before Breakfast",
  "After Breakfast",
  "Before Lunch",
  "After Lunch",
  "Before Dinner",
  "After Dinner",
  "Morning",
  "Afternoon",
  "Evening",
  "Night",
  "Anytime",
];

const statusOptions = ["Active", "Completed", "Cancelled"];

const idOf = (v) => (typeof v === "object" && v !== null ? v._id : v);

const withUid = (m) => ({
  uid: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  medicineType: m.medicineType ?? "Website",
  medicine: idOf(m.medicine) ?? "",
  medicineName: m.medicineName ?? "",
  dosage: m.dosage ?? "",
  frequency: m.frequency ?? "Once daily",
  duration: m.duration ?? "5 Days",
  timing: m.timing ?? "After Meals",
  quantity: m.quantity ?? 1,
  instructions: m.instructions ?? "",
});

const emptyMedicine = () => withUid({});

const toDateInputValue = (d) => {
  if (!d) return "";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};

export default function UpdatePrescription() {
  const { _prescriptionId, _id } = useParams();
  const targetId = _prescriptionId || _id;

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const role = localStorage.getItem("role") || "doctor";
  const uid = localStorage.getItem("userid") || "";

  const [data, setData] = useState({
    appointment: "",
    doctor: "",
    patient: "",
    hospital: "",
    diagnosis: "",
    symptoms: "",
    notes: "",
    followUpDate: "",
    followUpNotes: "",
    status: "Active",
  });

  const [medicines, setMedicines] = useState([emptyMedicine()]);
  const [error, setError] = useState({
    appointment: "",
    doctor: "",
    patient: "",
    diagnosis: "",
  });
  const [show, setShow] = useState(false);

  const PrescriptionStateData = useSelector((state) => state.PrescriptionStateData);
  const DoctorAppointmentStateData = useSelector((state) => state.DoctorAppointmentStateData);
  const DoctorStateData = useSelector((state) => state.DoctorStateData);
  const UserStateData = useSelector((state) => state.UserStateData);
  const HospitalStateData = useSelector((state) => state.HospitalStateData);
  const MedicineStateData = useSelector((state) => state.MedicineStateData);

  const doctorList = useMemo(() => {
    if (Array.isArray(DoctorStateData)) return DoctorStateData.filter(Boolean);
    if (DoctorStateData && typeof DoctorStateData === "object" && DoctorStateData._id) return [DoctorStateData];
    return [];
  }, [DoctorStateData]);

  const patientList = useMemo(() => {
    if (Array.isArray(UserStateData)) return UserStateData.filter(Boolean);
    if (UserStateData && typeof UserStateData === "object" && UserStateData._id) return [UserStateData];
    return [];
  }, [UserStateData]);

  const appointmentList = useMemo(() => {
    if (Array.isArray(DoctorAppointmentStateData)) return DoctorAppointmentStateData.filter(Boolean);
    if (DoctorAppointmentStateData && typeof DoctorAppointmentStateData === "object" && DoctorAppointmentStateData._id) return [DoctorAppointmentStateData];
    return [];
  }, [DoctorAppointmentStateData]);

  const hospitalList = useMemo(() => {
    if (Array.isArray(HospitalStateData)) return HospitalStateData.filter(Boolean);
    if (HospitalStateData && typeof HospitalStateData === "object" && HospitalStateData._id) return [HospitalStateData];
    return [];
  }, [HospitalStateData]);

  const medicineList = useMemo(() => {
    if (Array.isArray(MedicineStateData)) return MedicineStateData.filter(Boolean);
    if (MedicineStateData && typeof MedicineStateData === "object" && MedicineStateData._id) return [MedicineStateData];
    return [];
  }, [MedicineStateData]);

  useEffect(() => { dispatch(getDoctorAppointment()); }, [dispatch]);
  useEffect(() => { dispatch(getDoctor()); }, [dispatch]);
  useEffect(() => { dispatch(getUser()); }, [dispatch]);
  useEffect(() => { dispatch(getHospital()); }, [dispatch]);
  useEffect(() => { dispatch(getMedicine()); }, [dispatch]);
  useEffect(() => { dispatch(getPrescription()); }, [dispatch]);

  // Load existing prescription data
  useEffect(() => {
    if (PrescriptionStateData?.length && targetId) {
      const item = PrescriptionStateData.find((x) => x && x._id === targetId);
      if (item) {
        setData({
          appointment: idOf(item.appointment) ?? "",
          doctor: idOf(item.doctor) ?? "",
          patient: idOf(item.patient) ?? "",
          hospital: idOf(item.hospital) ?? "",
          diagnosis: item.diagnosis ?? "",
          symptoms: item.symptoms ?? "",
          notes: item.notes ?? "",
          followUpDate: toDateInputValue(item.followUpDate),
          followUpNotes: item.followUpNotes ?? "",
          status: item.status ?? "Active",
        });
        setMedicines(
          Array.isArray(item.medicines) && item.medicines.length
            ? item.medicines.map(withUid)
            : [emptyMedicine()]
        );
      }
    }
  }, [PrescriptionStateData, targetId]);

  // If doctor is set but hospital is missing, auto-fill hospital from doctor
  useEffect(() => {
    if (data.doctor && !data.hospital && doctorList.length) {
      const doc = doctorList.find((d) => d && d._id === data.doctor);
      const docHospital = idOf(doc?.hospital);
      if (docHospital) {
        setData((old) => ({ ...old, hospital: docHospital }));
      }
    }
  }, [data.doctor, data.hospital, doctorList]);

  // Derived selected entities for live summary
  const selectedPatient = useMemo(() => {
    return patientList.find((u) => u && u._id === data.patient);
  }, [patientList, data.patient]);

  const selectedDoctor = useMemo(() => {
    return doctorList.find((d) => d && d._id === data.doctor);
  }, [doctorList, data.doctor]);

  const selectedHospital = useMemo(() => {
    return hospitalList.find((h) => h && h._id === data.hospital);
  }, [hospitalList, data.hospital]);

  const selectedAppointment = useMemo(() => {
    return appointmentList.find((a) => a && a._id === data.appointment);
  }, [appointmentList, data.appointment]);

  function getInputData(e) {
    const { name, value } = e.target;

    if (["appointment", "doctor", "patient", "diagnosis"].includes(name)) {
      setError((old) => ({ ...old, [name]: formValidator(e) }));
    }

    // Auto-select Patient, Doctor, Hospital when Appointment is chosen
    if (name === "appointment" && value) {
      const selectedAppt = appointmentList.find((a) => a && a._id === value);
      if (selectedAppt) {
        const apptPatientId = idOf(selectedAppt.user);
        const apptDoctorId = idOf(selectedAppt.doctor);
        const apptHospitalId = idOf(selectedAppt.hospital);

        setData((old) => ({
          ...old,
          appointment: value,
          patient: apptPatientId || old.patient,
          doctor: apptDoctorId || old.doctor,
          hospital: apptHospitalId || old.hospital,
        }));
        return;
      }
    }

    // Auto-select Hospital when Doctor is chosen
    if (name === "doctor" && value) {
      const doc = doctorList.find((d) => d && d._id === value);
      const docHospital = idOf(doc?.hospital);
      setData((old) => ({
        ...old,
        doctor: value,
        hospital: docHospital || old.hospital,
      }));
      return;
    }

    setData((old) => ({ ...old, [name]: value }));
  }

  function addMedicineRow() {
    setMedicines((old) => [...old, emptyMedicine()]);
  }

  function removeMedicineRow(mUid) {
    setMedicines((old) => (old.length > 1 ? old.filter((m) => m.uid !== mUid) : old));
  }

  function updateMedicineField(mUid, field, value) {
    setMedicines((old) =>
      old.map((m) => {
        if (m.uid !== mUid) return m;
        if (field === "medicine" && m.medicineType === "Website") {
          const medObj = medicineList.find((item) => item && item._id === value);
          return { ...m, medicine: value, medicineName: medObj?.name || "" };
        }
        return { ...m, [field]: value };
      })
    );
  }

  function postSubmit(e) {
    e.preventDefault();

    let hasError = false;
    const newErrors = { ...error };

    if (!data.diagnosis?.trim()) {
      newErrors.diagnosis = "Diagnosis is required";
      hasError = true;
    }

    setError(newErrors);

    const medicineIncomplete = medicines.some((m) => !m.dosage);
    if (hasError || medicineIncomplete) {
      setShow(true);
      return;
    }

    const payload = {
      _id: targetId,
      appointment: data.appointment || undefined,
      doctor: data.doctor || undefined,
      patient: data.patient || undefined,
      hospital: data.hospital || undefined,
      diagnosis: data.diagnosis,
      symptoms: data.symptoms,
      notes: data.notes,
      medicines: medicines.map(({ uid: _uid, ...m }) => ({
        ...m,
        quantity: parseInt(m.quantity, 10) || 1,
        medicine: m.medicineType === "Website" ? (m.medicine || null) : null,
        medicineName: m.medicineType === "Website" ? (m.medicineName || "") : (m.medicineName || "Prescribed Medicine"),
      })),
      followUpDate: data.followUpDate || undefined,
      followUpNotes: data.followUpNotes,
      status: data.status,
    };

    dispatch(updatePrescription(payload));
    navigate(`/${role}/${uid}/prescription`);
  }

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">

        {/* ── Page Header ────────────────────────────────────────── */}
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-pencil-square" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Prescription Management</p>
              <h1 className="h3 mb-1">Update Prescription</h1>
              <p className="text-muted mb-0 font-monospace small">Record ID: {targetId}</p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm rounded-pill px-3" to={`/${role}/${uid}/prescription`}>
              <i className="bi bi-arrow-left me-1"></i> Back to Prescriptions
            </Link>
          </div>
        </div>

        {/* ── Auto-Linked Encounter Live Banner ─────────────────── */}
        {(selectedPatient || selectedDoctor || selectedHospital || selectedAppointment) && (
          <div className="encounter-summary-card mb-4 animate-fade-in shadow-sm">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-primary fw-bold small text-uppercase letter-spacing-1 d-inline-flex align-items-center gap-1.5">
                <i className="bi bi-check-circle-fill text-success"></i> Auto-Linked Clinical Encounter
              </span>
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-2.5 py-1 small">
                Synchronized
              </span>
            </div>
            <div className="row g-2 small">
              <div className="col-12 col-md-3">
                <span className="text-muted d-block">Patient</span>
                <strong className="text-dark d-inline-flex align-items-center gap-1 text-truncate">
                  <i className="bi bi-person-fill text-primary"></i>
                  {selectedPatient?.name || "Patient Linked"}
                </strong>
                {selectedPatient?.phone && (
                  <small className="text-muted d-block">{selectedPatient.phone}</small>
                )}
              </div>
              <div className="col-12 col-md-3">
                <span className="text-muted d-block">Doctor</span>
                <strong className="text-dark d-inline-flex align-items-center gap-1 text-truncate">
                  <i className="bi bi-person-badge-fill text-info"></i>
                  Dr. {selectedDoctor?.name || "Doctor Linked"}
                </strong>
                {selectedDoctor?.specialization && (
                  <small className="text-muted d-block">
                    {typeof selectedDoctor.specialization === "object"
                      ? selectedDoctor.specialization?.name
                      : selectedDoctor.specialization}
                  </small>
                )}
              </div>
              <div className="col-12 col-md-3">
                <span className="text-muted d-block">Hospital Facility</span>
                <strong className="text-dark d-inline-flex align-items-center gap-1 text-truncate">
                  <i className="bi bi-hospital-fill text-danger"></i>
                  {selectedHospital?.name || "Clinic Linked"}
                </strong>
              </div>
              <div className="col-12 col-md-3">
                <span className="text-muted d-block">Appointment Sequence</span>
                <strong className="text-dark d-inline-flex align-items-center gap-1">
                  <i className="bi bi-calendar2-check-fill text-success"></i>
                  #{selectedAppointment?.sequenceNo || 1}
                  {selectedAppointment?.date && ` · ${new Date(selectedAppointment.date).toLocaleDateString()}`}
                </strong>
              </div>
            </div>
          </div>
        )}

        {show && (
          <div className="alert alert-danger alert-dismissible fade show mb-4" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            {error.diagnosis || "Please ensure diagnosis and all medication dosages are correctly provided."}
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={() => setShow(false)}
            ></button>
          </div>
        )}

        <form onSubmit={postSubmit} noValidate>
          <div className="row g-4">

            {/* ══ STEP 1: CARE TEAM & PATIENT LINKAGE ══ */}
            <div className="col-12 col-xl-4">
              <div className="panel h-100 p-4">
                <h2 className="h6 text-uppercase fw-bold text-muted mb-3 letter-spacing-1">
                  <i className="bi bi-link-45deg me-1 text-primary"></i> 1. Encounter Linkage
                </h2>

                <div className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label small fw-semibold" htmlFor="appointment">
                      Linked Appointment
                    </label>
                    <select
                      className="form-select form-select-sm"
                      id="appointment"
                      name="appointment"
                      value={data.appointment}
                      onChange={getInputData}
                    >
                      <option value="">Select Appointment (Auto-Fills Details)...</option>
                      {appointmentList.map((item) => (
                        <option key={item._id} value={item._id}>
                          #{item.sequenceNo || 1} · {item.user?.name || "Patient"} · {item.hospital?.name ? `${item.hospital.name} · ` : ""}{item.date ? new Date(item.date).toLocaleDateString() : item._id.slice(-6)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold" htmlFor="patient">
                      Patient <span className="text-danger">*</span>
                    </label>
                    <select
                      className={`form-select form-select-sm ${show && error.patient ? "is-invalid" : ""}`}
                      id="patient"
                      name="patient"
                      value={data.patient}
                      onChange={getInputData}
                      required
                    >
                      <option value="">Select Patient...</option>
                      {patientList.map((item) => (
                        <option key={item._id} value={item._id}>
                          {item.name} ({item.phone || item.email || item._id.slice(-6)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold" htmlFor="doctor">
                      Attending Doctor
                    </label>
                    <select
                      className="form-select form-select-sm"
                      id="doctor"
                      name="doctor"
                      value={data.doctor}
                      onChange={getInputData}
                    >
                      <option value="">Select Doctor...</option>
                      {doctorList.map((item) => (
                        <option key={item._id} value={item._id}>
                          Dr. {item.name} {item.specialization ? `(${typeof item.specialization === "object" ? item.specialization?.name : item.specialization})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold" htmlFor="hospital">
                      Hospital Facility
                    </label>
                    <select
                      className="form-select form-select-sm"
                      id="hospital"
                      name="hospital"
                      value={data.hospital}
                      onChange={getInputData}
                    >
                      <option value="">Select Medical Facility...</option>
                      {hospitalList.map((item) => (
                        <option key={item._id} value={item._id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold" htmlFor="status">
                      Status
                    </label>
                    <select
                      className="form-select form-select-sm"
                      id="status"
                      name="status"
                      value={data.status}
                      onChange={getInputData}
                    >
                      {statusOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* ══ STEP 2: CLINICAL ASSESSMENT ══ */}
            <div className="col-12 col-xl-8">
              <div className="panel h-100 p-4">
                <h2 className="h6 text-uppercase fw-bold text-muted mb-3 letter-spacing-1">
                  <i className="bi bi-clipboard2-pulse me-1 text-primary"></i> 2. Clinical Assessment
                </h2>

                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-semibold" htmlFor="diagnosis">
                      Chief Diagnosis <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className={`form-control ${show && error.diagnosis ? "is-invalid" : ""}`}
                      id="diagnosis"
                      name="diagnosis"
                      placeholder="e.g. Acute Bronchitis, Type 2 Diabetes"
                      value={data.diagnosis}
                      onChange={getInputData}
                      required
                    />
                    {show && error.diagnosis && <div className="invalid-feedback">{error.diagnosis}</div>}
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold" htmlFor="symptoms">
                      Presenting Symptoms
                    </label>
                    <textarea
                      className="form-control"
                      id="symptoms"
                      name="symptoms"
                      rows="3"
                      placeholder="Presenting symptoms and observations..."
                      value={data.symptoms}
                      onChange={getInputData}
                    ></textarea>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold" htmlFor="notes">
                      Dietary & Clinical Notes
                    </label>
                    <textarea
                      className="form-control"
                      id="notes"
                      name="notes"
                      rows="3"
                      placeholder="Dietary instructions, lifestyle adjustments..."
                      value={data.notes}
                      onChange={getInputData}
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>

            {/* ══ STEP 3: MEDICINE REGIMEN BUILDER (Rx) ══ */}
            <div className="col-12">
              <div className="panel p-4">
                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3">
                  <div>
                    <h2 className="h6 text-uppercase fw-bold text-primary mb-0 letter-spacing-1">
                      <i className="bi bi-capsule me-1"></i> 3. Medications & Dosage Schedule (Rx)
                    </h2>
                    <p className="text-muted small mb-0">Adjust medications, frequency, and instructions.</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm rounded-pill px-3 shadow-sm d-inline-flex align-items-center gap-1.5"
                    onClick={addMedicineRow}
                  >
                    <i className="bi bi-plus-lg"></i>
                    <span>Add Medicine</span>
                  </button>
                </div>

                <div className="d-flex flex-column gap-3">
                  {medicines.map((m, idx) => (
                    <div
                      key={m.uid}
                      className="p-3 bg-light rounded-3 border position-relative animate-fade-in"
                    >
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="badge bg-primary rounded-pill px-2.5 py-1">
                          Medicine #{idx + 1}
                        </span>
                        {medicines.length > 1 && (
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm rounded-circle d-inline-grid place-items-center"
                            style={{ width: 28, height: 28 }}
                            onClick={() => removeMedicineRow(m.uid)}
                            title="Remove Medicine"
                          >
                            <i className="bi bi-trash3"></i>
                          </button>
                        )}
                      </div>

                      <div className="row g-2.5">
                        {/* Medicine Type */}
                        <div className="col-12 col-md-3">
                          <label className="form-label small text-muted mb-1">Source</label>
                          <select
                            className="form-select form-select-sm"
                            value={m.medicineType}
                            onChange={(e) => updateMedicineField(m.uid, "medicineType", e.target.value)}
                          >
                            <option value="Website">Pharmacy Catalogue</option>
                            <option value="Other">Custom Entry</option>
                          </select>
                        </div>

                        {/* Medicine Name or Selector */}
                        <div className="col-12 col-md-5">
                          <label className="form-label small text-muted mb-1">
                            Medicine Name <span className="text-danger">*</span>
                          </label>
                          {m.medicineType === "Website" ? (
                            <select
                              className="form-select form-select-sm"
                              value={m.medicine}
                              onChange={(e) => updateMedicineField(m.uid, "medicine", e.target.value)}
                            >
                              <option value="">Select from Pharmacy...</option>
                              {medicineList.map((item) => (
                                <option key={item._id} value={item._id}>
                                  {item.name} {item.category ? `(${item.category.name || item.category})` : ""}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="e.g. Paracetamol 650mg"
                              value={m.medicineName}
                              onChange={(e) => updateMedicineField(m.uid, "medicineName", e.target.value)}
                            />
                          )}
                        </div>

                        {/* Dosage */}
                        <div className="col-6 col-md-2">
                          <label className="form-label small text-muted mb-1">Dosage</label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="e.g. 1 Tab / 5ml"
                            value={m.dosage}
                            onChange={(e) => updateMedicineField(m.uid, "dosage", e.target.value)}
                          />
                        </div>

                        {/* Quantity */}
                        <div className="col-6 col-md-2">
                          <label className="form-label small text-muted mb-1">Qty</label>
                          <input
                            type="number"
                            min="1"
                            className="form-control form-control-sm"
                            value={m.quantity}
                            onChange={(e) => updateMedicineField(m.uid, "quantity", e.target.value)}
                          />
                        </div>

                        {/* Timing */}
                        <div className="col-6 col-md-3">
                          <label className="form-label small text-muted mb-1">Timing</label>
                          <select
                            className="form-select form-select-sm"
                            value={m.timing}
                            onChange={(e) => updateMedicineField(m.uid, "timing", e.target.value)}
                          >
                            {timingOptions.map((t) => (
                              <option key={t} value={t}>{t}</option>
                            ))}
                          </select>
                        </div>

                        {/* Frequency */}
                        <div className="col-6 col-md-3">
                          <label className="form-label small text-muted mb-1">Frequency</label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="e.g. 1-0-1 / Twice daily"
                            value={m.frequency}
                            onChange={(e) => updateMedicineField(m.uid, "frequency", e.target.value)}
                          />
                        </div>

                        {/* Duration */}
                        <div className="col-6 col-md-2">
                          <label className="form-label small text-muted mb-1">Duration</label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="e.g. 5 Days"
                            value={m.duration}
                            onChange={(e) => updateMedicineField(m.uid, "duration", e.target.value)}
                          />
                        </div>

                        {/* Instructions */}
                        <div className="col-6 col-md-4">
                          <label className="form-label small text-muted mb-1">Instructions</label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="e.g. Take after meals"
                            value={m.instructions}
                            onChange={(e) => updateMedicineField(m.uid, "instructions", e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ══ STEP 4: FOLLOW-UP APPOINTMENT ══ */}
            <div className="col-12">
              <div className="panel p-4">
                <h2 className="h6 text-uppercase fw-bold text-muted mb-3 letter-spacing-1">
                  <i className="bi bi-calendar-check me-1 text-primary"></i> 4. Next Follow-Up Schedule
                </h2>

                <div className="row g-3">
                  <div className="col-12 col-md-4">
                    <label className="form-label small fw-semibold" htmlFor="followUpDate">
                      Recommended Follow-Up Date
                    </label>
                    <input
                      type="date"
                      className="form-control"
                      id="followUpDate"
                      name="followUpDate"
                      value={data.followUpDate}
                      onChange={getInputData}
                    />
                  </div>

                  <div className="col-12 col-md-8">
                    <label className="form-label small fw-semibold" htmlFor="followUpNotes">
                      Follow-Up Notes / Review Advice
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="followUpNotes"
                      name="followUpNotes"
                      placeholder="e.g. Review blood pressure, check symptoms..."
                      value={data.followUpNotes}
                      onChange={getInputData}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ══ FORM SUBMISSION FOOTER ══ */}
            <div className="col-12">
              <div className="d-flex align-items-center justify-content-end gap-2 pt-2">
                <Link
                  to={`/${role}/${uid}/prescription`}
                  className="btn btn-outline-secondary rounded-pill px-4"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="btn btn-primary rounded-pill px-4 py-2 fw-semibold shadow-sm d-inline-flex align-items-center gap-2"
                >
                  <i className="bi bi-check2-circle fs-5"></i>
                  <span>Update Prescription</span>
                </button>
              </div>
            </div>

          </div>
        </form>

      </div>
    </main>
  );
}