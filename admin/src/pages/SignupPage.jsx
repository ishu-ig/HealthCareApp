import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const THEME_KEY = "adminHMD.colorTheme";

function getPreferredTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.setAttribute("data-bs-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
}

// ── Role configuration ───────────────────────────────────────────────────
const ROLE_CONFIG = {
  Doctor: {
    icon: "bi-heart-pulse",
    apiPath: "doctor",
    subtitle: "Register as a doctor to manage appointments and patients.",
  },
  Nurse: {
    icon: "bi-bandaid",
    apiPath: "nurse",
    subtitle: "Register as a nurse to manage shifts and patient care.",
  },
  Lab: {
    icon: "bi-droplet-half",
    apiPath: "lab",
    subtitle: "Register your diagnostic lab to accept test bookings.",
  },
  "Medicine Store": {
    icon: "bi-capsule",
    apiPath: "medicine-store",
    subtitle: "Register your pharmacy to list medicines and fulfil orders.",
  },
  Hospital: {
    icon: "bi-hospital",
    apiPath: "hospital",
    subtitle: "Register your hospital to onboard staff and manage facilities.",
  },
};

const ROLES = Object.keys(ROLE_CONFIG);

const HIGHLIGHTS = [
  { icon: "bi-lightning-charge", text: "Get set up in under a minute" },
  { icon: "bi-person-check", text: "Finish the rest of your profile anytime" },
  {
    icon: "bi-people",
    text: "Join doctors, nurses, labs, pharmacies and hospitals already on adminHMD",
  },
];

// Normalizes different possible backend response shapes into a boolean.
function resolveAvailability(resData) {
  if (typeof resData?.available === "boolean") return resData.available;
  if (typeof resData?.isAvailable === "boolean") return resData.isAvailable;
  if (typeof resData?.exists === "boolean") return !resData.exists;
  if (typeof resData?.taken === "boolean") return !resData.taken;
  return null;
}

// Very small sanity check before we bother hitting the network.
function looksLikeEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default function SignupPage() {
  const navigate = useNavigate();

  const [role, setRole] = useState("Doctor");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [terms, setTerms] = useState(false);

  const [validated, setValidated] = useState(false);
  const [error, setError] = useState("");

  const [emailStatus, setEmailStatus] = useState("idle");
  const emailTimer = React.useRef(null);

  const config = ROLE_CONFIG[role];

  useEffect(() => {
    applyTheme(getPreferredTheme());
    document.body.classList.add("auth-body");
    return () => document.body.classList.remove("auth-body");
  }, []);

  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute("data-theme") || "light",
  );
  useEffect(() => {
    const observer = new MutationObserver(() =>
      setTheme(document.documentElement.getAttribute("data-theme") || "light"),
    );
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  function handleThemeToggle() {
    applyTheme(theme === "dark" ? "light" : "dark");
  }

  function handleRoleChange(e) {
    setRole(e.target.value);
    setError("");
    setValidated(false);
    // switching role means switching collection, so a previous
    // taken/available result no longer applies
    setEmailStatus("idle");
  }

  function handlePhoneChange(e) {
    // digits only, capped at 10
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    setPhone(value);
  }

  function handleEmailChange(e) {
    const value = e.target.value.trim();
    setEmail(value);
    setEmailStatus("idle");

    clearTimeout(emailTimer.current);
    if (!looksLikeEmail(value)) return;

    setEmailStatus("checking");
    emailTimer.current = setTimeout(async () => {
      try {
        // Email uniqueness is enforced per-collection (Doctor, Nurse,
        // Lab, ...), so the check has to hit that role's own endpoint,
        // not a shared/global one.
        const url = `${process.env.REACT_APP_BACKEND_SERVER}/api/${config.apiPath}/check-email?email=${encodeURIComponent(value)}`;
        const res = await fetch(url);

        if (!res.ok) {
          console.error(
            `check-email request failed: ${res.status} ${res.statusText} (${url})`,
          );
          setEmailStatus("error");
          return;
        }

        const resData = await res.json();
        console.log("check-email response:", resData);

        const isAvailable = resolveAvailability(resData);
        if (isAvailable === null) {
          console.warn(
            "check-email: unrecognized response shape, couldn't determine availability.",
            resData,
          );
          setEmailStatus("error");
          return;
        }

        setEmailStatus(isAvailable ? "available" : "taken");
      } catch (err) {
        console.error("check-email failed:", err);
        setEmailStatus("error");
      }
    }, 600);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setValidated(true);
    if (!e.target.checkValidity()) return;

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (emailStatus === "taken") {
      setError("An account with this email already exists.");
      return;
    }
    if (emailStatus === "checking") {
      setError("Please wait while we check email availability.");
      return;
    }

    try {
      let response = await fetch(
        `${process.env.REACT_APP_BACKEND_SERVER}/api/${config.apiPath}`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            phone,
            password,
            active: true,
          }),
        },
      );
      response = await response.json();
      if (response.result === "Done") {
        navigate("/login");
      } else {
        setError(
          response.reason?.email ||
          response.reason?.phone ||
          response.message ||
          "Registration failed.",
        );
      }
    } catch {
      setError("Internal Server Error. Please try again.");
    }
  }

  const emailFeedback = {
    idle: null,
    checking: {
      cls: "text-muted",
      icon: "bi-arrow-repeat spin",
      msg: "Checking availability…",
    },
    available: {
      cls: "text-success",
      icon: "bi-check-circle-fill",
      msg: "Email is available!",
    },
    taken: {
      cls: "text-danger",
      icon: "bi-x-circle-fill",
      msg: "An account with this email already exists.",
    },
    error: {
      cls: "text-warning",
      icon: "bi-exclamation-circle",
      msg: "Could not verify. Try again.",
    },
  }[emailStatus];

  const emailInputClass = [
    "form-control",
    validated && !email ? "is-invalid" : "",
    emailStatus === "taken" ? "is-invalid" : "",
    emailStatus === "available" ? "is-valid" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <style>{`
        .spin { animation: spin .8s linear infinite; } @keyframes spin { to { transform: rotate(360deg); } }
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2.5rem 1.5rem;
          background: var(--bs-tertiary-bg, #f2f4f9);
        }
        .auth-card {
          width: 100%;
          max-width: 1040px;
          display: grid;
          grid-template-columns: 400px 1fr;
          background: var(--bs-body-bg, #fff);
          border-radius: 22px;
          overflow: hidden;
          box-shadow: 0 24px 64px -20px rgba(15, 23, 42, .28);
          border: 1px solid var(--bs-border-color, #e5e7eb);
        }
        .auth-side {
          position: relative;
          background: linear-gradient(160deg, #0d6efd 0%, #0a3fae 100%);
          color: #fff;
          padding: 2.75rem 2.5rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 2rem;
        }
        .auth-side .auth-brand { color: #fff; text-decoration: none; }
        .auth-side .brand-icon {
          width: 40px; height: 40px; border-radius: 10px;
          background: rgba(255,255,255,.16);
          display: inline-flex; align-items: center; justify-content: center;
          font-size: 1.1rem;
        }
        .auth-side .auth-brand small { color: rgba(255,255,255,.75); }
        .auth-visual { border-radius: 14px; overflow: hidden; }
        .auth-visual img {
          width: 100%; display: block; border-radius: 14px;
          box-shadow: 0 16px 40px rgba(0,0,0,.3);
        }
        .auth-highlights { display: flex; flex-direction: column; gap: 0.9rem; }
        .auth-highlight { display: flex; align-items: flex-start; gap: 0.7rem; font-size: 0.88rem; }
        .auth-highlight i {
          width: 30px; height: 30px; flex-shrink: 0; border-radius: 8px;
          background: rgba(255,255,255,.14);
          display: inline-flex; align-items: center; justify-content: center;
        }
        .auth-highlight span { color: rgba(255,255,255,.9); line-height: 1.35; padding-top: 4px; }
        .auth-main {
          padding: 3.25rem 3.25rem;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .auth-form-inner { width: 100%; max-width: 440px; margin: 0 auto; }
        .auth-footer { text-align: center; margin-top: 1.5rem; }
        .auth-form-inner .form-control,
        .auth-form-inner .form-select,
        .auth-form-inner .input-group-text {
          border-radius: 10px;
        }
        .auth-form-inner .form-control:focus,
        .auth-form-inner .form-select:focus {
          border-color: #0d6efd;
          box-shadow: 0 0 0 0.2rem rgba(13,110,253,.15);
        }
        .role-select-group .input-group-text {
          background: var(--bs-tertiary-bg, #f8f9fa);
          font-size: 1rem;
          min-width: 46px;
          justify-content: center;
        }
        @media (max-width: 991.98px) {
          .auth-card { grid-template-columns: 1fr; max-width: 520px; }
          .auth-side { display: none; }
          .auth-main { padding: 2.5rem 2rem; }
        }
        @media (max-width: 575.98px) {
          .auth-page { padding: 1.25rem; }
          .auth-main { padding: 2rem 1.5rem; }
          .auth-card { border-radius: 16px; }
        }
      `}</style>

      <button
        className="icon-button theme-toggle auth-theme-toggle"
        type="button"
        onClick={handleThemeToggle}
        aria-label="Switch color theme"
        title="Switch color theme"
      >
        <i
          className={theme === "dark" ? "bi bi-sun" : "bi bi-moon-stars"}
          aria-hidden="true"
        />
      </button>

      <main className="auth-page">
        <section className="auth-card">
          <div className="auth-side">
            <div>
              <Link
                className="auth-brand d-flex align-items-center gap-2 mb-4"
                to="/"
              >
                <span className="brand-icon">
                  <i className="bi bi-grid-1x2-fill" aria-hidden="true"></i>
                </span>
                <span>
                  <strong className="d-block">adminHMD</strong>
                  <small>Create your adminHMD account.</small>
                </span>
              </Link>
              <div className="auth-visual">
                <img
                  src="/images/png/dasher-ui-bootstrap-5.jpg"
                  alt="adminHMD dashboard interface"
                />
              </div>
            </div>
            <div className="auth-highlights">
              {HIGHLIGHTS.map((h) => (
                <div className="auth-highlight" key={h.text}>
                  <i className={`bi ${h.icon}`} aria-hidden="true"></i>
                  <span>{h.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="auth-main">
            <div className="auth-form-inner">
              <form
                className={`needs-validation${validated ? " was-validated" : ""}`}
                noValidate
                onSubmit={handleSubmit}
              >
                <div className="mb-4">
                  <p className="eyebrow mb-1">Secure Access</p>
                  <h1 className="h3 mb-1">Register</h1>
                  <p className="text-muted mb-0">{config.subtitle}</p>
                </div>

                {error && (
                  <div
                    className="alert alert-danger py-2 mb-3 d-flex align-items-center gap-2"
                    role="alert"
                  >
                    <i className="bi bi-exclamation-triangle-fill"></i>
                    {error}
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label" htmlFor="registerRole">
                    I am registering as
                  </label>
                  <div className="input-group role-select-group">
                    <span className="input-group-text">
                      <i className={`bi ${config.icon}`} aria-hidden="true"></i>
                    </span>
                    <select
                      id="registerRole"
                      className="form-select"
                      value={role}
                      onChange={handleRoleChange}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="registerName">
                    Full name
                  </label>
                  <input
                    className="form-control"
                    id="registerName"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jane Smith"
                    required
                  />
                  <div className="invalid-feedback">Full name is required.</div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-7">
                    <label className="form-label" htmlFor="registerEmail">
                      Email Address
                    </label>

                    <input
                      className={emailInputClass}
                      id="registerEmail"
                      type="email"
                      value={email}
                      onChange={handleEmailChange}
                      placeholder="example@gmail.com"
                      required
                    />

                    <div className="invalid-feedback">
                      {emailStatus === "taken"
                        ? "An account with this email already exists."
                        : "Please enter a valid email address."}
                    </div>
                    {emailStatus === "available" && (
                      <div className="valid-feedback">Email is available!</div>
                    )}
                    {emailFeedback && (
                      <div
                        className={`d-flex align-items-center gap-1 mt-1 small ${emailFeedback.cls}`}
                      >
                        <i className={`bi ${emailFeedback.icon}`}></i>
                        {emailFeedback.msg}
                      </div>
                    )}
                  </div>
                  <div className="col-md-5">
                    <label className="form-label" htmlFor="registerPhone">
                      Phone number
                    </label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-telephone" aria-hidden="true"></i>
                      </span>
                      <input
                        className="form-control"
                        id="registerPhone"
                        type="tel"
                        inputMode="numeric"
                        value={phone}
                        onChange={handlePhoneChange}
                        placeholder="10-digit number"
                        pattern="[0-9]{10}"
                        minLength={10}
                        maxLength={10}
                        required
                      />
                      <div className="invalid-feedback">
                        Please enter a valid 10-digit phone number.
                      </div>
                    </div>
                  </div>
                </div>
                <div className="row g-3 mb-1">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="registerPassword">
                      Password
                    </label>
                    <input
                      className="form-control"
                      id="registerPassword"
                      type="password"
                      minLength={8}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError("");
                      }}
                      placeholder="Min. 8 characters"
                      required
                    />
                    <div className="invalid-feedback">
                      Min 8 chars, include uppercase, lowercase and a number.
                    </div>
                  </div>
                  <div className="col-md-6">
                    <label
                      className="form-label"
                      htmlFor="registerConfirmPassword"
                    >
                      Confirm password
                    </label>
                    <input
                      className={`form-control${validated && confirmPassword && password !== confirmPassword ? " is-invalid" : ""}`}
                      id="registerConfirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setError("");
                      }}
                      placeholder="Repeat your password"
                      required
                    />
                    <div className="invalid-feedback">
                      Passwords do not match.
                    </div>
                  </div>
                </div>

                <p className="text-muted small mt-3 mb-4">
                  <i className="bi bi-info-circle me-1"></i>
                  You can add your photo, contact details, and the rest of your{" "}
                  {role.toLowerCase()} profile after signing in.
                </p>

                <div className="form-check mb-4">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="terms"
                    checked={terms}
                    onChange={(e) => setTerms(e.target.checked)}
                    required
                  />
                  <label className="form-check-label" htmlFor="terms">
                    I agree to the terms
                  </label>
                  <div className="invalid-feedback">
                    You must agree before continuing.
                  </div>
                </div>

                <button
                  className="btn btn-primary w-100"
                  type="submit"
                  disabled={emailStatus === "checking" || emailStatus === "taken"}
                >
                  <i className="bi bi-person-plus" aria-hidden="true"></i>{" "}
                  Create Account
                </button>
              </form>

              <div className="auth-footer">
                Already have an account? <Link to="/login">Sign in</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}