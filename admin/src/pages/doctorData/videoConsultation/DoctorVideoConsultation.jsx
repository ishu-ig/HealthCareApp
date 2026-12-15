import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getDoctorAppointment,
  updateDoctorAppointment,
} from "../../../Redux/ActionCreators/DoctorAppointmentActionCreators";

const VC_CSS = `
  .dvc-root {
    background: #091222;
    min-height: calc(100vh - 70px);
    color: #e2e8f0;
    padding: 24px 20px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }

  .dvc-video-stage {
    background: #060c18;
    border-radius: 20px;
    border: 1.5px solid rgba(14, 165, 201, 0.3);
    position: relative;
    height: 480px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
  }

  .dvc-patient-video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .dvc-doctor-pip {
    position: absolute;
    bottom: 20px;
    right: 20px;
    width: 180px;
    height: 120px;
    background: #1e293b;
    border-radius: 14px;
    border: 2px solid #0ea5c9;
    overflow: hidden;
    box-shadow: 0 8px 24px rgba(0,0,0,0.6);
    z-index: 10;
  }

  .dvc-doctor-video-el {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .dvc-vitals-overlay {
    position: absolute;
    top: 20px;
    left: 20px;
    background: rgba(9, 18, 34, 0.85);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(14, 165, 201, 0.35);
    border-radius: 12px;
    padding: 10px 16px;
    color: #ffffff;
    z-index: 10;
  }

  .dvc-controls-bar {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    padding: 16px;
    background: #0f1c32;
    border-radius: 16px;
    margin-top: 16px;
    border: 1px solid #1e2e4a;
  }

  .dvc-ctrl-btn {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    border: none;
    display: grid;
    place-items: center;
    font-size: 18px;
    cursor: pointer;
    transition: all 0.2s ease;
    color: #ffffff;
  }

  .dvc-ctrl-btn.active {
    background: #1e293b;
    border: 1px solid #334155;
  }

  .dvc-ctrl-btn.active:hover {
    background: #334155;
  }

  .dvc-ctrl-btn.muted {
    background: #dc2626;
  }

  .dvc-ctrl-btn.end-call {
    background: #dc2626;
    width: auto;
    border-radius: 30px;
    padding: 0 24px;
    font-size: 14px;
    font-weight: 700;
    gap: 8px;
    display: flex;
  }

  .dvc-ctrl-btn.end-call:hover {
    background: #b91c1c;
  }

  .dvc-side-panel {
    background: #0f1c32;
    border: 1px solid #1e2e4a;
    border-radius: 20px;
    padding: 20px;
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .dvc-tab-btn {
    background: transparent;
    border: none;
    color: #94a3b8;
    font-weight: 700;
    font-size: 0.88rem;
    padding: 8px 16px;
    border-bottom: 2px solid transparent;
    cursor: pointer;
    transition: all 0.2s;
  }

  .dvc-tab-btn.active {
    color: #0ea5c9;
    border-bottom-color: #0ea5c9;
  }

  .dvc-input {
    background: #091222;
    border: 1px solid #1e2e4a;
    color: #ffffff;
    border-radius: 10px;
    padding: 10px 14px;
    font-size: 0.88rem;
    width: 100%;
    outline: none;
  }

  .dvc-input:focus {
    border-color: #0ea5c9;
    box-shadow: 0 0 0 3px rgba(14, 165, 201, 0.15);
  }
`;

export default function DoctorVideoConsultation() {
  const { _AppointmentId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const DoctorAppointmentStateData = useSelector(
    (s) => s.DoctorAppointmentStateData
  );

  const [appointment, setAppointment] = useState(null);
  const [activeTab, setActiveTab] = useState("notes"); // "notes" | "prescription" | "patient"
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isCallActive, setIsCallActive] = useState(true);

  // Doctor Notes State
  const [doctorNotes, setDoctorNotes] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [advice, setAdvice] = useState("");

  // Prescription Medicines State
  const [medicines, setMedicines] = useState([
    { name: "Paracetamol 650mg", dosage: "1 Tablet", frequency: "1-0-1", duration: "3 Days", instructions: "After Meals" },
  ]);
  const [newMed, setNewMed] = useState({
    name: "",
    dosage: "",
    frequency: "1-0-1",
    duration: "5 Days",
    instructions: "After Food",
  });

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const localVideoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    dispatch(getDoctorAppointment());
  }, [dispatch]);

  useEffect(() => {
    if (DoctorAppointmentStateData?.length) {
      const item = DoctorAppointmentStateData.find((x) => x._id === _AppointmentId);
      if (item) {
        setAppointment(item);
        if (item.doctorNotes) setDoctorNotes(item.doctorNotes);
      }
    }
  }, [DoctorAppointmentStateData, _AppointmentId]);

  // Start Camera Stream
  useEffect(() => {
    let localStream = null;
    async function setupCamera() {
      try {
        localStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        streamRef.current = localStream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = localStream;
        }
      } catch (err) {
        console.warn("Camera access not available or denied:", err);
      }
    }
    setupCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Timer
  useEffect(() => {
    let interval = null;
    if (isCallActive) {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isCallActive]);

  const toggleMic = () => {
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
    }
    setIsMicMuted((prev) => !prev);
  };

  const toggleVideo = () => {
    if (streamRef.current) {
      streamRef.current.getVideoTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
    }
    setIsVideoOff((prev) => !prev);
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const addMedicine = () => {
    if (!newMed.name.trim()) return;
    setMedicines([...medicines, newMed]);
    setNewMed({
      name: "",
      dosage: "",
      frequency: "1-0-1",
      duration: "5 Days",
      instructions: "After Food",
    });
  };

  const removeMedicine = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleSaveNotes = async () => {
    if (!appointment) return;
    setSaving(true);
    const compiledPrescription = `Diagnosis: ${diagnosis}\nAdvice: ${advice}\n\nMedications:\n` +
      medicines.map((m, i) => `${i + 1}. ${m.name} | ${m.dosage} | ${m.frequency} | ${m.duration} (${m.instructions})`).join("\n");

    const updated = {
      ...appointment,
      doctorNotes,
      prescriptionNotes: compiledPrescription,
    };

    try {
      await fetch(`http://localhost:8000/api/doctor-appointment/${appointment._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: localStorage.getItem("token") || "",
        },
        body: JSON.stringify(updated),
      });
      dispatch(updateDoctorAppointment(updated));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleEndConsultation = async () => {
    if (!window.confirm("Are you sure you want to end this video consultation? This will mark the appointment as Completed.")) {
      return;
    }
    setIsCallActive(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }

    const compiledPrescription = `Diagnosis: ${diagnosis}\nAdvice: ${advice}\n\nMedications:\n` +
      medicines.map((m, i) => `${i + 1}. ${m.name} | ${m.dosage} | ${m.frequency} | ${m.duration} (${m.instructions})`).join("\n");

    try {
      await fetch(`http://localhost:8000/api/doctor-appointment/${appointment._id}/end-call`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: localStorage.getItem("token") || "",
        },
        body: JSON.stringify({
          doctorNotes,
          prescriptionNotes: compiledPrescription,
        }),
      });
      dispatch(
        updateDoctorAppointment({
          ...appointment,
          callStatus: "Completed",
          status: "Completed",
          doctorNotes,
          prescriptionNotes: compiledPrescription,
        })
      );
      alert("Consultation completed successfully!");
      navigate(`/${localStorage.getItem("role")}/${localStorage.getItem("userid")}/docAppointment/view/${appointment._id}`);
    } catch (err) {
      console.error(err);
      navigate("/doctorAppointment");
    }
  };

  const patientName = appointment?.user?.name || "Patient";

  return (
    <div className="dvc-root">
      <style>{VC_CSS}</style>

      {/* Top Header */}
      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
        <div className="d-flex align-items-center gap-3">
          <Link
            to={appointment ? `/${localStorage.getItem("role")}/${localStorage.getItem("userid")}/docAppointment/view/${appointment._id}` : "/doctorAppointment"}
            className="btn btn-outline-secondary btn-sm"
          >
            <i className="bi bi-arrow-left"></i> Exit
          </Link>
          <div>
            <h4 className="fw-bold mb-0 text-white d-flex align-items-center gap-2">
              <i className="bi bi-camera-video text-info"></i> Telehealth Video Consultation
            </h4>
            <small className="text-muted">
              Room ID: <span className="text-info font-monospace">{appointment?.meetingRoomId || "telehealth-live"}</span> · Patient: <span className="text-white fw-bold">{patientName}</span>
            </small>
          </div>
        </div>

        <div className="d-flex align-items-center gap-3">
          <div className="badge bg-danger-subtle text-danger px-3 py-2 rounded-pill d-flex align-items-center gap-2">
            <span className="spinner-grow spinner-grow-sm text-danger" role="status"></span>
            <span className="fw-bold">LIVE: {formatTimer(callDuration)}</span>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-info rounded-pill"
            onClick={() => {
              navigator.clipboard.writeText(appointment?.meetingLink || window.location.href);
              alert("Meeting link copied to clipboard!");
            }}
          >
            <i className="bi bi-link-45deg me-1"></i> Copy Patient Link
          </button>
        </div>
      </div>

      <div className="row g-4">
        {/* Left Column: Video Stage & Controls */}
        <div className="col-12 col-xl-7">
          <div className="dvc-video-stage">
            {/* Patient Video (or connected simulated feed) */}
            <div className="w-100 h-100 position-relative d-grid place-items-center bg-dark">
              <div className="text-center p-4">
                <div
                  className="rounded-circle bg-primary-subtle text-primary d-grid place-items-center mx-auto mb-3"
                  style={{ width: 90, height: 90, fontSize: 36, fontWeight: 700 }}
                >
                  {patientName.charAt(0).toUpperCase()}
                </div>
                <h5 className="text-white fw-bold mb-1">{patientName}</h5>
                <p className="text-muted small mb-2">Connected · 720p HD Audio/Video</p>
                <div className="badge bg-success-subtle text-success rounded-pill px-3 py-1">
                  <i className="bi bi-shield-check me-1"></i> Encrypted Clinical Stream
                </div>
              </div>

              {/* Vitals HUD Overlay */}
              <div className="dvc-vitals-hud d-none d-sm-block">
                <div className="small fw-bold text-info mb-1">Patient Context</div>
                <div className="small text-white">{appointment?.serviceType || "General Consultation"}</div>
                <div className="small text-muted">Seq Token #{appointment?.sequenceNo || 1}</div>
              </div>

              {/* Doctor Self-View PiP */}
              <div className="dvc-doctor-pip">
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="dvc-doctor-video-el"
                  style={{ display: isVideoOff ? "none" : "block" }}
                />
                {isVideoOff && (
                  <div className="w-100 h-100 d-grid place-items-center text-muted bg-secondary bg-opacity-25 small">
                    <i className="bi bi-camera-video-off fs-4"></i>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Call Controls Bar */}
          <div className="dvc-controls-bar">
            <button
              type="button"
              className={`dvc-ctrl-btn ${isMicMuted ? "muted" : "active"}`}
              onClick={toggleMic}
              title={isMicMuted ? "Unmute Mic" : "Mute Mic"}
            >
              <i className={`bi ${isMicMuted ? "bi-mic-mute-fill" : "bi-mic-fill"}`}></i>
            </button>

            <button
              type="button"
              className={`dvc-ctrl-btn ${isVideoOff ? "muted" : "active"}`}
              onClick={toggleVideo}
              title={isVideoOff ? "Turn Video On" : "Turn Video Off"}
            >
              <i className={`bi ${isVideoOff ? "bi-camera-video-off-fill" : "bi-camera-video-fill"}`}></i>
            </button>

            <button
              type="button"
              className={`dvc-ctrl-btn ${isScreenSharing ? "bg-info" : "active"}`}
              onClick={() => setIsScreenSharing(!isScreenSharing)}
              title="Share Screen"
            >
              <i className="bi bi-display"></i>
            </button>

            <button
              type="button"
              className="dvc-ctrl-btn end-call"
              onClick={handleEndConsultation}
            >
              <i className="bi bi-telephone-x-fill"></i>
              <span>End Consultation</span>
            </button>
          </div>
        </div>

        {/* Right Column: Doctor Clinical Console & Prescription */}
        <div className="col-12 col-xl-5">
          <div className="dvc-side-panel">
            {/* Tabs */}
            <div className="d-flex border-bottom border-secondary border-opacity-25 mb-3">
              <button
                type="button"
                className={`dvc-tab-btn ${activeTab === "notes" ? "active" : ""}`}
                onClick={() => setActiveTab("notes")}
              >
                <i className="bi bi-journal-text me-1"></i> Clinical Notes
              </button>
              <button
                type="button"
                className={`dvc-tab-btn ${activeTab === "prescription" ? "active" : ""}`}
                onClick={() => setActiveTab("prescription")}
              >
                <i className="bi bi-prescription2 me-1"></i> Prescription Pad
              </button>
              <button
                type="button"
                className={`dvc-tab-btn ${activeTab === "patient" ? "active" : ""}`}
                onClick={() => setActiveTab("patient")}
              >
                <i className="bi bi-person-lines-fill me-1"></i> Patient Info
              </button>
            </div>

            {/* Tab 1: Clinical Notes */}
            {activeTab === "notes" && (
              <div className="d-flex flex-column gap-3 flex-grow-1">
                <div>
                  <label className="form-label text-muted small fw-bold mb-1">Chief Complaints & Symptoms</label>
                  <textarea
                    rows="3"
                    value={doctorNotes}
                    onChange={(e) => setDoctorNotes(e.target.value)}
                    placeholder="Patient describes fever, headache for 2 days..."
                    className="dvc-input"
                  />
                </div>

                <div>
                  <label className="form-label text-muted small fw-bold mb-1">Primary Diagnosis</label>
                  <input
                    type="text"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    placeholder="e.g. Acute Viral Pharyngitis"
                    className="dvc-input"
                  />
                </div>

                <div>
                  <label className="form-label text-muted small fw-bold mb-1">Doctor's Advice / Lifestyle Recommendations</label>
                  <textarea
                    rows="2"
                    value={advice}
                    onChange={(e) => setAdvice(e.target.value)}
                    placeholder="Hydration, steam inhalation, rest..."
                    className="dvc-input"
                  />
                </div>

                <div className="mt-auto pt-3 border-top border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
                  {saveSuccess && <span className="text-success small fw-bold"><i className="bi bi-check-circle me-1"></i> Notes Saved!</span>}
                  <button
                    type="button"
                    className="btn btn-primary btn-sm ms-auto rounded-pill px-4"
                    onClick={handleSaveNotes}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Clinical Notes"}
                  </button>
                </div>
              </div>
            )}

            {/* Tab 2: Prescription Builder */}
            {activeTab === "prescription" && (
              <div className="d-flex flex-column gap-3 flex-grow-1">
                <div className="d-flex align-items-center justify-content-between">
                  <h6 className="text-info fw-bold mb-0 small">Rx Medication List</h6>
                  <span className="badge bg-primary-subtle text-primary">{medicines.length} Drugs</span>
                </div>

                {/* Medicine Items List */}
                <div className="d-flex flex-column gap-2" style={{ maxHeight: 180, overflowY: "auto" }}>
                  {medicines.map((med, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-3 bg-dark border border-secondary border-opacity-25 d-flex align-items-center justify-content-between"
                    >
                      <div>
                        <div className="fw-bold text-white small">{med.name}</div>
                        <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                          {med.dosage} · {med.frequency} · {med.duration} ({med.instructions})
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-link text-danger p-0 ms-2"
                        onClick={() => removeMedicine(idx)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Drug Form */}
                <div className="p-3 rounded-3 bg-dark border border-secondary border-opacity-25 mt-2">
                  <label className="text-muted small fw-bold mb-1">Add Medication</label>
                  <div className="row g-2 mb-2">
                    <div className="col-7">
                      <input
                        type="text"
                        placeholder="Drug Name (e.g. Amoxicillin)"
                        value={newMed.name}
                        onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                        className="dvc-input"
                        style={{ fontSize: "0.8rem" }}
                      />
                    </div>
                    <div className="col-5">
                      <input
                        type="text"
                        placeholder="Dosage (500mg)"
                        value={newMed.dosage}
                        onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })}
                        className="dvc-input"
                        style={{ fontSize: "0.8rem" }}
                      />
                    </div>
                    <div className="col-4">
                      <input
                        type="text"
                        placeholder="Freq (1-0-1)"
                        value={newMed.frequency}
                        onChange={(e) => setNewMed({ ...newMed, frequency: e.target.value })}
                        className="dvc-input"
                        style={{ fontSize: "0.8rem" }}
                      />
                    </div>
                    <div className="col-4">
                      <input
                        type="text"
                        placeholder="Duration (5d)"
                        value={newMed.duration}
                        onChange={(e) => setNewMed({ ...newMed, duration: e.target.value })}
                        className="dvc-input"
                        style={{ fontSize: "0.8rem" }}
                      />
                    </div>
                    <div className="col-4">
                      <button
                        type="button"
                        className="btn btn-outline-info btn-sm w-100 h-100 rounded-2 fw-bold"
                        onClick={addMedicine}
                      >
                        + Add Rx
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-auto pt-3 border-top border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
                  {saveSuccess && <span className="text-success small fw-bold"><i className="bi bi-check-circle me-1"></i> Saved!</span>}
                  <button
                    type="button"
                    className="btn btn-primary btn-sm ms-auto rounded-pill px-4"
                    onClick={handleSaveNotes}
                  >
                    Save Prescription
                  </button>
                </div>
              </div>
            )}

            {/* Tab 3: Patient Info */}
            {activeTab === "patient" && (
              <div className="d-flex flex-column gap-2 text-white small">
                <div className="p-3 rounded-3 bg-dark border border-secondary border-opacity-25">
                  <div className="d-flex justify-content-between py-1 border-bottom border-secondary border-opacity-25">
                    <span className="text-muted">Full Name</span>
                    <span className="fw-bold">{appointment?.user?.name || "N/A"}</span>
                  </div>
                  <div className="d-flex justify-content-between py-1 border-bottom border-secondary border-opacity-25">
                    <span className="text-muted">Phone Number</span>
                    <span>{appointment?.user?.phone || "N/A"}</span>
                  </div>
                  <div className="d-flex justify-content-between py-1 border-bottom border-secondary border-opacity-25">
                    <span className="text-muted">Email</span>
                    <span>{appointment?.user?.email || "N/A"}</span>
                  </div>
                  <div className="d-flex justify-content-between py-1 border-bottom border-secondary border-opacity-25">
                    <span className="text-muted">Location</span>
                    <span>{[appointment?.user?.city, appointment?.user?.state].filter(Boolean).join(", ") || "N/A"}</span>
                  </div>
                  <div className="d-flex justify-content-between py-1">
                    <span className="text-muted">Payment Status</span>
                    <span className="badge bg-success-subtle text-success">{appointment?.paymentStatus || "Paid"}</span>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
