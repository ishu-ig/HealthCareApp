import React, { useEffect, useCallback } from "react";
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  Navigate,
} from "react-router-dom";
import Navbar from "./Components/Navbar";
import Footer from "./Components/Footer";
import Sidebar from "./Components/Sidebar";

// Auth Pages
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import AdminSignupPage from "./pages/Admin_SuperAdmin/AdminsSignupPage";
import ForgetPasswordPage from "./pages/ForgetPassword";

// Main Dashboard & Profile Pages
import Home from "./pages/Home";
import ProfilePage from "./pages/ProfilePage";
import UpdateProfilePage from "./pages/UpdateProfilePage";

// Admin / SuperAdmin Pages
import AdminNewsletter from "./pages/Admin_SuperAdmin/newsletter/AdminNewsletter";
import AdminUser from "./pages/Admin_SuperAdmin/user/AdminUser";
import AdminCreateUser from "./pages/Admin_SuperAdmin/user/AdminCreateUser";
import AdminUpdateUser from "./pages/Admin_SuperAdmin/user/AdminUpdateUser";
import AdminContactUs from "./pages/contactus/AdminContactUs";
import AdminShowQuery from "./pages/contactus/AdminShowQuery";
import AdminBanner from "./pages/Admin_SuperAdmin/banner/AdminBanner";
import AdminCreateBanner from "./pages/Admin_SuperAdmin/banner/AdminCreateBanner";
import AdminUpdateBanner from "./pages/Admin_SuperAdmin/banner/AdminUpdateBanner";
import AdminSpecialization from "./pages/Admin_SuperAdmin/specialization/AdminSpecialization";
import AdminCreateSpecialization from "./pages/Admin_SuperAdmin/specialization/AdminCreateSpecialization";
import AdminUpdateSpecialization from "./pages/Admin_SuperAdmin/specialization/AdminUpdateSpecilization";
import AdminDepartment from "./pages/Admin_SuperAdmin/department/AdminDepartment";
import AdminCreateDepartment from "./pages/Admin_SuperAdmin/department/AdminCreateDepartment";
import AdminUpdateDepartment from "./pages/Admin_SuperAdmin/department/AdminUpdateDepartment";
import AdminDoctor from "./pages/Admin_SuperAdmin/doctor/AdminDoctor";
import AdminCreateDoctor from "./pages/Admin_SuperAdmin/doctor/AdminCreateDoctor";
import AdminUpdateDoctor from "./pages/Admin_SuperAdmin/doctor/AdminUpdateDoctor";
import AdminNurse from "./pages/Admin_SuperAdmin/nurse/AdminNurse";
import AdminCreateNurse from "./pages/Admin_SuperAdmin/nurse/AdminCreateNurse";
import AdminUpdateNurse from "./pages/Admin_SuperAdmin/nurse/AdminUpdateNurse";
import AdminHospital from "./pages/Admin_SuperAdmin/hospital/AdminHospital";
import AdminCreateHospital from "./pages/Admin_SuperAdmin/hospital/AdminCreateHospital";
import AdminUpdateHospital from "./pages/Admin_SuperAdmin/hospital/AdminUpdateHospital";
import AdminTestimonial from "./pages/Admin_SuperAdmin/testimonial/AdminTestiminial";
import AdminCreateTestimonial from "./pages/Admin_SuperAdmin/testimonial/AdminCreateTestimonial";
import AdminUpdateTestimonial from "./pages/Admin_SuperAdmin/testimonial/AdminUpdateTestimonial";
import AdminManufacturer from "./pages/Admin_SuperAdmin/manufacturer/AdminManufacturer";
import AdminCreateManufacturer from "./pages/Admin_SuperAdmin/manufacturer/AdminCreateManufacturer";
import AdminUpdateManufacturer from "./pages/Admin_SuperAdmin/manufacturer/AdminUpdateManufacturer";

// Medicine Data Pages
import MedicineCategory from "./pages/medicineData/medicineCategory/MedicineCategory";
import CreateMedicineCategory from "./pages/medicineData/medicineCategory/CreateMedicineCategory";
import UpdateMedicineCategory from "./pages/medicineData/medicineCategory/UpdateMedicineCategory";
import Medicine from "./pages/medicineData/medicine/Medicine";
import CreateMedicine from "./pages/medicineData/medicine/CreateMedicine";
import UpdateMedicine from "./pages/medicineData/medicine/UpdateMedicine";
import MedicineOrders from "./pages/medicineData/orders/MedicineOrders";
import ShowMedicineOrder from "./pages/medicineData/orders/ShowMedicineOrder";

// Lab Data Pages
import LabCategory from "./pages/labData/labCategory/LabCategory";
import CreateLabCategory from "./pages/labData/labCategory/CreateLabCategory";
import UpdateLabCategory from "./pages/labData/labCategory/UpdateLabCategory";
import AdminLab from "./pages/labData/lab/AdminLab";
import CreateLab from "./pages/labData/lab/CreateLab";
import UpdateLab from "./pages/labData/lab/UpdateLab";
import LabTest from "./pages/labData/labTest/LabTest";
import CreateLabTest from "./pages/labData/labTest/CreateLabTest";
import UpdateLabTest from "./pages/labData/labTest/UpdateLabTest";
import LabBookings from "./pages/labData/bookings/LabBookings";
import ShowLabBooking from "./pages/labData/bookings/ShowLabBooking";

// Doctor Portal Pages
import DoctorSchedule from "./pages/doctorData/doctorSchedule/DoctorSchedule";
import CreateDoctorSchedule from "./pages/doctorData/doctorSchedule/CreateDoctorSchedule";
import UpdateDoctorSchedule from "./pages/doctorData/doctorSchedule/UpdateDoctorSchedule";
import DoctorAppointment from "./pages/doctorData/doctorAppointment/DoctorAppointment";
import ShowDoctorAppointment from "./pages/doctorData/doctorAppointment/ShowDoctorAppointment";
import DoctorVideoConsultation from "./pages/doctorData/videoConsultation/DoctorVideoConsultation";
import Patients from "./pages/doctorData/patients/Patients";
import ShowPatientDetails from "./pages/doctorData/patients/ShowPatients";
import Prescription from "./pages/doctorData/prescription/Prescription";
import CreatePrescription from "./pages/doctorData/prescription/CreatePrescription";
import UpdatePrescription from "./pages/doctorData/prescription/UpdatePrescription";
import ShowPrescription from "./pages/doctorData/prescription/ShowPrescription";
import AdminBlog from "./pages/doctorData/blog/AdminBlog";
import AdminCreateBlog from "./pages/doctorData/blog/AdminCreateBlog";
import AdminUpdateBlog from "./pages/doctorData/blog/AdminUpdateBlog";

// Nurse Portal Pages
import NurseSchedule from "./pages/nurseData/nurseSchedule/NurseSchedule";
import CreateNurseSchedule from "./pages/nurseData/nurseSchedule/CreateNurseShedule";
import UpdateNurseSchedule from "./pages/nurseData/nurseSchedule/UpdateNurseShedule";
import NurseAppointment from "./pages/nurseData/nurseAppointment/NurseAppointment";
import ShowNurseAppointment from "./pages/nurseData/nurseAppointment/ShowNurseAppointement";
import NursePatients from "./pages/nurseData/patients/NursePatients";
import ShowNursePatient from "./pages/nurseData/patients/ShowNursePatient";

// Hospital Portal Pages
import Doctors from "./pages/hospitalData/doctor/Doctor";
import CreateDoctor from "./pages/hospitalData/doctor/CreateDoctor";
import UpdateDoctor from "./pages/hospitalData/doctor/UpdateDoctor";
import Nurse from "./pages/hospitalData/nurse/Nurse";
import CreateNurse from "./pages/hospitalData/nurse/CreateNurse";
import UpdateNurse from "./pages/hospitalData/nurse/UpdateNurse";
import HospitalDepartment from "./pages/hospitalData/department/HospitalDepartment";
import CreateHospitalDepartment from "./pages/hospitalData/department/CreateHospitalDepartment";
import UpdateHospitalDepartment from "./pages/hospitalData/department/UpdateHospitalDepartment";
import HospitalAppointments from "./pages/hospitalData/appointments/HospitalAppointments";

const publicRoutes = ["/login", "/register", "/adminRegister", "/forgot-password"];

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  );
}

function Shell() {
  const location = useLocation();
  const isPublic = publicRoutes.includes(location.pathname);
  const isLoggedIn = localStorage.getItem("login") === "true";

  useEffect(() => {
    const isDesktop = window.matchMedia("(min-width: 992px)").matches;
    const savedMini = localStorage.getItem("adminHMD.sidebarMini") === "true";
    if (isDesktop && savedMini && !isPublic) {
      document.body.classList.add("sidebar-mini");
    }
    return () => {
      if (isPublic)
        document.body.classList.remove("sidebar-mini", "sidebar-open");
    };
  }, [isPublic]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 992px)");
    function handleBreakpoint(e) {
      if (e.matches) {
        document.body.classList.remove("sidebar-open");
        const savedMini =
          localStorage.getItem("adminHMD.sidebarMini") === "true";
        document.body.classList.toggle("sidebar-mini", savedMini);
      } else {
        document.body.classList.remove("sidebar-mini");
      }
    }
    if (mq.addEventListener) {
      mq.addEventListener("change", handleBreakpoint);
    } else {
      mq.addListener(handleBreakpoint);
    }
    return () => {
      if (mq.removeEventListener) {
        mq.removeEventListener("change", handleBreakpoint);
      } else {
        mq.removeListener(handleBreakpoint);
      }
    };
  }, []);

  const toggleSidebar = useCallback(() => {
    const isDesktop = window.matchMedia("(min-width: 992px)").matches;
    if (isDesktop) {
      document.body.classList.toggle("sidebar-mini");
      localStorage.setItem(
        "adminHMD.sidebarMini",
        String(document.body.classList.contains("sidebar-mini"))
      );
    } else {
      document.body.classList.toggle("sidebar-open");
    }
  }, []);

  const closeMobileSidebar = useCallback(() => {
    document.body.classList.remove("sidebar-open");
  }, []);

  // Redirect unauthenticated users away from protected pages
  if (!isLoggedIn && !isPublic) {
    return <Navigate to="/login" replace />;
  }

  // ── Public pages ──────────────────────────────────────────────────────────
  if (isPublic) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<SignupPage />} />
        <Route path="/adminRegister" element={<AdminSignupPage />} />
        <Route path="/forgot-password" element={<ForgetPasswordPage />} />
      </Routes>
    );
  }

  // ── Protected pages ───────────────────────────────────────────────────────
  return (
    <div className="admin-shell">
      <div className="sidebar-backdrop" onClick={closeMobileSidebar} />
      <Sidebar onLinkClick={closeMobileSidebar} />

      <div className="admin-main">
        <Navbar toggleSidebar={toggleSidebar} />

        <Routes>
          {/* Dashboard & Profile */}
          <Route path="/" element={<Home />} />
          <Route path="/:role/:_id" element={<Home />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/:role/:_id/profile" element={<ProfilePage />} />
          <Route path="/update-profile" element={<UpdateProfilePage />} />
          <Route path="/updateProfile" element={<UpdateProfilePage />} />
          <Route path="/:role/:_id/UpdateProfile" element={<UpdateProfilePage />} />
          <Route path="/:role/:_id/updateProfile" element={<UpdateProfilePage />} />
          <Route path="/:role/:_id/update-profile" element={<UpdateProfilePage />} />
          <Route path="/profile/update/:role/:_id" element={<UpdateProfilePage />} />

          {/* Specialization */}
          <Route path="/specialization" element={<AdminSpecialization />} />
          <Route path="/specialization/create" element={<AdminCreateSpecialization />} />
          <Route path="/specialization/update/:_id" element={<AdminUpdateSpecialization />} />

          {/* Department */}
          <Route path="/department" element={<AdminDepartment />} />
          <Route path="/department/create" element={<AdminCreateDepartment />} />
          <Route path="/department/update/:_id" element={<AdminUpdateDepartment />} />

          {/* Banner */}
          <Route path="/banner" element={<AdminBanner />} />
          <Route path="/banner/create" element={<AdminCreateBanner />} />
          <Route path="/banner/update/:_id" element={<AdminUpdateBanner />} />

          {/* Doctor Management (Admin) */}
          <Route path="/doctor" element={<AdminDoctor />} />
          <Route path="/doctor/create" element={<AdminCreateDoctor />} />
          <Route path="/doctor/update/:_id" element={<AdminUpdateDoctor />} />

          {/* Nurse Management (Admin) */}
          <Route path="/nurse" element={<AdminNurse />} />
          <Route path="/nurse/create" element={<AdminCreateNurse />} />
          <Route path="/nurse/update/:_id" element={<AdminUpdateNurse />} />

          {/* Hospital Management (Admin) */}
          <Route path="/hospital" element={<AdminHospital />} />
          <Route path="/hospital/create" element={<AdminCreateHospital />} />
          <Route path="/hospital/update/:_id" element={<AdminUpdateHospital />} />

          {/* Testimonials */}
          <Route path="/testimonial" element={<AdminTestimonial />} />
          <Route path="/testimonial/create" element={<AdminCreateTestimonial />} />
          <Route path="/testimonial/update/:_id" element={<AdminUpdateTestimonial />} />

          {/* Manufacturers */}
          <Route path="/manufacturer" element={<AdminManufacturer />} />
          <Route path="/manufacturer/create" element={<AdminCreateManufacturer />} />
          <Route path="/manufacturer/update/:_id" element={<AdminUpdateManufacturer />} />

          {/* Medicine Category */}
          <Route path="/medicineCategory" element={<MedicineCategory />} />
          <Route path="/medicineCategory/create" element={<CreateMedicineCategory />} />
          <Route path="/medicineCategory/update/:_id" element={<UpdateMedicineCategory />} />

          {/* Medicine Catalogue & Orders */}
          <Route path="/medicine" element={<Medicine />} />
          <Route path="/medicine/create" element={<CreateMedicine />} />
          <Route path="/medicine/update/:_id" element={<UpdateMedicine />} />
          <Route path="/:role/:_id/medicines" element={<Medicine />} />
          <Route path="/medicineOrders" element={<MedicineOrders />} />
          <Route path="/medicineOrders/view/:_id" element={<ShowMedicineOrder />} />
          <Route path="/:role/:_id/orders" element={<MedicineOrders />} />

          {/* Lab Category */}
          <Route path="/labCategory" element={<LabCategory />} />
          <Route path="/labCategory/create" element={<CreateLabCategory />} />
          <Route path="/labCategory/update/:_id" element={<UpdateLabCategory />} />

          {/* Diagnostic Lab Centers */}
          <Route path="/lab" element={<AdminLab />} />
          <Route path="/lab/create" element={<CreateLab />} />
          <Route path="/lab/update/:_id" element={<UpdateLab />} />

          {/* Lab Tests */}
          <Route path="/labTest" element={<LabTest />} />
          <Route path="/labTest/create" element={<CreateLabTest />} />
          <Route path="/labTest/update/:_id" element={<UpdateLabTest />} />
          <Route path="/:role/:_id/tests" element={<LabTest />} />

          {/* Lab Bookings */}
          <Route path="/labBookings" element={<LabBookings />} />
          <Route path="/labBookings/view/:_id" element={<ShowLabBooking />} />
          <Route path="/:role/:_id/bookings" element={<LabBookings />} />

          {/* Blogs */}
          <Route path="/blog" element={<AdminBlog />} />
          <Route path="/blog/create" element={<AdminCreateBlog />} />
          <Route path="/blog/update/:_id" element={<AdminUpdateBlog />} />
          <Route path="/:role/:_id/blog" element={<AdminBlog />} />

          {/* Doctor Portal Routes */}
          <Route path="/:role/:_id/docSchedule" element={<DoctorSchedule />} />
          <Route path="/:role/:_id/docSchedule/create" element={<CreateDoctorSchedule />} />
          <Route path="/:role/:_id/docSchedule/update/:_doctorId" element={<UpdateDoctorSchedule />} />
          <Route path="/:role/:_id/docAppointment" element={<DoctorAppointment />} />
          <Route path="/:role/:_id/docAppointment/view/:_AppointmentId" element={<ShowDoctorAppointment />} />
          <Route path="/:role/:_id/video-consultation/:_AppointmentId" element={<DoctorVideoConsultation />} />
          <Route path="/doctor/video-consultation/:_AppointmentId" element={<DoctorVideoConsultation />} />
          <Route path="/video-consultation/:_AppointmentId" element={<DoctorVideoConsultation />} />
          <Route path="/:role/:_id/patients" element={<Patients />} />
          <Route path="/:role/:_id/docPatient/view/:_PatientId" element={<ShowPatientDetails />} />
          <Route path="/:role/:_id/prescription" element={<Prescription />} />
          <Route path="/:role/:_id/prescription/create" element={<CreatePrescription />} />
          <Route path="/:role/:_id/prescription/update/:_prescriptionId" element={<UpdatePrescription />} />
          <Route path="/:role/:_id/prescription/view/:_prescriptionId" element={<ShowPrescription />} />

          {/* Nurse Portal Routes */}
          <Route path="/:role/:_id/nurseSchedule" element={<NurseSchedule />} />
          <Route path="/:role/:_id/nurseSchedule/create" element={<CreateNurseSchedule />} />
          <Route path="/:role/:_id/nurseSchedule/update/:_nurseId" element={<UpdateNurseSchedule />} />
          <Route path="/:role/:_id/nurseAppointments" element={<NurseAppointment />} />
          <Route path="/:role/:_id/nurseAppointments/view/:_AppointmentId" element={<ShowNurseAppointment />} />
          <Route path="/:role/:_id/nursePatients" element={<NursePatients />} />
          <Route path="/:role/:_id/nursePatient/view/:_PatientId" element={<ShowNursePatient />} />

          {/* Hospital Portal Routes */}
          <Route path="/:role/:_id/hospitalDoctor" element={<Doctors />} />
          <Route path="/:role/:_id/hospitalDoctor/create" element={<CreateDoctor />} />
          <Route path="/:role/:_id/hospitalDoctor/update/:_doctorId" element={<UpdateDoctor />} />
          <Route path="/:role/:_id/hospitalNurse" element={<Nurse />} />
          <Route path="/:role/:_id/hospitalNurse/create" element={<CreateNurse />} />
          <Route path="/:role/:_id/hospitalNurse/update/:_nurseId" element={<UpdateNurse />} />
          <Route path="/:role/:_id/nurses" element={<Nurse />} />
          <Route path="/:role/:_id/departments" element={<HospitalDepartment />} />
          <Route path="/:role/:_id/departments/create" element={<CreateHospitalDepartment />} />
          <Route path="/:role/:_id/departments/update/:_deptId" element={<UpdateHospitalDepartment />} />
          <Route path="/:role/:_id/appointments" element={<HospitalAppointments />} />

          {/* User / Patients Routes */}
          <Route path="/user" element={<AdminUser />} />
          <Route path="/users" element={<AdminUser />} />
          <Route path="/user/create" element={<AdminCreateUser />} />
          <Route path="/user/update/:_id" element={<AdminUpdateUser />} />

          {/* ContactUS & Newsletter */}
          <Route path="/contactus" element={<AdminContactUs />} />
          <Route path="/contactus/view/:_id" element={<AdminShowQuery />} />
          <Route path="/newsletter" element={<AdminNewsletter />} />
        </Routes>

        <Footer />
      </div>
    </div>
  );
}