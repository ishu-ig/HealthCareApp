import React, { useEffect } from "react";

// Label for every document key, per role
const DOC_LABELS = {
    Doctor: {
        identityProof: "Identity Proof (Aadhaar / Govt ID)",
        profilePhoto: "Passport-size Photograph",
        mbbsDegree: "MBBS Degree Certificate",
        mbbsMarksheet: "MBBS Marksheet",
        registrationCertificate: "Medical Registration Certificate",
        internshipCertificate: "Internship Completion Certificate",
        tenthCertificate: "10th Certificate (DOB proof)",
        signature: "Signature",
        additionalQualification: "Additional Qualification",
        experienceCertificate: "Experience Certificate",
    },
    Lab: {
        ownerAadhaar: "Owner Aadhaar Card",
        ownerPan: "Owner PAN Card",
        labRegistrationCertificate: "Laboratory Registration Certificate",
        clinicalEstablishmentRegistration: "Clinical Establishment Registration",
        nablAccreditationCertificate: "NABL Accreditation Certificate",
        staffQualification: "Pathologist / Lab Technician Qualification",
        pathologistRegistrationCertificate: "Pathologist Registration Certificate",
        shopEstablishmentCertificate: "Shop & Establishment Certificate",
        gstCertificate: "GST Registration Certificate",
        addressProof: "Laboratory Address Proof",
        interiorPhotos: "Laboratory Interior Photos",
        cancelledCheque: "Bank Account / Cancelled Cheque",
    },
};

const STATUS_BADGE = {
    Incomplete: "bg-secondary",
    "Not Submitted": "bg-secondary",
    Pending: "bg-warning text-dark",
    Approved: "bg-success",
    Rejected: "bg-danger",
    Resubmission: "bg-info text-dark",
};

// A stored document is { url, status, remarks } (Doctor) or a plain url string (Lab)
const toSlot = (x) => (typeof x === "string" ? { url: x } : x);
const isImage = (url) =>
    /\.(jpe?g|png|webp|gif)(\?|$)/i.test(url) ||
    (url.includes("/image/upload/") && !/\.pdf(\?|$)/i.test(url));
const fileName = (u) => decodeURIComponent((u || "").split("/").pop().split("?")[0]) || "file";

export default function DocumentsModal({ role, verification, overallStatus, onClose }) {
    const labels = DOC_LABELS[role] || {};
    const docs = verification?.documents || {};

    // Close on Escape and lock page scroll while open
    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = prev;
        };
    }, [onClose]);

    const rows = Object.keys(labels).map((key) => {
        const raw = docs[key];
        const list = (Array.isArray(raw) ? raw : raw ? [raw] : []).map(toSlot).filter((s) => s?.url);
        return { key, label: labels[key], list };
    });
    const uploadedCount = rows.filter((r) => r.list.length > 0).length;

    return (
        <>
            <div className="modal-backdrop fade show" onClick={onClose} />
            <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true" onClick={onClose}>
                <div
                    className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="modal-content">
                        <div className="modal-header">
                            <div>
                                <h5 className="modal-title">
                                    <i className="bi bi-folder2-open me-2"></i>Uploaded Documents
                                </h5>
                                <div className="small text-muted">
                                    {uploadedCount} of {rows.length} uploaded
                                    {overallStatus && (
                                        <span className={`badge ms-2 ${STATUS_BADGE[overallStatus] || "bg-secondary"}`}>
                                            {overallStatus}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
                        </div>

                        <div className="modal-body">
                            {role === "Doctor" && (verification?.registrationNumber || verification?.medicalCouncil) && (
                                <div className="border rounded p-3 mb-3 small">
                                    {verification.registrationNumber && (
                                        <div>
                                            <span className="text-muted">Registration No:</span>{" "}
                                            <strong>{verification.registrationNumber}</strong>
                                        </div>
                                    )}
                                    {verification.medicalCouncil && (
                                        <div>
                                            <span className="text-muted">Medical Council:</span>{" "}
                                            <strong>{verification.medicalCouncil}</strong>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="row g-3">
                                {rows.map(({ key, label, list }) => (
                                    <div className="col-md-6" key={key}>
                                        <div className="border rounded p-3 h-100">
                                            <div className="fw-semibold small mb-2">{label}</div>

                                            {list.length === 0 ? (
                                                <span className="badge bg-secondary-subtle text-secondary-emphasis">Not uploaded</span>
                                            ) : (
                                                list.map((s, i) => (
                                                    <div key={`${s.url}-${i}`} className="mb-3">
                                                        {isImage(s.url) && (
                                                            <a href={s.url} target="_blank" rel="noreferrer">
                                                                <img
                                                                    src={s.url}
                                                                    alt={label}
                                                                    className="img-thumbnail mb-2"
                                                                    style={{ maxHeight: 140, objectFit: "cover" }}
                                                                />
                                                            </a>
                                                        )}
                                                        <div className="d-flex align-items-center flex-wrap gap-2">
                                                            <a
                                                                href={s.url}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="small text-truncate"
                                                                style={{ maxWidth: "60%" }}
                                                            >
                                                                <i className="bi bi-box-arrow-up-right me-1"></i>
                                                                {fileName(s.url)}
                                                            </a>
                                                            {s.status && (
                                                                <span className={`badge ${STATUS_BADGE[s.status] || "bg-secondary"}`}>{s.status}</span>
                                                            )}
                                                        </div>
                                                        {s.status === "Rejected" && s.remarks && (
                                                            <div className="small text-danger mt-1">Reason: {s.remarks}</div>
                                                        )}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}