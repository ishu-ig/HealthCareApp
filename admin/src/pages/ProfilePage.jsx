import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DocumentsModal from "./DocumentsModal";

// Central place to describe how each role maps to its API endpoint, icon,
// and label. Add a new role here and the rest of the component adapts
// automatically — no other code needs to change.
const ROLE_CONFIG = {
  User: { apiPath: "user", icon: "bi-person", label: "User" },
  Doctor: { apiPath: "doctor", icon: "bi-heart-pulse", label: "Doctor" },
  Nurse: { apiPath: "nurse", icon: "bi-bandaid", label: "Nurse" },
  Lab: { apiPath: "lab", icon: "bi-droplet-half", label: "Lab" },
  Hospital: { apiPath: "hospital", icon: "bi-hospital", label: "Hospital" },
  Admin: { apiPath: "user", icon: "bi-person-workspace", label: "Admin" },
  "Super Admin": { apiPath: "user", icon: "bi-shield-lock-fill", label: "Super Admin" },
};

// Badge color per role, mirrors ProfilePage's roleBadgeColor map.
const ROLE_BADGE_COLOR = {
  Doctor: "text-bg-primary",
  Nurse: "text-bg-warning",
  Lab: "text-bg-info",
  Hospital: "text-bg-danger",
  User: "text-bg-secondary",
  Admin: "text-bg-dark",
  "Super Admin": "text-bg-dark",
};

// Extra fields shown in the role-specific "Details" panel, beyond the
// common name/email/phone/address/city/state/bio that every role has.
// { key: field name on the fetched doc, label, icon, format? }
//
// NOTE: Doctor's fee info doesn't live on a flat `fees` field — it's stored
// as `consultationType`, an array of { mode, fees, avgDuration } entries
// (one per way the doctor can be consulted). That, plus the hospital
// affiliation, is rendered separately below rather than through this list.
const DETAIL_FIELDS = {
  Doctor: [
    { key: "qualification", label: "Qualification", icon: "bi-mortarboard" },
    { key: "experience", label: "Experience", icon: "bi-briefcase", format: (v) => `${v} yrs` },
  ],
  Nurse: [
    { key: "qualification", label: "Qualification", icon: "bi-mortarboard" },
    { key: "experience", label: "Experience", icon: "bi-briefcase", format: (v) => `${v} yrs` },
    { key: "fees", label: "Fees", icon: "bi-cash", format: (v) => `₹${v}` },
  ],
  Lab: [
    { key: "openingTime", label: "Opens", icon: "bi-clock" },
    { key: "closingTime", label: "Closes", icon: "bi-clock-history" },
    {
      key: "availableDays",
      label: "Available Days",
      icon: "bi-calendar-week",
      format: (v) => (Array.isArray(v) ? v.join(", ") : v),
    },
  ],
  Hospital: [
    { key: "establishYear", label: "Established", icon: "bi-calendar3" },
    { key: "accreditation", label: "Accreditation", icon: "bi-patch-check" },
    { key: "emergencyContact", label: "Emergency Contact", icon: "bi-telephone-outbound" },
  ],
  User: [],
  Admin: [],
  "Super Admin": [],
};

// Formats an ISO date string (e.g. a mongoose timestamp) into something
// readable, or returns null if the value is missing/unparseable so callers
// can just skip rendering it.
function formatDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

// Normalizes a role string coming off the URL (lowercase, hyphenated, or
// %20-encoded — e.g. "super-admin", "super admin") into the Title Case form
// used as keys in ROLE_CONFIG (e.g. "Super Admin").
function normalizeRole(rawRole) {
  if (!rawRole) return rawRole;
  return rawRole
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

// Role and id both come from the route, e.g. a shared route like
// /profile/:role/:id — no props needed, this component is fully
// self-contained off the URL.
export default function ProfilePage() {
  const params = useParams();
  const navigate = useNavigate();

  const rawRole = params.role;
  const role = normalizeRole(rawRole);
  const id = params._id || params.id;
  const config = ROLE_CONFIG[role];

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [docsOpen, setDocsOpen] = useState(false);

  useEffect(() => {
    if (!config) {
      setError(`Unknown profile type: "${rawRole}"`);
      setLoading(false);
      return;
    }
    if (!id) {
      setError("Missing profile id.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    (async () => {
      setLoading(true);
      setError("");
      try {
        // Doctor/Nurse/Lab/Hospital each store their details on their own
        // document. Admin/Super Admin/User share the User collection,
        // distinguished by the `role` field on the document itself.
        const res = await fetch(
          `${process.env.REACT_APP_BACKEND_SERVER}/api/${config.apiPath}/${id}`,
          {
            headers: {
              "content-type": "application/json",
              authorization: localStorage.getItem("token") || "",
            },
          }
        );
        const json = await res.json();

        if (cancelled) return;

        if (!res.ok || !json.data) {
          setError(json.message || "Profile not found.");
          setLoading(false);
          return;
        }
        setData(json.data);
      } catch (err) {
        if (!cancelled) setError("Could not load this profile.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, role, rawRole, config]);

  if (loading) {
    return (
      <div className="container-fluid px-3 px-lg-4 py-4 text-center">
        <div className="spinner-border" role="status" aria-hidden="true" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="alert alert-danger">{error || "Profile not found."}</div>
        <button className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
          <i className="bi bi-arrow-left me-1"></i>Go back
        </button>
      </div>
    );
  }

  const initials =
    data.name
      ?.split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?";

  const detailFields = (DETAIL_FIELDS[role] || []).filter(
    (f) => data[f.key] !== undefined && data[f.key] !== null && data[f.key] !== ""
  );

  const roleBadgeColor = ROLE_BADGE_COLOR[role] || "text-bg-secondary";

  // `data.hospital` may come back populated (an object with a name) or as a
  // bare ObjectId string — handle both so the affiliation still renders.
  const hospitalName =
    role === "Doctor" && data.hospital
      ? typeof data.hospital === "object"
        ? data.hospital.name
        : null
      : null;

  const consultationTypes =
    role === "Doctor" && Array.isArray(data.consultationType) ? data.consultationType : [];

  const memberSince = formatDate(data.createdAt);
  const lastUpdated = formatDate(data.updatedAt);

  // Documents are only returned by the API to the owner or an admin
  const hasDocuments = (role === "Doctor" || role === "Lab") && !!data.verification;
  const overallStatus = data.verificationStatus || data.verification?.status || "";

  const updatePath = `/${encodeURIComponent(localStorage.getItem("role") || role || "user")}/${id}/UpdateProfile`;

  return (
    <div className="container-fluid px-3 px-lg-4 py-4">

      <div className="page-heading mb-4">
        <div className="page-heading-copy">
          <span className="page-icon">
            <i className={`bi ${config.icon}`} aria-hidden="true"></i>
          </span>
          <div>
            <p className="eyebrow mb-1">Profile</p>
            <h1 className="h3 mb-1">{data.name}</h1>
            <p className="text-muted mb-0">{config.label} account details.</p>
          </div>
        </div>
      </div>

      <div className="row g-3">

        {/* ── Left card ── */}
        <div className="col-12 col-lg-4">
          <div className="panel h-100 text-center profile-card">

            <div className="profile-cover">
              <img
                src="/images/png/dasher-ui-bootstrap-5.jpg"
                alt="cover"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            {data.pic ? (
              <img
                className="avatar-img avatar-xl profile-photo"
                src={Array.isArray(data.pic) ? data.pic[0] : data.pic}
                alt={data.name}
              />
            ) : (
              <div
                className="avatar-img avatar-xl profile-photo d-flex align-items-center justify-content-center fw-bold fs-4"
                style={{ background: "var(--bs-primary)", color: "#fff", userSelect: "none" }}
              >
                {initials}
              </div>
            )}

            <h2 className="h5 mt-3 mb-1">{data.name}</h2>
            <p className="text-muted mb-3">{config.label}</p>

            <div className="d-flex justify-content-center gap-2 flex-wrap">
              <span className={`badge ${roleBadgeColor}`}>{config.label}</span>
              <span className="badge text-bg-success">
                <i className="bi bi-patch-check-fill me-1"></i>Active
              </span>
            </div>

            <div className="info-list mt-4 text-start">

              {data.address && (
                <div>
                  <span><i className="bi bi-house-door me-1"></i> Street Address</span>
                  <strong>{data.address}</strong>
                </div>
              )}

              {(data.pin || data.pincode) && (
                <div>
                  <span><i className="bi bi-pin-map me-1"></i> Pincode</span>
                  <strong>{data.pin || data.pincode}</strong>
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

              {memberSince && (
                <div>
                  <span><i className="bi bi-calendar-check me-1"></i> Member Since</span>
                  <strong>{memberSince}</strong>
                </div>
              )}

            </div>

            {/* ── Profile actions ── */}
            <div className="d-flex justify-content-center gap-2 flex-wrap mt-4">
              <button className="btn btn-primary btn-sm" onClick={() => navigate(updatePath)}>
                <i className="bi bi-pencil-square me-1"></i>Update Profile
              </button>
              {hasDocuments && (
                <button className="btn btn-outline-primary btn-sm" onClick={() => setDocsOpen(true)}>
                  <i className="bi bi-folder2-open me-1"></i>View Documents
                </button>
              )}
              <button className="btn btn-outline-secondary btn-sm" onClick={() => navigate("/forgot-password")}>
                <i className="bi bi-key me-1"></i>Forgot Password
              </button>
            </div>

          </div>
        </div>

        {/* ── Right: account summary ── */}
        <div className="col-12 col-lg-8 d-flex flex-column gap-3">

          <div className="panel">
            <div className="panel-header">
              <div>
                <h2 className="h5 mb-1 section-title">
                  <i className="bi bi-person-lines-fill" aria-hidden="true"></i>
                  <span>Account Overview</span>
                </h2>
                <p className="text-muted mb-0">A summary of this profile.</p>
              </div>
            </div>

            <div className="row g-3 mt-1">
              <InfoRow icon="bi-person" label="Full Name" value={data.name} />
              {data.username && <InfoRow icon="bi-at" label="Username" value={data.username} />}
              <InfoRow icon="bi-envelope" label="Email" value={data.email} />
              <InfoRow icon="bi-telephone" label="Phone" value={data.phone} />
              <InfoRow icon="bi-house-door" label="Address" value={data.address} />
              <InfoRow icon="bi-geo-alt" label="City" value={data.city} />
              <InfoRow icon="bi-map" label="State" value={data.state} />
              <InfoRow icon="bi-pin-map" label="Pincode" value={data.pin || data.pincode} />
              <InfoRow icon="bi-shield-check" label="Role" value={config.label} />
              <InfoRow icon="bi-toggle-on" label="Status" value="Active" />
              {hasDocuments && overallStatus && (
                <InfoRow icon="bi-patch-check" label="Verification" value={overallStatus} />
              )}
              {memberSince && <InfoRow icon="bi-calendar-check" label="Member Since" value={memberSince} />}
              {lastUpdated && <InfoRow icon="bi-clock-history" label="Last Updated" value={lastUpdated} />}
            </div>
          </div>

          {(data.bio || detailFields.length > 0 || hospitalName || consultationTypes.length > 0) && (
            <div className="panel">
              <div className="panel-header">
                <h2 className="h5 mb-1 section-title">
                  <i className={`bi ${config.icon}`} aria-hidden="true"></i>
                  <span>{config.label} Details</span>
                </h2>
              </div>
              <div className="row g-3 mt-1">
                {data.bio && (
                  <div className="col-12">
                    <div className="text-muted small">Bio</div>
                    <div>{data.bio}</div>
                  </div>
                )}

                {hospitalName && (
                  <InfoRow icon="bi-hospital" label="Affiliated Hospital" value={hospitalName} />
                )}

                {detailFields.map((f) => (
                  <InfoRow
                    key={f.key}
                    icon={f.icon}
                    label={f.label}
                    value={f.format ? f.format(data[f.key]) : data[f.key]}
                  />
                ))}

                {consultationTypes.length > 0 && (
                  <div className="col-12">
                    <div className="text-muted small mb-2">Consultation Fees &amp; Duration</div>
                    <div className="d-flex flex-wrap gap-2">
                      {consultationTypes.map((c) => (
                        <span
                          key={c.mode}
                          className="badge text-bg-light border d-inline-flex align-items-center gap-1 py-2 px-3"
                        >
                          <i className="bi bi-cash-coin text-primary"></i>
                          {c.mode}
                          <strong className="ms-1">₹{c.fees}</strong>
                          {c.avgDuration ? (
                            <span className="text-muted ms-1">
                              <i className="bi bi-stopwatch me-1"></i>
                              {c.avgDuration} min
                            </span>
                          ) : null}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="panel">
            <div className="panel-header">
              <div>
                <h2 className="h5 mb-1 section-title">
                  <i className="bi bi-lightning" aria-hidden="true"></i>
                  <span>Quick Actions</span>
                </h2>
              </div>
            </div>
            <div className="d-flex flex-wrap gap-2 mt-2">
              <button className="btn btn-primary" onClick={() => navigate(updatePath)}>
                <i className="bi bi-pencil-square me-1"></i>Update Profile
              </button>
              {hasDocuments && (
                <button className="btn btn-outline-primary" onClick={() => setDocsOpen(true)}>
                  <i className="bi bi-folder2-open me-1"></i>View Documents
                </button>
              )}
              <button className="btn btn-outline-secondary" onClick={() => navigate("/forgot-password")}>
                <i className="bi bi-key me-1"></i>Forgot Password
              </button>
              <button className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
                <i className="bi bi-arrow-left me-1"></i>Go Back
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* ── Uploaded documents popup ── */}
      {docsOpen && (
        <DocumentsModal
          role={role}
          verification={data.verification}
          overallStatus={overallStatus}
          onClose={() => setDocsOpen(false)}
        />
      )}
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="col-12 col-sm-6">
      <div className="d-flex align-items-start gap-2">
        <span
          className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
          style={{
            width: 32, height: 32,
            background: "var(--bs-primary-bg-subtle, rgba(var(--bs-primary-rgb),.1))",
            color: "var(--bs-primary)",
          }}
        >
          <i className={`bi ${icon}`} aria-hidden="true"></i>
        </span>
        <div>
          <div className="text-muted small">{label}</div>
          <div className="fw-semibold">{value}</div>
        </div>
      </div>
    </div>
  );
}