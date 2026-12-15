import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const notifications = [
  { to: "/appointment", title: "New Appointment Booked", time: "5 mins ago", icon: "bi-calendar-check text-primary" },
  { to: "/medicineOrders", title: "Pharmacy Order Received", time: "25 mins ago", icon: "bi-bag-check text-success" },
  { to: "/labBookings", title: "New Lab Test Requested", time: "1 hour ago", icon: "bi-eyedropper text-warning" },
];

const THEME_KEY = "adminHMD.colorTheme";

function getPreferredTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.setAttribute("data-bs-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
}

export default function Navbar({ toggleSidebar }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  const role = localStorage.getItem("role") || "user";
  const userId = localStorage.getItem("userid") || "";

  useEffect(() => {
    if (role && userId) {
      (async () => {
        try {
          let response = await fetch(
            `${process.env.REACT_APP_BACKEND_SERVER}/api/${role}/${userId}`,
            { headers: { Authorization: localStorage.getItem("token") || "" } }
          );
          response = await response.json();
          if (response.data) setData(response.data);
        } catch {
          // fallback
        }
      })();
    }
  }, [role, userId]);

  useEffect(() => {
    applyTheme(getPreferredTheme());
  }, []);

  function handleThemeToggle() {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  }

  function logout() {
    localStorage.clear();
    navigate("/login");
  }

  const name = data?.name || localStorage.getItem("name") || "Administrator";
  const roleDisplay = role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <nav className="navbar admin-navbar navbar-expand bg-white sticky-top">
      <div className="container-fluid px-3 px-lg-4">
        {/* Sidebar Toggle */}
        <button
          className="sidebar-toggle me-2 d-grid place-items-center"
          type="button"
          onClick={toggleSidebar}
          aria-controls="adminSidebar"
          aria-label="Toggle sidebar"
          title="Toggle navigation sidebar"
        >
          <i className="bi bi-layout-sidebar fs-5 text-dark"></i>
        </button>

        {/* Global Search Input (Desktop & Tablet) */}
        <div className="d-none d-md-flex align-items-center ms-2 flex-grow-1" style={{ maxWidth: 420 }}>
          <div className="search-box w-100">
            <i className="bi bi-search search-icon" aria-hidden="true"></i>
            <input
              className="form-control form-control-sm search-input"
              type="search"
              placeholder="Search doctors, patients, orders, tests..."
              aria-label="Search"
            />
          </div>
        </div>

        {/* Right Actions */}
        <div className="navbar-actions ms-auto d-flex align-items-center gap-2">
          {/* Theme Toggle Button */}
          <button
            className="icon-button theme-toggle rounded-circle"
            type="button"
            onClick={handleThemeToggle}
            aria-label="Switch color theme"
            title="Switch color theme"
          >
            <ThemeIcon />
          </button>

          {/* Notifications Dropdown */}
          <div className="dropdown">
            <button
              className="icon-button rounded-circle position-relative"
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
              aria-label="Notifications"
            >
              <span className="notification-dot"></span>
              <i className="bi bi-bell fs-6" aria-hidden="true"></i>
            </button>
            <div className="dropdown-menu dropdown-menu-end notification-menu shadow-lg p-0 border-0 animate-scale-in" style={{ width: 300, overflow: "hidden", borderRadius: 12 }}>
              <div className="p-3 bg-primary text-white d-flex justify-content-between align-items-center">
                <span className="fw-bold fs-6">Notifications</span>
                <span className="badge bg-white text-primary rounded-pill">{notifications.length} New</span>
              </div>
              <div className="p-2">
                {notifications.map(({ to, title, time, icon }) => (
                  <Link key={title} className="dropdown-item d-flex align-items-start gap-2 p-2 rounded-2" to={to}>
                    <i className={`bi ${icon} fs-5 mt-1`}></i>
                    <div>
                      <strong className="d-block text-dark small">{title}</strong>
                      <small className="text-muted" style={{ fontSize: "0.75rem" }}>{time}</small>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* User Profile Menu */}
          <div className="dropdown">
            <button
              className="profile-button dropdown-toggle d-flex align-items-center gap-2 py-1 px-2 border rounded-pill bg-light"
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              <img
                className="avatar-img avatar-sm rounded-circle border border-2 border-primary"
                src={data?.pic ? `${data.pic}` : "https://i.pravatar.cc/100"}
                alt={name}
              />
              <div className="d-none d-sm-flex flex-column text-start" style={{ lineHeight: 1.15 }}>
                <span className="profile-name fw-bold text-dark small text-truncate" style={{ maxWidth: 120 }}>
                  {name}
                </span>
                <span className="text-muted" style={{ fontSize: "0.7rem" }}>
                  {roleDisplay}
                </span>
              </div>
            </button>

            <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0 animate-scale-in p-2 mt-2" style={{ borderRadius: 12, minWidth: 210 }}>
              <li className="px-3 py-2 border-bottom mb-1">
                <strong className="d-block text-dark">{name}</strong>
                <small className="text-muted text-truncate d-block">{data?.email || `${role}@medicare.com`}</small>
                <span className="badge bg-primary-subtle text-primary border border-primary-subtle mt-1" style={{ fontSize: "0.7rem" }}>
                  {roleDisplay} Role
                </span>
              </li>
              <li>
                <Link className="dropdown-item py-2 rounded-2" to={`/${role}/${userId}/profile`}>
                  <i className="bi bi-person me-2 text-primary"></i> View Profile
                </Link>
              </li>
              <li>
                <Link className="dropdown-item py-2 rounded-2" to={`/${role}/${userId}/UpdateProfile`}>
                  <i className="bi bi-gear me-2 text-secondary"></i> Edit Account
                </Link>
              </li>
              <li><hr className="dropdown-divider my-1" /></li>
              <li>
                <button
                  className="dropdown-item text-danger py-2 rounded-2 w-100 text-start border-0 bg-transparent"
                  onClick={logout}
                >
                  <i className="bi bi-box-arrow-right me-2"></i> Sign out
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
}

function ThemeIcon() {
  const [theme, setTheme] = React.useState(
    () => document.documentElement.getAttribute("data-theme") || "light"
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(document.documentElement.getAttribute("data-theme") || "light");
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  return (
    <i
      className={theme === "dark" ? "bi bi-sun-fill text-warning fs-6" : "bi bi-moon-stars-fill text-primary fs-6"}
      aria-hidden="true"
    />
  );
}