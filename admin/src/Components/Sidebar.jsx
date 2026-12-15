import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const getSectionsForRole = (role, userId) => {
  if (role === "user" || role === "Admin" || role === "Super Admin") {
    return [
      {
        title: "Overview",
        items: [{ to: `/${role}/${userId}`, icon: "bi-grid-1x2-fill", label: "Dashboard" }],
      },
      {
        title: "Clinical Management",
        items: [
          { to: "/specialization", icon: "bi-heart-pulse-fill", label: "Specializations" },
          { to: "/department", icon: "bi-building-fill", label: "Departments" },
          { to: "/doctor", icon: "bi-person-badge-fill", label: "Doctors" },
          { to: "/nurse", icon: "bi-person-heart", label: "Nurses" },
          { to: "/hospital", icon: "bi-hospital-fill", label: "Hospitals" },
        ],
      },
      {
        title: "Diagnostics & Labs",
        items: [
          { to: "/lab", icon: "bi-eyedropper", label: "Diagnostic Labs" },
          { to: "/labCategory", icon: "bi-tag-fill", label: "Lab Categories" },
          { to: "/labTest", icon: "bi-file-earmark-medical-fill", label: "Pathology Tests" },
          { to: "/labBookings", icon: "bi-calendar2-check-fill", label: "Lab Bookings" },
        ],
      },
      {
        title: "Pharmacy & Store",
        items: [
          { to: "/manufacturer", icon: "bi-buildings-fill", label: "Manufacturers" },
          { to: "/medicineCategory", icon: "bi-capsule", label: "Medicine Categories" },
          { to: "/medicine", icon: "bi-capsule-pill", label: "Medicine Catalogue" },
          { to: "/medicineOrders", icon: "bi-bag-check-fill", label: "Medicine Orders" },
        ],
      },
      {
        title: "Media & Growth",
        items: [
          { to: "/blog", icon: "bi-journal-richtext", label: "Health Blogs" },
          { to: "/banner", icon: "bi-images", label: "Promotional Banners" },
          { to: "/testimonial", icon: "bi-chat-square-quote-fill", label: "Patient Reviews" },
          { to: "/newsletter", icon: "bi-envelope-paper-heart-fill", label: "Newsletters" },
        ],
      },
      {
        title: "Users & Inquiries",
        items: [
          { to: "/user", icon: "bi-people-fill", label: "Registered Users" },
          { to: "/contactus", icon: "bi-headset", label: "Support Queries" },
        ],
      },
    ];
  }

  if (role === "doctor") {
    return [
      {
        title: "Doctor Workspace",
        items: [
          { to: `/${role}/${userId}`, icon: "bi-grid-1x2-fill", label: "Overview" },
          { to: `/${role}/${userId}/docSchedule`, icon: "bi-calendar-week-fill", label: "My Schedule" },
          { to: `/${role}/${userId}/docAppointment`, icon: "bi-calendar-check-fill", label: "Appointments" },
          { to: `/${role}/${userId}/patients`, icon: "bi-people-fill", label: "My Patients" },
          { to: `/${role}/${userId}/prescription`, icon: "bi-file-medical-fill", label: "Prescriptions" },
        ],
      },
      {
        title: "Community & Profile",
        items: [
          { to: `/${role}/${userId}/blog`, icon: "bi-journal-richtext", label: "Published Articles" },
          { to: `/${role}/${userId}/profile`, icon: "bi-person-circle", label: "Doctor Profile" },
        ],
      },
    ];
  }

  if (role === "nurse") {
    return [
      {
        title: "Nurse Station",
        items: [
          { to: `/${role}/${userId}`, icon: "bi-grid-1x2-fill", label: "Overview" },
          { to: `/${role}/${userId}/nurseSchedule`, icon: "bi-calendar-week-fill", label: "My Duty Schedule" },
          { to: `/${role}/${userId}/nurseAppointments`, icon: "bi-calendar-check-fill", label: "Care Appointments" },
          { to: `/${role}/${userId}/nursePatients`, icon: "bi-people-fill", label: "Assigned Patients" },
          { to: `/${role}/${userId}/profile`, icon: "bi-person-circle", label: "Nurse Profile" },
        ],
      },
    ];
  }

  if (role === "hospital") {
    return [
      {
        title: "Hospital Operations",
        items: [
          { to: `/${role}/${userId}`, icon: "bi-grid-1x2-fill", label: "Dashboard" },
          { to: `/${role}/${userId}/departments`, icon: "bi-building-fill", label: "Departments" },
          { to: `/${role}/${userId}/hospitalDoctor`, icon: "bi-person-badge-fill", label: "Doctors" },
          { to: `/${role}/${userId}/nurses`, icon: "bi-person-heart", label: "Nursing Staff" },
          { to: `/${role}/${userId}/appointments`, icon: "bi-calendar2-heart-fill", label: "Appointments" },
          { to: `/${role}/${userId}/profile`, icon: "bi-hospital-fill", label: "Facility Profile" },
        ],
      },
    ];
  }

  if (role === "lab") {
    return [
      {
        title: "Diagnostic Center",
        items: [
          { to: `/${role}/${userId}`, icon: "bi-grid-1x2-fill", label: "Overview" },
          { to: `/${role}/${userId}/tests`, icon: "bi-eyedropper", label: "Test Catalogue" },
          { to: `/${role}/${userId}/bookings`, icon: "bi-calendar2-check-fill", label: "Test Bookings" },
          { to: `/${role}/${userId}/profile`, icon: "bi-building-fill", label: "Lab Profile" },
        ],
      },
    ];
  }

  if (role === "Medicine Store") {
    return [
      {
        title: "Pharmacy Portal",
        items: [
          { to: `/${role}/${userId}`, icon: "bi-grid-1x2-fill", label: "Overview" },
          { to: `/${role}/${userId}/orders`, icon: "bi-bag-check-fill", label: "Customer Orders" },
          { to: `/${role}/${userId}/medicines`, icon: "bi-capsule-pill", label: "Medicine Inventory" },
          { to: `/${role}/${userId}/profile`, icon: "bi-shop", label: "Store Profile" },
        ],
      },
    ];
  }

  return [];
};

export default function Sidebar({ onLinkClick }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  const role = localStorage.getItem("role") || "user";
  const userId = localStorage.getItem("userid") || "";

  const sections = getSectionsForRole(role, userId);

  useEffect(() => {
    if (userId && role) {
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
  }, [userId, role]);

  const name = data?.name || localStorage.getItem("name") || "Administrator";
  const roleDisplay = role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <aside className="admin-sidebar" id="adminSidebar" aria-label="Main navigation">
      {/* Brand Header */}
      <div className="sidebar-header">
        <NavLink className="brand-mark" to="/" aria-label="Dashboard">
          <span className="brand-icon glow-pulse">
            <i className="bi bi-heart-pulse-fill" aria-hidden="true"></i>
          </span>
          <span className="brand-copy">
            <span className="brand-title">MediCare</span>
            <span className="brand-subtitle">Health Cloud v2.0</span>
          </span>
        </NavLink>
      </div>

      {/* Categorized Nav List */}
      <nav className="sidebar-nav">
        {sections.map((section, idx) => (
          <div key={idx} className="nav-section-group mb-2">
            <div className="nav-section-title px-3 py-1 text-uppercase text-white-50" style={{ fontSize: "0.68rem", letterSpacing: "0.08em", fontWeight: 700 }}>
              {section.title}
            </div>
            {section.items.map(({ to, icon, label }) => (
              <NavLink
                key={to}
                to={to}
                title={label}
                end={to === "/" || to === `/${role}/${userId}`}
                className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
                onClick={() => {
                  if (!window.matchMedia("(min-width: 992px)").matches) {
                    onLinkClick?.();
                  }
                }}
              >
                <span className="nav-icon">
                  <i className={`bi ${icon}`} aria-hidden="true"></i>
                </span>
                <span className="nav-text">{label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* User Profile Card */}
      <div className="sidebar-user mx-3 mb-3 p-2 rounded-3 border">
        <div className="d-flex align-items-center gap-2">
          <div className="position-relative">
            <img
              className="avatar-img avatar-sm rounded-circle border"
              src={data?.pic ? `${data.pic}` : "https://i.pravatar.cc/100"}
              alt={name}
            />
            <span
              className="position-absolute bottom-0 end-0 rounded-circle bg-success border border-dark"
              style={{ width: 8, height: 8 }}
            ></span>
          </div>
          <div className="user-info-text overflow-hidden">
            <strong className="d-block text-truncate text-white small" style={{ maxWidth: 140 }}>
              {name}
            </strong>
            <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-1 py-0" style={{ fontSize: "0.68rem" }}>
              {roleDisplay}
            </span>
          </div>
        </div>
      </div>

      <div className="sidebar-footer px-3 py-2 border-top">
        <span className="status-dot"></span>
        <span className="sidebar-footer-text small text-white-50 ms-2">All Services Operational</span>
      </div>
    </aside>
  );
}