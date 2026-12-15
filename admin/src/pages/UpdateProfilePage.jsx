import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const ROLE_CONFIG = {
  User: { apiPath: "user", icon: "bi-person", label: "User", hasUsername: true, hasPic: true, picIsArray: false, pinKey: "pin" },
  Doctor: { apiPath: "doctor", icon: "bi-heart-pulse", label: "Doctor", hasUsername: false, hasPic: true, picIsArray: false, pinKey: "pincode" },
  Nurse: { apiPath: "nurse", icon: "bi-bandaid", label: "Nurse", hasUsername: false, hasPic: true, picIsArray: false, pinKey: "pincode" },
  Lab: { apiPath: "lab", icon: "bi-droplet-half", label: "Lab", hasUsername: false, hasPic: true, picIsArray: true, pinKey: "pincode" },
  Hospital: { apiPath: "hospital", icon: "bi-hospital", label: "Hospital", hasUsername: true, hasPic: true, picIsArray: true, pinKey: "pincode" },
  Admin: { apiPath: "user", icon: "bi-person-badge", label: "Admin", hasUsername: true, hasPic: true, picIsArray: false, pinKey: "pin" },
  "Super Admin": { apiPath: "user", icon: "bi-shield-lock", label: "Super Admin", hasUsername: true, hasPic: true, picIsArray: false, pinKey: "pin" },
};

const CONSULTATION_TYPES = ["Offline", "Online Video", "Chat And Audio call"];

// Allowed range for average consultation time per patient (minutes)
const MIN_DURATION = 5;
const MAX_DURATION = 180;

const ROLE_EXTRA_FIELDS = {
  User: [],
  Doctor: [
    { key: "hospital", label: "Hospital", icon: "bi-hospital", type: "hospital-select", required: true, hint: "Search and select the hospital you're affiliated with." },
    {
      key: "consultationType",
      label: "Consultation Fees & Duration",
      icon: "bi-cash",
      type: "consultation-fees",
      required: true,
      hint: "Pick the ways you consult, then set a fee and the average time per patient for each.",
    },
    { key: "bio", label: "Bio", icon: "bi-card-text", type: "textarea" },
    { key: "qualification", label: "Qualification", icon: "bi-mortarboard", type: "text" },
    { key: "experience", label: "Experience (yrs)", icon: "bi-briefcase", type: "number" },
  ],
  Nurse: [
    { key: "bio", label: "Bio", icon: "bi-card-text", type: "textarea", required: true },
    { key: "qualification", label: "Qualification", icon: "bi-mortarboard", type: "text", required: true },
    { key: "experience", label: "Experience (yrs)", icon: "bi-briefcase", type: "number", required: true },
    { key: "fees", label: "Fees", icon: "bi-cash", type: "number", required: true },
  ],
  Lab: [
    { key: "openingTime", label: "Opening Time", icon: "bi-clock", type: "time", required: true },
    { key: "closingTime", label: "Closing Time", icon: "bi-clock-history", type: "time", required: true },
    { key: "availableDays", label: "Available Days", icon: "bi-calendar-week", type: "text", required: true, hint: "Comma-separated, e.g. Mon, Tue, Wed" },
  ],
  Hospital: [
    { key: "establishYear", label: "Establishment Year", icon: "bi-calendar3", type: "number", required: true },
    { key: "accreditation", label: "Accreditation", icon: "bi-patch-check", type: "text", required: true },
    { key: "emergencyContact", label: "Emergency Contact", icon: "bi-telephone-outbound", type: "tel", required: true },
  ],
  Admin: [],
  "Super Admin": [],
};

// ── Verification: text fields (stored under verification.*) ────────────────
// Dotted keys (e.g. "bank.ifsc") mirror the nested schema path. They are sent
// to the backend as bank[ifsc], which multer parses back into nested objects.
const VERIF_FIELDS = {
  Doctor: [
    { key: "registrationNumber", label: "Medical Registration Number", icon: "bi-123", required: true },
    { key: "medicalCouncil", label: "Medical Council", icon: "bi-building-check", required: true, hint: "e.g. NMC / State Medical Council" },
  ],
  Lab: [
    { key: "panNumber", label: "Owner PAN Number", icon: "bi-credit-card-2-front", required: true, upper: true, pattern: "[A-Z]{5}[0-9]{4}[A-Z]{1}", maxLength: 10, hint: "Format: ABCDE1234F" },
    { key: "gstNumber", label: "GST Number", icon: "bi-receipt", upper: true, maxLength: 15, pattern: "[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}", hint: "Only if applicable" },
    { key: "labRegistrationNumber", label: "Lab Registration Number", icon: "bi-123", required: true },
    { key: "pathologistRegistrationNumber", label: "Pathologist Registration Number", icon: "bi-123", required: true },
    { key: "nablCertificateNumber", label: "NABL Certificate Number", icon: "bi-patch-check", hint: "Only if accredited" },
    { key: "bank.accountHolderName", label: "Account Holder Name", icon: "bi-person-vcard", required: true },
    { key: "bank.bankName", label: "Bank Name", icon: "bi-bank2", required: true },
    { key: "bank.accountNumberLast4", label: "Account Number (last 4 digits)", icon: "bi-hash", required: true, pattern: "[0-9]{4}", maxLength: 4, hint: "Only the last 4 digits are stored" },
    { key: "bank.ifsc", label: "IFSC Code", icon: "bi-upc", required: true, upper: true, pattern: "[A-Z]{4}0[A-Z0-9]{6}", maxLength: 11 },
  ],
};

// ── Verification: documents (stored under verification.documents.*) ────────
// `image: true` restricts the picker to images; others accept images or PDF.
// `multiple: true` mirrors the array fields in the schema.
const VERIF_DOCS = {
  Doctor: [
    { key: "identityProof", label: "Identity Proof (Aadhaar / Govt ID)", required: true },
    { key: "profilePhoto", label: "Passport-size Photograph", required: true, image: true },
    { key: "mbbsDegree", label: "MBBS Degree Certificate", required: true },
    { key: "mbbsMarksheet", label: "MBBS Marksheet", required: true },
    { key: "registrationCertificate", label: "Medical Registration Certificate", required: true },
    { key: "internshipCertificate", label: "Internship Completion Certificate", required: true },
    { key: "tenthCertificate", label: "10th Certificate (DOB proof)", required: true },
    { key: "signature", label: "Signature", required: true, image: true },
    { key: "additionalQualification", label: "Additional Qualification", hint: "MD / MS / Diploma etc. (optional)" },
    { key: "experienceCertificate", label: "Experience Certificate", hint: "Optional" },
  ],
  Lab: [
    { key: "ownerAadhaar", label: "Owner Aadhaar Card", required: true },
    { key: "ownerPan", label: "Owner PAN Card", required: true },
    { key: "labRegistrationCertificate", label: "Laboratory Registration Certificate", required: true },
    { key: "clinicalEstablishmentRegistration", label: "Clinical Establishment Registration", hint: "If applicable" },
    { key: "nablAccreditationCertificate", label: "NABL Accreditation Certificate", hint: "If accredited" },
    { key: "staffQualification", label: "Pathologist / Lab Technician Qualification", required: true },
    { key: "pathologistRegistrationCertificate", label: "Pathologist Registration Certificate", required: true },
    { key: "shopEstablishmentCertificate", label: "Shop & Establishment Certificate", hint: "Where applicable" },
    { key: "gstCertificate", label: "GST Registration Certificate", hint: "If applicable" },
    { key: "addressProof", label: "Laboratory Address Proof", required: true },
    { key: "interiorPhotos", label: "Laboratory Interior Photos", required: true, multiple: true, image: true },
    { key: "cancelledCheque", label: "Bank Account / Cancelled Cheque", required: true },
  ],
};

// How the documents are grouped on the form
const VERIF_GROUPS = {
  Doctor: [
    { title: "Identity", icon: "bi-person-vcard", keys: ["identityProof", "profilePhoto", "signature"] },
    { title: "Education & Training", icon: "bi-mortarboard", keys: ["mbbsDegree", "mbbsMarksheet", "internshipCertificate", "tenthCertificate"] },
    { title: "Medical Registration", icon: "bi-patch-check", keys: ["registrationCertificate"] },
    { title: "Additional (optional)", icon: "bi-plus-circle", keys: ["additionalQualification", "experienceCertificate"] },
  ],
  Lab: [
    { title: "Owner Identity", icon: "bi-person-vcard", keys: ["ownerAadhaar", "ownerPan"] },
    { title: "Registrations & Licences", icon: "bi-patch-check", keys: ["labRegistrationCertificate", "clinicalEstablishmentRegistration", "nablAccreditationCertificate", "shopEstablishmentCertificate", "gstCertificate"] },
    { title: "Staff Qualification", icon: "bi-mortarboard", keys: ["staffQualification", "pathologistRegistrationCertificate"] },
    { title: "Location & Banking", icon: "bi-geo-alt", keys: ["addressProof", "interiorPhotos", "cancelledCheque"] },
  ],
};

const STATUS_BADGE = {
  Incomplete: "bg-secondary",
  "Not Submitted": "bg-secondary",
  Pending: "bg-warning text-dark",
  Approved: "bg-success",
  Rejected: "bg-danger",
  Resubmission: "bg-info text-dark",
};

// Per-document review status (Doctor)
const DOC_BADGE = {
  Pending: "bg-warning text-dark",
  Approved: "bg-success",
  Rejected: "bg-danger",
};

const MAX_FILE_MB = 5;

// Reads "bank.ifsc" from { bank: { ifsc } }
const getPath = (obj, path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
// "bank.ifsc" -> "bank[ifsc]" for multipart field names
const toFieldName = (path) => path.replace(/\.(\w+)/g, "[$1]");
const slotUrl = (x) => (typeof x === "string" ? x : x?.url);
const fileNameFromUrl = (u) => decodeURIComponent((u || "").split("/").pop().split("?")[0]) || "View file";

const GEOAPIFY_API_KEY = "e04b543b846f4fb187b19c00fe5a29af";

export default function UpdateProfile() {
  const navigate = useNavigate();
  const { _id: routeId, role: roleParam, id: fallbackId } = useParams();
  const userid = routeId || fallbackId || localStorage.getItem("userid") || localStorage.getItem("_id");

  const rawRole = roleParam || localStorage.getItem("role") || "User";
  const normalized = (rawRole || "").trim().toLowerCase();
  let role = "User";
  if (normalized.includes("doctor")) role = "Doctor";
  else if (normalized.includes("nurse")) role = "Nurse";
  else if (normalized.includes("lab")) role = "Lab";
  else if (normalized.includes("hospital")) role = "Hospital";
  else if (normalized.includes("super")) role = "Super Admin";
  else if (normalized.includes("admin")) role = "Admin";
  else role = "User";

  const config = ROLE_CONFIG[role] || ROLE_CONFIG.User;
  const extraFields = ROLE_EXTRA_FIELDS[role] || [];
  const verifFields = VERIF_FIELDS[role] || [];
  const verifDocs = VERIF_DOCS[role] || [];
  const hasVerification = verifDocs.length > 0;

  // ── Data state ────────────────────────────────────────────────────────────
  const emptyExtras = extraFields.reduce(
    (acc, f) => ({ ...acc, [f.key]: f.key === "consultationType" ? [] : "" }),
    {}
  );
  const [data, setData] = useState({
    name: "", username: "", email: "", phone: "",
    address: "", city: "", state: "", pin: "",
    ...emptyExtras,
  });

  // Verification text fields, keyed by (dotted) schema path
  const [verif, setVerif] = useState(() =>
    verifFields.reduce((acc, f) => ({ ...acc, [f.key]: "" }), {})
  );
  // Files already stored on the server: { key: "url" | ["url", ...] }
  const [existingDocs, setExistingDocs] = useState({});
  // Files picked in this session: { key: File | File[] }
  const [docFiles, setDocFiles] = useState({});
  const [verifStatus, setVerifStatus] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  // ── UI state ──────────────────────────────────────────────────────────────
  const [previewUrl, setPreviewUrl] = useState(null);
  const [picFile, setPicFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [validated, setValidated] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [hospitalQuery, setHospitalQuery] = useState("");
  const [hospitalOptions, setHospitalOptions] = useState([]);
  const [hospitalLoading, setHospitalLoading] = useState(false);
  const [hospitalDropdownOpen, setHospitalDropdownOpen] = useState(false);

  const fileRef = useRef();
  const formRef = useRef();
  const hospitalSearchTimer = useRef(null);
  const hospitalFieldRef = useRef(null);

  const initials =
    (data.name || "").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "?";

  // ── Load profile on mount ─────────────────────────────────────────────────
  useEffect(() => {
    if (!userid) {
      setError("You need to be signed in to update your profile.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.REACT_APP_BACKEND_SERVER}/api/${config.apiPath}/${userid}`,
          {
            method: "GET",
            headers: {
              "content-type": "application/json",
              authorization: localStorage.getItem("token"),
            },
          }
        );
        const json = await res.json();
        if (cancelled) return;

        if (!res.ok || !json.data) {
          setError(json.message || "Could not load profile.");
          setLoading(false);
          return;
        }

        const doc = json.data;
        setData({
          name: doc.name || "",
          username: doc.username || "",
          email: doc.email || "",
          phone: doc.phone || "",
          address: doc.address || "",
          city: doc.city || "",
          state: doc.state || "",
          pin: doc[config.pinKey] || "",
          ...extraFields.reduce((acc, f) => {
            const raw = doc[f.key];
            if (f.key === "consultationType") {
              // Array of { mode, fees, avgDuration } sub-documents.
              acc[f.key] = Array.isArray(raw)
                ? raw.map((c) => ({
                  mode: c.mode,
                  fees: c.fees ?? "",
                  avgDuration: c.avgDuration ?? "",
                }))
                : [];
            } else {
              acc[f.key] = Array.isArray(raw) ? raw.join(", ") : raw ?? "";
            }
            return acc;
          }, {}),
        });

        if (config.hasPic && doc.pic) {
          setPreviewUrl(config.picIsArray ? doc.pic[0] : doc.pic);
        }

        // Verification block (Doctor / Lab). The GET route must return
        // `verification`; it is only ever returned to the owner or an admin.
        if (hasVerification) {
          const v = doc.verification || {};
          setVerif(
            verifFields.reduce((acc, f) => ({ ...acc, [f.key]: getPath(v, f.key) || "" }), {})
          );
          setExistingDocs(v.documents || {});
          setVerifStatus(doc.verificationStatus || v.status || "");
          setRejectionReason(v.rejectionReason || "");
        }

        if (role === "Doctor" && doc.hospital) {
          if (typeof doc.hospital === "object") {
            setData((prev) => ({ ...prev, hospital: doc.hospital._id }));
            setHospitalQuery(doc.hospital.name || "");
          } else {
            setData((prev) => ({ ...prev, hospital: doc.hospital }));
          }
        }
      } catch {
        if (!cancelled) setError("Internal Server Error. Could not load profile.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [config, extraFields, verifFields, hasVerification, role, userid]);

  // ── Hospital picker (Doctor only) ─────────────────────────────────────────
  async function fetchHospitals(search = "") {
    setHospitalLoading(true);
    try {
      const res = await fetch(
        `${process.env.REACT_APP_BACKEND_SERVER}/api/hospital${search ? `?search=${encodeURIComponent(search)}` : ""}`,
        {
          method: "GET",
          headers: {
            "content-type": "application/json",
            authorization: localStorage.getItem("token"),
          },
        }
      );
      const json = await res.json();
      setHospitalOptions(Array.isArray(json.data) ? json.data : []);
    } catch {
      setHospitalOptions([]);
    } finally {
      setHospitalLoading(false);
    }
  }

  useEffect(() => {
    if (role === "Doctor") fetchHospitals();
  }, [role]);

  useEffect(() => {
    if (role !== "Doctor" || !data.hospital || hospitalQuery) return;
    const match = hospitalOptions.find((h) => h._id === data.hospital);
    if (match) setHospitalQuery(match.name);
  }, [role, data.hospital, hospitalOptions, hospitalQuery]);

  function handleHospitalQueryChange(e) {
    const value = e.target.value;
    setHospitalQuery(value);
    setHospitalDropdownOpen(true);
    setData((old) => ({ ...old, hospital: "" }));
    clearTimeout(hospitalSearchTimer.current);
    hospitalSearchTimer.current = setTimeout(() => fetchHospitals(value), 300);
  }

  function handleHospitalSelect(hospital) {
    setData((old) => ({ ...old, hospital: hospital._id }));
    setHospitalQuery(hospital.name);
    setHospitalDropdownOpen(false);
  }

  function handleHospitalBlur() {
    setTimeout(() => setHospitalDropdownOpen(false), 150);
  }

  // ── Consultation type, fee and duration handlers (Doctor only) ────────────
  // `data.consultationType` is an array of { mode, fees, avgDuration }. A mode
  // is only present if the doctor has checked it; unchecking removes the entry.
  function isConsultationTypeSelected(mode) {
    return data.consultationType?.some((c) => c.mode === mode);
  }

  function getConsultationFee(mode) {
    const entry = data.consultationType?.find((c) => c.mode === mode);
    return entry ? entry.fees : "";
  }

  function getConsultationDuration(mode) {
    const entry = data.consultationType?.find((c) => c.mode === mode);
    return entry?.avgDuration ?? "";
  }

  function toggleConsultationType(mode) {
    setData((old) => {
      const exists = old.consultationType?.some((c) => c.mode === mode);
      if (exists) {
        return { ...old, consultationType: old.consultationType.filter((c) => c.mode !== mode) };
      }
      return {
        ...old,
        consultationType: [...(old.consultationType || []), { mode, fees: "", avgDuration: "" }],
      };
    });
  }

  function updateConsultationFee(mode, fees) {
    setData((old) => ({
      ...old,
      consultationType: (old.consultationType || []).map((c) =>
        c.mode === mode ? { ...c, fees } : c
      ),
    }));
  }

  function updateConsultationDuration(mode, avgDuration) {
    setData((old) => ({
      ...old,
      consultationType: (old.consultationType || []).map((c) =>
        c.mode === mode ? { ...c, avgDuration } : c
      ),
    }));
  }

  // ── Generic field handlers ────────────────────────────────────────────────
  function handleChange(e) {
    const { name, value } = e.target;
    setData((old) => ({ ...old, [name]: value }));
  }

  function handleVerifChange(f, value) {
    setVerif((old) => ({ ...old, [f.key]: f.upper ? value.toUpperCase() : value }));
  }

  // Validates type and size, then stores the picked file(s) for that document
  function handleDocChange(doc, e) {
    const picked = Array.from(e.target.files || []);
    if (picked.length === 0) return;
    setError("");

    for (const file of picked) {
      const okType = doc.image
        ? file.type.startsWith("image/")
        : file.type.startsWith("image/") || file.type === "application/pdf";
      if (!okType) {
        setError(`${doc.label}: ${doc.image ? "only image files are allowed." : "only images or PDF files are allowed."}`);
        e.target.value = "";
        return;
      }
      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        setError(`${doc.label}: "${file.name}" is larger than ${MAX_FILE_MB} MB.`);
        e.target.value = "";
        return;
      }
    }

    setDocFiles((old) => ({ ...old, [doc.key]: doc.multiple ? picked : picked[0] }));
  }

  function clearDoc(key) {
    setDocFiles((old) => {
      const next = { ...old };
      delete next[key];
      return next;
    });
  }

  function hasDoc(doc) {
    const existing = existingDocs[doc.key];
    const hasExisting = Array.isArray(existing)
      ? existing.some((x) => !!slotUrl(x))
      : !!slotUrl(existing);
    return hasExisting || !!docFiles[doc.key];
  }

  const missingRequiredDocs = verifDocs.filter((d) => d.required && !hasDoc(d));
  const requiredDocs = verifDocs.filter((d) => d.required);
  const requiredDone = requiredDocs.length - missingRequiredDocs.length;
  const progress = requiredDocs.length ? Math.round((requiredDone / requiredDocs.length) * 100) : 0;
  const verifGroups = (VERIF_GROUPS[role] || []).map((g) => ({
    ...g,
    docs: g.keys.map((k) => verifDocs.find((d) => d.key === k)).filter(Boolean),
  }));

  // ── Avatar pick ───────────────────────────────────────────────────────────
  function handleAvatarChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setPicFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  // ── Geolocation ───────────────────────────────────────────────────────────
  async function getLocation() {
    setError("");
    setSuccess("");

    if (!("geolocation" in navigator)) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://api.geoapify.com/v1/geocode/reverse?lat=${latitude}&lon=${longitude}&apiKey=${GEOAPIFY_API_KEY}`
          );
          const result = await response.json();

          if (result.features?.length > 0) {
            const place = result.features[0].properties;
            setData((prev) => ({
              ...prev,
              address: place.address_line1 || "",
              city: place.city || place.town || place.village || "",
              state: place.state || "",
              pin: place.postcode || "",
            }));
          } else {
            setError("Could not determine an address from your location.");
          }
        } catch {
          setError("Failed to fetch address from location.");
        } finally {
          setLocating(false);
        }
      },
      () => {
        setError("Location permission denied.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  // ── Submit ────────────────────────────────────────────────────────────────
  async function postData(e) {
    e.preventDefault();
    setValidated(true);
    setError("");
    setSuccess("");
    if (!e.target.checkValidity()) return;

    if (role === "Doctor" && !data.hospital) {
      setError("Please select a hospital from the list.");
      return;
    }

    if (role === "Doctor" && (!data.consultationType || data.consultationType.length === 0)) {
      setError("Please select at least one consultation type and set its fee and average time.");
      return;
    }

    if (
      role === "Doctor" &&
      data.consultationType.some((c) => {
        const d = Number(c.avgDuration);
        return !(d >= MIN_DURATION && d <= MAX_DURATION);
      })
    ) {
      setError(
        `Enter an average consultation time between ${MIN_DURATION} and ${MAX_DURATION} minutes for each type.`
      );
      return;
    }

    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("email", data.email);
      formData.append("phone", data.phone);
      formData.append("address", data.address);
      formData.append("city", data.city);
      formData.append("state", data.state);
      formData.append(config.pinKey, data.pin);

      extraFields.forEach((f) => {
        if (f.key === "hospital") {
          formData.append("hospital", data.hospital);
        } else if (f.key === "consultationType") {
          // Sent as a JSON string; the backend parses it back on receipt.
          formData.append("consultationType", JSON.stringify(data.consultationType));
        } else if (f.key === "availableDays") {
          data.availableDays
            .split(",")
            .map((d) => d.trim())
            .filter(Boolean)
            .forEach((d) => formData.append("availableDays[]", d));
        } else {
          formData.append(f.key, data[f.key]);
        }
      });

      // Verification text fields (Doctor / Lab)
      verifFields.forEach((f) => formData.append(toFieldName(f.key), verif[f.key] ?? ""));

      // Verification documents: only newly picked files are sent. Documents
      // already on the server are left alone unless replaced here.
      verifDocs.forEach((d) => {
        const picked = docFiles[d.key];
        if (!picked) return;
        if (Array.isArray(picked)) picked.forEach((file) => formData.append(d.key, file));
        else formData.append(d.key, picked);
      });

      if (config.hasPic && picFile) formData.append("pic", picFile);

      const res = await fetch(
        `${process.env.REACT_APP_BACKEND_SERVER}/api/${config.apiPath}/${userid}`,
        {
          method: "PUT",
          headers: { authorization: localStorage.getItem("token") },
          body: formData,
        }
      );
      const json = await res.json();

      if (res.ok && (json.result === "Done" || json.data)) {
        localStorage.setItem("name", data.name);
        localStorage.setItem("email", data.email);
        localStorage.setItem("phone", data.phone);
        if (json.data?.pic) {
          localStorage.setItem("pic", config.picIsArray ? json.data.pic[0] : json.data.pic);
        }
        setSuccess("Profile updated successfully.");
        setTimeout(() => navigate("/profile"), 1200);
      } else {
        setError(
          json.reason?.email ||
          json.reason?.consultationType ||
          json.message ||
          "Update failed. Please try again."
        );
      }
    } catch {
      setError("Internal Server Error. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="container-fluid px-3 px-lg-4 py-4 text-center">
        <div className="spinner-border" role="status" aria-hidden="true" />
      </div>
    );
  }

  // One document row: label + hint on the left, status and upload button on the right
  function renderDocRow(doc) {
    const existing = existingDocs[doc.key];
    const existingList = (Array.isArray(existing) ? existing : existing ? [existing] : [])
      .map((x) => (typeof x === "string" ? { url: x } : x))
      .filter((x) => x?.url);
    const picked = docFiles[doc.key];
    const pickedList = Array.isArray(picked) ? picked : picked ? [picked] : [];
    const inputId = `doc-${doc.key}`;
    const stored = existingList[0];

    let badge;
    if (picked) {
      badge = <span className="badge bg-primary-subtle text-primary-emphasis">Ready to upload</span>;
    } else if (stored?.status) {
      badge = <span className={`badge ${DOC_BADGE[stored.status] || "bg-secondary"}`}>{stored.status}</span>;
    } else if (hasDoc(doc)) {
      badge = <span className="badge bg-success-subtle text-success-emphasis">Uploaded</span>;
    } else if (doc.required) {
      badge = <span className="badge bg-warning-subtle text-warning-emphasis">Missing</span>;
    } else {
      badge = <span className="badge bg-secondary-subtle text-secondary-emphasis">Optional</span>;
    }

    return (
      <div className="list-group-item px-0 py-3" key={doc.key}>
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md">
            <div className="fw-semibold">
              {doc.label} {doc.required && <span className="text-danger">*</span>}
            </div>
            <div className="small text-muted">
              {doc.hint ? `${doc.hint}. ` : ""}
              {doc.image ? "Image" : "Image or PDF"}, max {MAX_FILE_MB} MB
              {doc.multiple ? " each." : "."}
            </div>

            {pickedList.length > 0 && (
              <div className="small mt-1">
                {pickedList.map((file) => (
                  <div key={file.name} className="text-truncate">
                    <i className="bi bi-paperclip me-1"></i>
                    {file.name}
                  </div>
                ))}
                <button type="button" className="btn btn-link btn-sm p-0 text-danger" onClick={() => clearDoc(doc.key)}>
                  Remove selection
                </button>
              </div>
            )}

            {existingList.map((x, i) => (
              <div key={`${x.url}-${i}`} className="small mt-1">
                <a href={x.url} target="_blank" rel="noreferrer" className="text-truncate d-inline-block align-middle" style={{ maxWidth: "100%" }}>
                  <i className="bi bi-file-earmark-text me-1"></i>
                  {fileNameFromUrl(x.url)}
                </a>
                {pickedList.length > 0 && <span className="text-muted"> (will be replaced)</span>}
                {x.status === "Rejected" && x.remarks && (
                  <div className="text-danger">Reason: {x.remarks}</div>
                )}
              </div>
            ))}
          </div>

          <div className="col-12 col-md-auto d-flex align-items-center gap-2">
            {badge}
            <input
              id={inputId}
              className="d-none"
              type="file"
              accept={doc.image ? "image/*" : "image/*,application/pdf"}
              multiple={!!doc.multiple}
              onChange={(e) => handleDocChange(doc, e)}
            />
            <label htmlFor={inputId} className="btn btn-outline-primary btn-sm mb-0">
              <i className="bi bi-upload me-1"></i>
              {hasDoc(doc) ? "Replace" : "Upload"}
            </label>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="container-fluid px-3 px-lg-4 py-4">

      {/* Page heading */}
      <div className="page-heading mb-4">
        <div className="page-heading-copy">
          <span className="page-icon">
            <i className="bi bi-person-gear" aria-hidden="true"></i>
          </span>
          <div>
            <p className="eyebrow mb-1">Account</p>
            <h1 className="h3 mb-1">Update Profile</h1>
            <p className="text-muted mb-0">Edit your {config.label.toLowerCase()} details and save changes.</p>
          </div>
        </div>
        <div className="page-heading-actions">
          <button className="btn btn-outline-secondary" type="button" onClick={() => navigate("/profile")}>
            <i className="bi bi-arrow-left me-1"></i> Back to Profile
          </button>
        </div>
      </div>

      <div className="row g-3">

        {/* ── Avatar sidebar ── */}
        <div className="col-12 col-lg-4">
          <div className="panel h-100 text-center profile-card">

            <div className="profile-cover">
              <img
                src="/images/png/dasher-ui-bootstrap-5.jpg"
                alt="cover"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            <div className="position-relative d-inline-block">
              {previewUrl ? (
                <img className="avatar-img avatar-xl profile-photo" src={previewUrl} alt={data.name} style={{ objectFit: "cover" }} />
              ) : (
                <div
                  className="avatar-img avatar-xl profile-photo d-flex align-items-center justify-content-center fw-bold fs-4"
                  style={{ background: "var(--bs-primary)", color: "#fff", userSelect: "none" }}
                >
                  {initials}
                </div>
              )}

              {config.hasPic && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm rounded-circle p-0 d-flex align-items-center justify-content-center"
                  onClick={() => fileRef.current.click()}
                  title="Change profile picture"
                  aria-label="Change profile picture"
                  style={{
                    width: 30, height: 30, position: "absolute", right: -4, bottom: 0,
                    border: "2px solid var(--bs-body-bg, #fff)", zIndex: 5,
                  }}
                >
                  <i className="bi bi-camera-fill" style={{ fontSize: ".8rem" }}></i>
                </button>
              )}
            </div>

            <h2 className="h5 mt-3 mb-1">{data.name || "Your Name"}</h2>
            <p className="text-muted mb-2">{config.label}</p>

            {hasVerification && verifStatus && (
              <p className="mb-3">
                <span className={`badge ${STATUS_BADGE[verifStatus] || "bg-secondary"}`}>
                  <i className="bi bi-shield-check me-1"></i>
                  Verification: {verifStatus}
                </span>
              </p>
            )}

            {config.hasPic && (
              <>
                <input ref={fileRef} type="file" accept="image/*" className="d-none" onChange={handleAvatarChange} />
                <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => fileRef.current.click()}>
                  <i className="bi bi-camera me-1"></i> Change Photo
                </button>

                {picFile && (
                  <p className="text-muted small mt-2 mb-0">
                    <i className="bi bi-check-circle-fill text-success me-1"></i>
                    {picFile.name}
                  </p>
                )}
              </>
            )}

            <div className="d-grid gap-2 mt-4">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => formRef.current?.requestSubmit()}
                disabled={isSaving}
              >
                <i className="bi bi-check2-circle me-1"></i> Update Profile
              </button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => navigate("/forgot-password")}>
                <i className="bi bi-key me-1"></i> Forgot Password
              </button>
            </div>

            <div className="info-list mt-4 text-start">
              {data.address && (
                <div>
                  <span><i className="bi bi-house-door me-1"></i> Street Address</span>
                  <strong>{data.address}</strong>
                </div>
              )}
              {data.pin && (
                <div>
                  <span><i className="bi bi-pin-map me-1"></i> Pincode</span>
                  <strong>{data.pin}</strong>
                </div>
              )}
              {data.city && (
                <div>
                  <span><i className="bi bi-buildings me-1"></i> City</span>
                  <strong>{data.city}</strong>
                </div>
              )}
              {data.state && (
                <div>
                  <span><i className="bi bi-bank me-1"></i> State</span>
                  <strong>{data.state}</strong>
                </div>
              )}
              {data.phone && (
                <div>
                  <span><i className="bi bi-telephone me-1"></i> Phone</span>
                  <strong>{data.phone}</strong>
                </div>
              )}
              {data.email && (
                <div>
                  <span><i className="bi bi-envelope me-1"></i> Email</span>
                  <strong className="text-truncate" style={{ maxWidth: "min(200px, 55vw)" }}>
                    {data.email}
                  </strong>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Edit form ── */}
        <div className="col-12 col-lg-8">
          <form
            ref={formRef}
            className={`panel needs-validation${validated ? " was-validated" : ""}`}
            noValidate
            onSubmit={postData}
          >
            <div className="panel-header">
              <div>
                <h2 className="h5 mb-1 section-title">
                  <i className={`bi ${config.icon}`} aria-hidden="true"></i>
                  <span>{config.label} Settings</span>
                </h2>
                <p className="text-muted mb-0">Update your account profile and contact details.</p>
              </div>
            </div>

            {success && (
              <div className="alert alert-success py-2 d-flex align-items-center gap-2 mt-3" role="alert">
                <i className="bi bi-check-circle-fill"></i> {success}
              </div>
            )}
            {error && (
              <div className="alert alert-danger py-2 d-flex align-items-center gap-2 mt-3" role="alert">
                <i className="bi bi-exclamation-triangle-fill"></i> {error}
              </div>
            )}

            {/* ── Section: Personal Info ── */}
            <h3 className="h6 text-muted mt-3 mb-2 text-uppercase" style={{ letterSpacing: ".05em" }}>
              <i className="bi bi-person me-1"></i> Personal Info
            </h3>
            <div className="row g-3">

              <div className="col-md-6">
                <label className="form-label" htmlFor="upName">
                  Full Name <span className="text-danger">*</span>
                </label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-person"></i></span>
                  <input className="form-control" id="upName" name="name" type="text" value={data.name} onChange={handleChange} placeholder="Full name" required />
                  <div className="invalid-feedback">Full name is required.</div>
                </div>
              </div>

              {config.hasUsername && (
                <div className="col-md-6">
                  <label className="form-label" htmlFor="upUsername">Username</label>
                  <div className="input-group">
                    <span className="input-group-text">@</span>
                    <input className="form-control bg-body-secondary" id="upUsername" name="username" type="text" value={data.username} readOnly />
                  </div>
                  <div className="form-text text-muted">
                    <i className="bi bi-lock me-1"></i>Username cannot be changed.
                  </div>
                </div>
              )}

              <div className="col-md-6">
                <label className="form-label" htmlFor="upEmail">
                  Email Address <span className="text-danger">*</span>
                </label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-envelope"></i></span>
                  <input className="form-control" id="upEmail" name="email" type="email" value={data.email} onChange={handleChange} placeholder="you@example.com" required />
                  <div className="invalid-feedback">Enter a valid email address.</div>
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="upPhone">
                  Phone Number <span className="text-danger">*</span>
                </label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-telephone"></i></span>
                  <input className="form-control" id="upPhone" name="phone" type="tel" value={data.phone} onChange={handleChange} placeholder="+1 234 567 8900" required />
                  <div className="invalid-feedback">Phone number is required.</div>
                </div>
              </div>

            </div>

            {/* ── Section: role-specific details ── */}
            {extraFields.length > 0 && (
              <>
                <h3 className="h6 text-muted mt-4 mb-2 text-uppercase" style={{ letterSpacing: ".05em" }}>
                  <i className={`bi ${config.icon} me-1`}></i> {config.label} Details
                </h3>
                <div className="row g-3">
                  {extraFields.map((f) => (
                    <div
                      className={
                        ["textarea", "hospital-select", "consultation-fees"].includes(f.type)
                          ? "col-12"
                          : "col-md-6"
                      }
                      key={f.key}
                    >
                      <label className="form-label" htmlFor={`up-${f.key}`}>
                        {f.label} {f.required && <span className="text-danger">*</span>}
                      </label>
                      {f.type === "textarea" ? (
                        <textarea className="form-control" id={`up-${f.key}`} name={f.key} rows={3} value={data[f.key]} onChange={handleChange} required={!!f.required} />
                      ) : f.type === "hospital-select" ? (
                        <div className="position-relative" ref={hospitalFieldRef}>
                          <div className="input-group">
                            <span className="input-group-text"><i className={`bi ${f.icon}`}></i></span>
                            <input
                              className="form-control"
                              id={`up-${f.key}`}
                              type="text"
                              autoComplete="off"
                              value={hospitalQuery}
                              onChange={handleHospitalQueryChange}
                              onFocus={() => setHospitalDropdownOpen(true)}
                              onBlur={handleHospitalBlur}
                              placeholder="Search for a hospital…"
                              required={!!f.required}
                            />
                            {hospitalLoading && (
                              <span className="input-group-text">
                                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                              </span>
                            )}
                          </div>

                          {hospitalDropdownOpen && (
                            <div className="list-group position-absolute w-100 shadow-sm" style={{ zIndex: 20, maxHeight: 220, overflowY: "auto" }}>
                              {hospitalOptions.length === 0 && !hospitalLoading && (
                                <div className="list-group-item text-muted small">No hospitals found.</div>
                              )}
                              {hospitalOptions.map((h) => (
                                <button
                                  type="button"
                                  key={h._id}
                                  className="list-group-item list-group-item-action d-flex align-items-center gap-2"
                                  onClick={() => handleHospitalSelect(h)}
                                >
                                  <i className="bi bi-hospital text-muted"></i>
                                  <span>
                                    <span className="d-block">{h.name}</span>
                                    {h.city && <span className="d-block small text-muted">{h.city}</span>}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : f.type === "consultation-fees" ? (
                        <div className="border rounded p-3">
                          {CONSULTATION_TYPES.map((mode) => {
                            const selected = isConsultationTypeSelected(mode);
                            return (
                              <div className="d-flex align-items-center flex-wrap gap-2 mb-2" key={mode}>
                                <div className="form-check flex-shrink-0" style={{ minWidth: 175 }}>
                                  <input className="form-check-input" type="checkbox" id={`ct-${mode}`} checked={selected} onChange={() => toggleConsultationType(mode)} />
                                  <label className="form-check-label" htmlFor={`ct-${mode}`}>{mode}</label>
                                </div>
                                {selected && (
                                  <>
                                    <div className="input-group input-group-sm" style={{ maxWidth: 150 }}>
                                      <span className="input-group-text">₹</span>
                                      <input
                                        type="number"
                                        min="0"
                                        className="form-control"
                                        placeholder="Fee"
                                        value={getConsultationFee(mode)}
                                        onChange={(e) => updateConsultationFee(mode, e.target.value)}
                                        required
                                      />
                                    </div>
                                    <div className="input-group input-group-sm" style={{ maxWidth: 170 }}>
                                      <span className="input-group-text">
                                        <i className="bi bi-stopwatch"></i>
                                      </span>
                                      <input
                                        type="number"
                                        min={MIN_DURATION}
                                        max={MAX_DURATION}
                                        className="form-control"
                                        placeholder="Avg time"
                                        value={getConsultationDuration(mode)}
                                        onChange={(e) => updateConsultationDuration(mode, e.target.value)}
                                        required
                                      />
                                      <span className="input-group-text">min</span>
                                    </div>
                                  </>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="input-group">
                          <span className="input-group-text"><i className={`bi ${f.icon}`}></i></span>
                          <input className="form-control" id={`up-${f.key}`} name={f.key} type={f.type} value={data[f.key]} onChange={handleChange} required={!!f.required} />
                        </div>
                      )}
                      {f.hint && <div className="form-text text-muted">{f.hint}</div>}
                      {f.required && <div className="invalid-feedback">{f.label} is required.</div>}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* ── Section: Verification details (Doctor / Lab) ── */}
            {hasVerification && (
              <>
                <hr className="my-4" />

                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-1">
                  <h3 className="h6 text-muted mb-0 text-uppercase" style={{ letterSpacing: ".05em" }}>
                    <i className="bi bi-shield-check me-1"></i> Verification Details
                  </h3>
                  {verifStatus && (
                    <span className={`badge ${STATUS_BADGE[verifStatus] || "bg-secondary"}`}>{verifStatus}</span>
                  )}
                </div>
                <p className="text-muted small mb-3">
                  Your profile appears to patients after every required document is approved.
                </p>

                <div className="border rounded p-3 mb-3">
                  <div className="d-flex justify-content-between small mb-1">
                    <span className="text-muted">Required documents uploaded</span>
                    <strong>{requiredDone} / {requiredDocs.length}</strong>
                  </div>
                  <div className="progress" style={{ height: 8 }}>
                    <div
                      className={`progress-bar ${progress === 100 ? "bg-success" : ""}`}
                      role="progressbar"
                      style={{ width: `${progress}%` }}
                      aria-valuenow={progress}
                      aria-valuemin="0"
                      aria-valuemax="100"
                    />
                  </div>
                </div>

                {(verifStatus === "Rejected" || verifStatus === "Resubmission") && (
                  <div className="alert alert-warning py-2 d-flex gap-2" role="alert">
                    <i className="bi bi-exclamation-circle-fill"></i>
                    <div>
                      <strong>
                        {verifStatus === "Resubmission"
                          ? role === "Doctor"
                            ? "Some documents were rejected. Re-upload the ones marked Rejected below."
                            : "Please resubmit your documents."
                          : "Your verification was rejected."}
                      </strong>
                      {rejectionReason && <div className="small">Reason: {rejectionReason}</div>}
                    </div>
                  </div>
                )}

                {verifStatus === "Approved" && (
                  <div className="alert alert-success py-2 small" role="alert">
                    <i className="bi bi-patch-check-fill me-1"></i>
                    Your account is verified. Replacing a document sends only that document back for review.
                  </div>
                )}

                <div className="row g-3">
                  {verifFields.map((f) => (
                    <div className="col-md-6" key={f.key}>
                      <label className="form-label" htmlFor={`vf-${f.key}`}>
                        {f.label} {f.required && <span className="text-danger">*</span>}
                      </label>
                      <div className="input-group">
                        <span className="input-group-text"><i className={`bi ${f.icon}`}></i></span>
                        <input
                          className="form-control"
                          id={`vf-${f.key}`}
                          type="text"
                          value={verif[f.key] ?? ""}
                          onChange={(e) => handleVerifChange(f, e.target.value)}
                          required={!!f.required}
                          pattern={f.pattern}
                          maxLength={f.maxLength}
                        />
                        <div className="invalid-feedback">
                          {f.pattern ? `Enter a valid ${f.label.toLowerCase()}.` : `${f.label} is required.`}
                        </div>
                      </div>
                      {f.hint && <div className="form-text text-muted">{f.hint}</div>}
                    </div>
                  ))}
                </div>

                <hr className="my-4" />

                {/* ── Section: Document upload ── */}
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-1">
                  <h3 className="h6 text-muted mb-0 text-uppercase" style={{ letterSpacing: ".05em" }}>
                    <i className="bi bi-cloud-arrow-up me-1"></i> Document Upload
                  </h3>
                  {missingRequiredDocs.length > 0 && (
                    <span className="badge bg-warning-subtle text-warning-emphasis">
                      {missingRequiredDocs.length} required missing
                    </span>
                  )}
                </div>
                <p className="text-muted small mb-3">
                  Pick a file for each document, then press Save Changes. Fields marked * are required.
                </p>

                {verifGroups.map((g) => {
                  const done = g.docs.filter((d) => hasDoc(d)).length;
                  return (
                    <div className="mb-4" key={g.title}>
                      <h4 className="h6 mb-0 d-flex align-items-center gap-2">
                        <i className={`bi ${g.icon} text-primary`}></i>
                        {g.title}
                        <span className="badge bg-secondary-subtle text-secondary-emphasis">
                          {done}/{g.docs.length}
                        </span>
                      </h4>
                      <div className="list-group list-group-flush border-top mt-2">
                        {g.docs.map(renderDocRow)}
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {/* ── Section: Address Details ── */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-4 mb-2">
              <h3 className="h6 text-muted mb-0 text-uppercase" style={{ letterSpacing: ".05em" }}>
                <i className="bi bi-geo-alt me-1"></i> Address Details
              </h3>
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={getLocation} disabled={locating}>
                {locating ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true" />
                    Locating…
                  </>
                ) : (
                  <>
                    <i className="bi bi-crosshair me-1"></i> Use My Location
                  </>
                )}
              </button>
            </div>
            <div className="row g-3">

              <div className="col-12">
                <label className="form-label" htmlFor="upAddress">Street Address</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-house"></i></span>
                  <input className="form-control" id="upAddress" name="address" type="text" value={data.address} onChange={handleChange} placeholder="123 Main Street" />
                </div>
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="upCity">City</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-building"></i></span>
                  <input className="form-control" id="upCity" name="city" type="text" value={data.city} onChange={handleChange} placeholder="City" />
                </div>
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="upState">State</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-map"></i></span>
                  <input className="form-control" id="upState" name="state" type="text" value={data.state} onChange={handleChange} placeholder="State" />
                </div>
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="upPin">PIN Code</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-pin-map"></i></span>
                  <input className="form-control" id="upPin" name="pin" type="text" value={data.pin} onChange={handleChange} placeholder="123456" maxLength={6} />
                </div>
              </div>

            </div>

            <hr className="my-4" />

            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-2">
              <button type="button" className="btn btn-outline-secondary order-2 order-sm-1" onClick={() => navigate("/profile")}>
                <i className="bi bi-x-circle me-1"></i> Cancel
              </button>
              <button type="submit" className="btn btn-primary order-1 order-sm-2" disabled={isSaving}>
                {isSaving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                    Saving…
                  </>
                ) : (
                  <>
                    <i className="bi bi-check2-circle me-1"></i> Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}