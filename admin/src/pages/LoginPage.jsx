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

const HIGHLIGHTS = [
  { icon: "bi-speedometer2", text: "One dashboard for doctors, nurses, labs, pharmacies and hospitals" },
  { icon: "bi-shield-check", text: "Role-based access, kept secure end to end" },
  { icon: "bi-graph-up-arrow", text: "Real-time appointments, orders and reports" },
];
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

  Admin: {
    icon: "bi-person-workspace",
    apiPath: "user",
    subtitle: "Register as an administrator to manage hospitals, doctors, nurses, laboratories, and users.",
  },

  "Super Admin": {
    icon: "bi-shield-lock-fill",
    apiPath: "user",
    subtitle: "Register as a super administrator with complete access to all modules, settings, and system management.",
  },
};
const ROLES = Object.keys(ROLE_CONFIG);

export default function LoginPage() {
  const navigate = useNavigate();

  const [role, setRole] = useState("Doctor");
  const [data, setData] = useState({ username: "", password: "" });
  const [remember, setRemember] = useState(false);
  const [validated, setValidated] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const config = ROLE_CONFIG[role];

  // Apply theme on mount
  useEffect(() => {
    applyTheme(getPreferredTheme());
    document.body.classList.add("auth-body");
    return () => document.body.classList.remove("auth-body");
  }, []);

  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute("data-theme") || "light",
  );
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(document.documentElement.getAttribute("data-theme") || "light");
    });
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
  }

  function getInputData(e) {
    const { name, value } = e.target;
    setError("");
    setData((old) => ({ ...old, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setValidated(true);
    if (!e.target.checkValidity()) return;

    setLoading(true);
    try {
      let response = await fetch(
        `${process.env.REACT_APP_BACKEND_SERVER}/api/${config.apiPath}/login`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            username: data.username,
            password: data.password,
          }),
        },
      );
      response = await response.json();

      if (response.result === "Done" && response.data.active === false) {
        setError("Your account is inactive. Please contact support.");
      } else if (response.result === "Done") {
        localStorage.setItem("login", "true");          // was: true (boolean) — now stored as string
        localStorage.setItem("name", response.data.name);
        localStorage.setItem("userid", response.data._id);
        localStorage.setItem("role", config.apiPath);               // was: data.role (undefined) — fixed to role state
        localStorage.setItem("token", response.token);


        const incomplete = [
          "address",
          "state",
          "pin",
          "phone",
          "name",
          "city",
        ].some((f) => !response.data[f]);

        const rolePath = encodeURIComponent(role);   // "Super Admin" -> "Super%20Admin", safe in a URL
        const userId = response.data._id;

        navigate(
          incomplete
            ? `/${rolePath}/${userId}/profile`
            : `/${rolePath}/${userId}`,        // was "/" — no matching route existed for that
        );
        console.log("Login SuccessFull")
      } else {
        setError("Invalid username/email or password.");
      }
    } catch (err) {
      console.log(err);
      setError("Internal Server Error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style>{`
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
        .auth-form-inner { width: 100%; max-width: 400px; margin: 0 auto; }
        .auth-footer { text-align: center; margin-top: 1.5rem; }
        .auth-badge {
          width: 52px; height: 52px; border-radius: 14px;
          background: rgba(13,110,253,.1); color: #0d6efd;
          display: inline-flex; align-items: center; justify-content: center;
          font-size: 1.4rem; margin-bottom: 1rem;
        }
        .auth-form-inner .form-control,
        .auth-form-inner .form-select,
        .auth-form-inner .input-group-text {
          border-radius: 10px;
        }
        .auth-form-inner .input-group .form-control {
          border-top-left-radius: 0;
          border-bottom-left-radius: 0;
        }
        .auth-form-inner .input-group .input-group-text:first-child {
          border-top-right-radius: 0;
          border-bottom-right-radius: 0;
          background: var(--bs-tertiary-bg, #f8f9fa);
        }
        .auth-form-inner .form-control:focus,
        .auth-form-inner .form-select:focus {
          border-color: #0d6efd;
          box-shadow: 0 0 0 0.2rem rgba(13,110,253,.15);
        }
        .auth-form-inner .input-group:focus-within .input-group-text:first-child {
          border-color: #0d6efd;
          color: #0d6efd;
        }
        .auth-form-inner .btn-primary {
          border-radius: 10px;
          padding-top: 0.65rem;
          padding-bottom: 0.65rem;
          transition: transform .12s ease, box-shadow .12s ease;
        }
        .auth-form-inner .btn-primary:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 10px 24px -8px rgba(13,110,253,.55);
        }
        .password-toggle-btn { border: none; background: transparent; }
        .role-select-group .input-group-text {
          background: var(--bs-tertiary-bg, #f8f9fa);
          font-size: 1rem;
          min-width: 46px;
          justify-content: center;
        }
        @media (max-width: 991.98px) {
          .auth-card { grid-template-columns: 1fr; max-width: 480px; }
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
              <Link className="auth-brand d-flex align-items-center gap-2 mb-4" to="/">
                <span className="brand-icon">
                  <i className="bi bi-grid-1x2-fill" aria-hidden="true"></i>
                </span>
                <span>
                  <strong className="d-block">adminHMD</strong>
                  <small>Sign in to your admin workspace.</small>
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
              <span className="auth-badge">
                <i className="bi bi-shield-lock" aria-hidden="true"></i>
              </span>

              <form
                className={`needs-validation${validated ? " was-validated" : ""}`}
                noValidate
                onSubmit={handleSubmit}
              >
                <div className="mb-4">
                  <p className="eyebrow mb-1">Secure Access</p>
                  <h1 className="h3 mb-1">Welcome back</h1>
                  <p className="text-muted mb-0">
                    Sign in to your admin workspace.
                  </p>
                </div>

                {error && (
                  <div className="alert alert-danger py-2 mb-3 d-flex align-items-center gap-2" role="alert">
                    <i className="bi bi-exclamation-triangle-fill"></i>
                    {error}
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label" htmlFor="loginRole">
                    I am signing in as
                  </label>
                  <div className="input-group role-select-group">
                    <span className="input-group-text">
                      <i className={`bi ${config.icon}`} aria-hidden="true"></i>
                    </span>
                    <select
                      id="loginRole"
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
                  <label className="form-label" htmlFor="loginUserName">
                    Email Address or Username
                  </label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-person" aria-hidden="true"></i>
                    </span>
                    <input
                      className="form-control"
                      id="loginUserName"
                      name="username"
                      placeholder="you@example.com"
                      value={data.username}
                      onChange={getInputData}
                      required
                    />
                    <div className="invalid-feedback">Enter a valid username.</div>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between">
                    <label className="form-label" htmlFor="loginPassword">
                      Password
                    </label>
                    <Link className="small fw-semibold" to="/forgetPassword-1">
                      Forgot?
                    </Link>
                  </div>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-lock" aria-hidden="true"></i>
                    </span>
                    <input
                      className="form-control"
                      id="loginPassword"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="••••••••"
                      minLength={6}
                      value={data.password}
                      onChange={getInputData}
                      required
                    />
                    <button
                      type="button"
                      className="input-group-text password-toggle-btn"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      tabIndex={-1}
                    >
                      <i
                        className={showPassword ? "bi bi-eye-slash" : "bi bi-eye"}
                        aria-hidden="true"
                      />
                    </button>
                    <div className="invalid-feedback">
                      Password must be at least 6 characters.
                    </div>
                  </div>
                </div>

                <div className="form-check mb-4">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="rememberMe"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="rememberMe">
                    Remember me
                  </label>
                </div>

                <button
                  className="btn btn-primary w-100"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                      />{" "}
                      Signing in…
                    </>
                  ) : (
                    <>
                      <i className="bi bi-box-arrow-in-right" aria-hidden="true" />{" "}
                      Sign In
                    </>
                  )}
                </button>
              </form>

              <div className="auth-footer">
                New here? <Link to="/register">Create an account</Link>
              </div>
            </div>
          </div>

        </section>
      </main>
    </>
  );
}