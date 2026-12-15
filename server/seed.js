/**
 * seed.js  –  Populates the HealthCare database with realistic sample data.
 *
 * Usage:  cd server && node seed.js
 *
 * It is IDEMPOTENT  –  running it again will skip collections that already
 * have records (unless you pass --force to wipe & re-seed).
 */

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

/* ───────── Models ───────── */
const Specialization = require("./models/Specialization");
const Department     = require("./models/Department");
const Hospital       = require("./models/Hospital");
const HospitalDept   = require("./models/HospitalDepartment");
const Doctor         = require("./models/doctorModel/Doctor");
const Nurse          = require("./models/nurseModel/Nurse");
const Manufacturer   = require("./models/Manufacturer");
const MedicineCategory = require("./models/medicineModel/MedicineCategory");
const Medicine       = require("./models/medicineModel/Medicine");
const Lab            = require("./models/labModel/Lab");
const LabtestCategory = require("./models/labModel/LabtestCategory");
const Labtest        = require("./models/labModel/Labtest");
const Testimonial    = require("./models/Testimonial");
const Banner         = require("./models/Banner");
const Blog           = require("./models/Blog");
const HealthPackage  = require("./models/HealthPackage");

const FORCE = process.argv.includes("--force");
const pwd   = (plain) => bcrypt.hashSync(plain, 10);

/* ───────── Helpers ───────── */
async function seedCollection(Model, data, label) {
  const collection = Model.collection;
  try {
    const indexes = await collection.indexes();
    for (const idx of indexes) {
      if (idx.name === "username_1" && !Model.schema?.paths?.username) {
        await collection.dropIndex("username_1");
        console.log(`  🧹 Dropped stale index username_1 from ${collection.name}`);
      }
    }
  } catch (e) {
    // collection may not exist yet or index already dropped
  }

  const count = await Model.countDocuments();
  if (count > 0 && !FORCE) {
    console.log(`  ⏭  ${label}: ${count} docs already exist – skipping`);
    return null;
  }
  if (FORCE) await Model.deleteMany({});
  const docs = await Model.insertMany(data, { ordered: false });
  console.log(`  ✅ ${label}: inserted ${docs.length} docs`);
  return docs;
}

/* ═══════════════════════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════════════════════ */

// ── 1. Departments ──
const departmentsData = [
  { name: "Cardiology",        icon: "❤️" },
  { name: "Neurology",         icon: "🧠" },
  { name: "Orthopedics",       icon: "🦴" },
  { name: "Pediatrics",        icon: "👶" },
  { name: "Dermatology",       icon: "🧴" },
  { name: "Ophthalmology",     icon: "👁️" },
  { name: "ENT",               icon: "👂" },
  { name: "Gynecology",        icon: "🩺" },
  { name: "General Medicine",  icon: "💊" },
  { name: "Oncology",          icon: "🎗️" },
  { name: "Pulmonology",       icon: "🫁" },
  { name: "Urology",           icon: "🏥" },
];

// ── 2. Specializations ──
const specializationsData = [
  { name: "Cardiologist",       icon: "❤️",  description: "Heart and cardiovascular system specialist" },
  { name: "Neurologist",        icon: "🧠",  description: "Brain, spinal cord, and nerve disorder specialist" },
  { name: "Orthopedic Surgeon", icon: "🦴",  description: "Bone, joint, and musculoskeletal specialist" },
  { name: "Pediatrician",       icon: "👶",  description: "Child and adolescent healthcare specialist" },
  { name: "Dermatologist",      icon: "🧴",  description: "Skin, hair, and nail specialist" },
  { name: "Ophthalmologist",    icon: "👁️",  description: "Eye and vision care specialist" },
  { name: "ENT Specialist",     icon: "👂",  description: "Ear, nose, and throat specialist" },
  { name: "Gynecologist",       icon: "🩺",  description: "Women's reproductive health specialist" },
  { name: "General Physician",  icon: "💊",  description: "Primary care and internal medicine specialist" },
  { name: "Oncologist",         icon: "🎗️",  description: "Cancer diagnosis and treatment specialist" },
  { name: "Pulmonologist",      icon: "🫁",  description: "Lung and respiratory system specialist" },
  { name: "Dentist",            icon: "🦷",  description: "Dental and oral health specialist" },
];

// ── 3. Hospitals ──
const hospitalsData = [
  {
    name: "Apollo Multispeciality Hospital",
    email: "apollo@healthcare.com",
    phone: "9876543210",
    password: pwd("Hospital@123"),
    address: "154 Bannerghatta Road",
    pincode: 560076,
    city: "Bangalore",
    state: "Karnataka",
    establishYear: 1983,
    pic: ["https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=600"],
    accreditation: "NABH",
    emergencyContact: "1066",
  },
  {
    name: "Fortis Healthcare",
    email: "fortis@healthcare.com",
    phone: "9876543211",
    password: pwd("Hospital@123"),
    address: "Sector 62, Phase VIII, Mohali",
    pincode: 160062,
    city: "Mohali",
    state: "Punjab",
    establishYear: 1996,
    pic: ["https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600"],
    accreditation: "JCI",
    emergencyContact: "1800-102-3353",
  },
  {
    name: "Max Super Speciality Hospital",
    email: "max@healthcare.com",
    phone: "9876543212",
    password: pwd("Hospital@123"),
    address: "1, Press Enclave Road, Saket",
    pincode: 110017,
    city: "New Delhi",
    state: "Delhi",
    establishYear: 2000,
    pic: ["https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=600"],
    accreditation: "NABH",
    emergencyContact: "011-26515050",
  },
  {
    name: "Medanta – The Medicity",
    email: "medanta@healthcare.com",
    phone: "9876543213",
    password: pwd("Hospital@123"),
    address: "CH Baktawar Singh Rd, Sector 38",
    pincode: 122001,
    city: "Gurugram",
    state: "Haryana",
    establishYear: 2009,
    pic: ["https://images.unsplash.com/photo-1587351021355-a479a299d2f9?w=600"],
    accreditation: "NABH",
    emergencyContact: "0124-4141414",
  },
];

// ── 4. Manufacturers ──
const manufacturersData = [
  {
    name: "Rajesh Kapoor",
    email: "cipla@pharma.com",
    phone: "9900110011",
    companyName: "Cipla Ltd.",
    licenseNumber: "MFG-CIP-2024-001",
    gstNumber: "27AABCC1234A1Z5",
    establishedYear: 1935,
    website: "https://www.cipla.com",
    certifications: ["ISO 9001", "WHO-GMP"],
    address: "Cipla House, Peninsula Business Park",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400013",
    country: "India",
  },
  {
    name: "Sunil Reddy",
    email: "sunpharma@pharma.com",
    phone: "9900110022",
    companyName: "Sun Pharmaceutical Industries",
    licenseNumber: "MFG-SUN-2024-002",
    gstNumber: "24AABCS5678B2Z3",
    establishedYear: 1983,
    website: "https://www.sunpharma.com",
    certifications: ["ISO 9001", "FDA"],
    address: "Sun House, Plot 201",
    city: "Ahmedabad",
    state: "Gujarat",
    pincode: "380015",
    country: "India",
  },
  {
    name: "Priya Sharma",
    email: "drreddy@pharma.com",
    phone: "9900110033",
    companyName: "Dr. Reddy's Laboratories",
    licenseNumber: "MFG-DRL-2024-003",
    gstNumber: "36AABCD9012C3Z1",
    establishedYear: 1984,
    website: "https://www.drreddys.com",
    certifications: ["ISO 14001", "WHO-GMP", "FDA"],
    address: "8-2-337, Road No 3, Banjara Hills",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500034",
    country: "India",
  },
  {
    name: "Amit Patel",
    email: "mankind@pharma.com",
    phone: "9900110044",
    companyName: "Mankind Pharma Ltd.",
    licenseNumber: "MFG-MAN-2024-004",
    gstNumber: "06AABCM3456D4Z9",
    establishedYear: 1995,
    website: "https://www.mankindpharma.com",
    certifications: ["ISO 9001", "WHO-GMP"],
    address: "208, Okhla Industrial Estate Phase III",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110020",
    country: "India",
  },
];

// ── 5. Medicine Categories ──
const medicineCategoriesData = [
  { name: "Tablets",       pic: "https://cdn-icons-png.flaticon.com/512/2927/2927507.png", description: "Oral tablets and caplets" },
  { name: "Syrups",        pic: "https://cdn-icons-png.flaticon.com/512/3140/3140343.png", description: "Liquid oral suspensions" },
  { name: "Capsules",      pic: "https://cdn-icons-png.flaticon.com/512/1546/1546791.png", description: "Soft and hard gel capsules" },
  { name: "Injections",    pic: "https://cdn-icons-png.flaticon.com/512/3209/3209265.png", description: "Injectable solutions" },
  { name: "Ointments",     pic: "https://cdn-icons-png.flaticon.com/512/5991/5991598.png", description: "Topical creams and ointments" },
  { name: "Drops",         pic: "https://cdn-icons-png.flaticon.com/512/2927/2927443.png", description: "Eye, ear, and nasal drops" },
  { name: "Vitamins",      pic: "https://cdn-icons-png.flaticon.com/512/3209/3209094.png", description: "Dietary supplements and vitamins" },
  { name: "Ayurvedic",     pic: "https://cdn-icons-png.flaticon.com/512/2927/2927497.png", description: "Herbal and ayurvedic medicines" },
];

// ── 6. Labtest Categories ──
const labtestCategoriesData = [
  { name: "Blood Tests",        pic: "https://cdn-icons-png.flaticon.com/512/2927/2927590.png" },
  { name: "Urine Tests",        pic: "https://cdn-icons-png.flaticon.com/512/3209/3209169.png" },
  { name: "Thyroid Profile",    pic: "https://cdn-icons-png.flaticon.com/512/5991/5991635.png" },
  { name: "Diabetes Screening", pic: "https://cdn-icons-png.flaticon.com/512/2927/2927471.png" },
  { name: "Liver Function",     pic: "https://cdn-icons-png.flaticon.com/512/3209/3209112.png" },
  { name: "Kidney Function",    pic: "https://cdn-icons-png.flaticon.com/512/2927/2927456.png" },
  { name: "Heart Health",       pic: "https://cdn-icons-png.flaticon.com/512/3209/3209265.png" },
  { name: "Full Body Checkup",  pic: "https://cdn-icons-png.flaticon.com/512/2927/2927507.png" },
];

// ── 7. Testimonials ──
const testimonialsData = [
  { name: "Rahul Verma",    message: "The doctors here are incredibly skilled. My knee surgery was a complete success and recovery was smooth. Highly recommended!", designation: "Software Engineer", pic: "https://randomuser.me/api/portraits/men/32.jpg" },
  { name: "Priya Nair",     message: "Booked a lab test from home. The technician arrived on time, was very professional, and I got my reports the same evening. Amazing service!", designation: "School Teacher", pic: "https://randomuser.me/api/portraits/women/44.jpg" },
  { name: "Amit Joshi",     message: "Ordered medicines at midnight and they were delivered by 8 AM. The discounts are genuine and the quality is exactly what the doctor prescribed.", designation: "Business Owner", pic: "https://randomuser.me/api/portraits/men/65.jpg" },
  { name: "Sneha Kulkarni", message: "I had an online video consultation for my child's recurring fever. The pediatrician was patient, thorough, and the prescription worked perfectly.", designation: "Marketing Manager", pic: "https://randomuser.me/api/portraits/women/68.jpg" },
  { name: "Vikram Singh",   message: "Post-surgery home nursing service was outstanding. The nurse was caring, punctual, and kept me updated on every step of recovery.", designation: "Retired Army Officer", pic: "https://randomuser.me/api/portraits/men/41.jpg" },
  { name: "Ananya Desai",   message: "The full body health checkup package was thorough and affordable. I love how the reports are neatly organized and easy to understand.", designation: "Chartered Accountant", pic: "https://randomuser.me/api/portraits/women/22.jpg" },
];

// ── 8. Banners ──
const bannersData = [
  { title: "Flat 25% Off on First Medicine Order",         pic: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=1200&h=400&fit=crop" },
  { title: "Free Home Sample Collection on Lab Tests",     pic: "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=1200&h=400&fit=crop" },
  { title: "Book Online Doctor Consultation from ₹199",    pic: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&h=400&fit=crop" },
  { title: "Full Body Health Checkup Starting ₹999",       pic: "https://images.unsplash.com/photo-1551190822-a9ce113ac100?w=1200&h=400&fit=crop" },
  { title: "Home Nursing – Expert Care at Your Doorstep",  pic: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=1200&h=400&fit=crop" },
];

// ── 9. Blogs ──
const blogsData = [
  {
    title: "10 Heart-Healthy Foods You Should Eat Every Day",
    pic: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=600",
    shortDescription: "Discover the top 10 foods that can keep your heart healthy and reduce the risk of cardiovascular disease.",
    longDescription: "Heart disease is the leading cause of death globally, but it is largely preventable with the right diet and lifestyle choices. In this article, we explore ten nutrient-rich foods — including oats, salmon, berries, nuts, leafy greens, avocados, olive oil, beans, dark chocolate, and garlic — that have been scientifically shown to lower cholesterol, reduce blood pressure, and improve overall heart function. Each food is backed by research from top cardiology journals, and we provide practical tips on how to incorporate them into your daily meals. Whether you're managing an existing heart condition or simply want to stay proactive, these dietary changes can make a meaningful difference.",
    category: "Heart Health",
    tags: "heart,diet,nutrition,health",
    author: "Dr. Meera Sharma",
  },
  {
    title: "Understanding Diabetes: Symptoms, Management & Prevention",
    pic: "https://images.unsplash.com/photo-1593491034932-760e9be91e43?w=600",
    shortDescription: "A comprehensive guide to recognizing early signs of diabetes and managing blood sugar levels effectively.",
    longDescription: "Diabetes affects over 77 million Indians, making it one of the most widespread chronic conditions in the country. This guide covers the two main types — Type 1 and Type 2 — and explains the key symptoms to watch for: frequent urination, excessive thirst, unexplained weight loss, blurred vision, and slow wound healing. We walk you through the latest diagnostic criteria (HbA1c, fasting glucose, OGTT), and present evidence-based management strategies including dietary planning, exercise routines, oral medications, and insulin therapy. We also discuss how continuous glucose monitors and smart insulin pens are revolutionizing diabetes care. Prevention strategies for pre-diabetics are covered in detail.",
    category: "Diabetes",
    tags: "diabetes,blood-sugar,health,prevention",
    author: "Dr. Rohit Kapoor",
  },
  {
    title: "Mental Health Matters: Breaking the Stigma",
    pic: "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=600",
    shortDescription: "Why mental health deserves the same attention as physical health, and how to seek help without shame.",
    longDescription: "Mental health conditions affect 1 in 5 adults, yet only a fraction seek professional help due to social stigma and lack of awareness. This article discusses common conditions like anxiety, depression, PTSD, and OCD, and explains the biological, psychological, and social factors behind them. We interview clinical psychologists and psychiatrists to present practical self-care tips, therapy options (CBT, DBT, EMDR), and when medication may be appropriate. We also discuss workplace mental health programs and India's new tele-mental health helpline (Tele-MANAS) that offers free counseling. If you or someone you know is struggling, this article provides resources and encouragement to take the first step.",
    category: "Mental Health",
    tags: "mental-health,anxiety,depression,wellness",
    author: "Dr. Kavita Iyer",
  },
  {
    title: "Child Vaccination Schedule: A Complete Guide for Parents",
    pic: "https://images.unsplash.com/photo-1632053001332-2f1e4e001dc7?w=600",
    shortDescription: "Everything parents need to know about immunization timelines from birth to 16 years.",
    longDescription: "Vaccinations are one of the most effective ways to protect children from life-threatening infectious diseases. India's Universal Immunization Programme (UIP) provides free vaccines for diseases such as tuberculosis (BCG), polio (OPV/IPV), diphtheria, pertussis, tetanus (DPT), measles, rubella (MR), hepatitis B, and rotavirus. This comprehensive guide presents the full vaccination schedule from birth through adolescence, explains the purpose of each vaccine, discusses common side effects and when to consult a doctor, and addresses frequently asked questions about vaccine safety. We also cover additional recommended vaccines (varicella, HPV, typhoid, influenza) and the importance of booster doses.",
    category: "Pediatrics",
    tags: "vaccination,children,pediatrics,immunization",
    author: "Dr. Anita Deshmukh",
  },
  {
    title: "Home Remedies vs. Modern Medicine: Finding the Balance",
    pic: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600",
    shortDescription: "When are home remedies effective, and when should you rely on modern medical treatment?",
    longDescription: "From turmeric milk for colds to tulsi tea for stress, home remedies have been part of Indian households for centuries. While many have genuine medicinal properties backed by modern pharmacology, others are based on anecdotal evidence and can delay proper treatment. This article reviews 15 popular home remedies, examines the scientific evidence for and against each, and provides clear guidelines on when it's safe to try a home remedy versus when you should see a doctor immediately. We consult Ayurvedic practitioners and allopathic physicians alike to present a balanced perspective, emphasizing that the best health outcomes often come from integrating traditional wisdom with evidence-based medicine.",
    category: "General Health",
    tags: "home-remedies,ayurveda,modern-medicine,health",
    author: "Dr. Sanjay Gupta",
  },
];

/* ═══════════════════════════════════════════════════════════
   MAIN
   ═══════════════════════════════════════════════════════════ */

async function main() {
  console.log("\n🌱 HealthCare Database Seeder");
  console.log("─".repeat(50));

  await mongoose.connect(process.env.DB_KEY);
  console.log("✅ Connected to MongoDB\n");

  // ── 1. Departments ──
  const deptDocs = await seedCollection(Department, departmentsData, "Departments") 
    || await Department.find();

  // ── 2. Specializations ──
  const specDocs = await seedCollection(Specialization, specializationsData, "Specializations")
    || await Specialization.find();

  // ── 3. Hospitals (with department refs) ──
  const hospData = hospitalsData.map((h, i) => ({
    ...h,
    departments: [deptDocs[i % deptDocs.length]._id, deptDocs[(i + 3) % deptDocs.length]._id, deptDocs[(i + 6) % deptDocs.length]._id],
  }));
  const hospDocs = await seedCollection(Hospital, hospData, "Hospitals")
    || await Hospital.find();

  // ── 4. HospitalDepartments (junction) ──
  const hospDeptData = [];
  for (const hosp of hospDocs) {
    for (const deptId of (hosp.departments || []).slice(0, 3)) {
      hospDeptData.push({ hospital: hosp._id, department: deptId });
    }
  }
  await seedCollection(HospitalDept, hospDeptData, "HospitalDepartments");

  // ── 5. Doctors ──
  const doctorsData = [
    {
      name: "Dr. Arun Mehta",
      email: "arun.mehta@healthcare.com",
      dob: "1975-04-12",
      phone: "9812345001",
      password: pwd("Doctor@123"),
      pic: "https://randomuser.me/api/portraits/men/75.jpg",
      specialization: specDocs.find(s => s.name === "Cardiologist")?._id,
      hospital: hospDocs[0]?._id,
      bio: "Senior Cardiologist with 20+ years of experience in interventional cardiology, heart failure management, and cardiac rehabilitation.",
      qualification: "MBBS, MD (Cardiology), DM (Interventional Cardiology)",
      experience: 20,
      consultationType: [
        { mode: "Offline", fees: 800, avgDuration: 20 },
        { mode: "Online Video", fees: 500, avgDuration: 15 },
      ],
      address: "Apollo Hospital, Bannerghatta Road",
      pincode: 560076,
      city: "Bangalore",
      state: "Karnataka",
      verified: true,
      active: true,
    },
    {
      name: "Dr. Sneha Iyer",
      email: "sneha.iyer@healthcare.com",
      dob: "1982-08-25",
      phone: "9812345002",
      password: pwd("Doctor@123"),
      pic: "https://randomuser.me/api/portraits/women/65.jpg",
      specialization: specDocs.find(s => s.name === "Dermatologist")?._id,
      hospital: hospDocs[0]?._id,
      bio: "Expert dermatologist specializing in acne treatment, skin rejuvenation, laser therapy, and cosmetic dermatology.",
      qualification: "MBBS, MD (Dermatology), Fellowship in Cosmetic Dermatology",
      experience: 12,
      consultationType: [
        { mode: "Offline", fees: 600, avgDuration: 15 },
        { mode: "Online Video", fees: 400, avgDuration: 10 },
        { mode: "Chat And Audio call", fees: 300, avgDuration: 10 },
      ],
      address: "Apollo Hospital, Bannerghatta Road",
      pincode: 560076,
      city: "Bangalore",
      state: "Karnataka",
      verified: true,
      active: true,
    },
    {
      name: "Dr. Rajesh Kumar",
      email: "rajesh.kumar@healthcare.com",
      dob: "1970-01-15",
      phone: "9812345003",
      password: pwd("Doctor@123"),
      pic: "https://randomuser.me/api/portraits/men/52.jpg",
      specialization: specDocs.find(s => s.name === "Orthopedic Surgeon")?._id,
      hospital: hospDocs[1]?._id,
      bio: "Renowned orthopedic surgeon with expertise in joint replacement, sports injuries, spine surgery, and trauma management.",
      qualification: "MBBS, MS (Ortho), Fellowship in Joint Replacement – UK",
      experience: 25,
      consultationType: [
        { mode: "Offline", fees: 1000, avgDuration: 25 },
        { mode: "Online Video", fees: 600, avgDuration: 15 },
      ],
      address: "Fortis Hospital, Sector 62",
      pincode: 160062,
      city: "Mohali",
      state: "Punjab",
      verified: true,
      active: true,
    },
    {
      name: "Dr. Kavita Desai",
      email: "kavita.desai@healthcare.com",
      dob: "1985-11-03",
      phone: "9812345004",
      password: pwd("Doctor@123"),
      pic: "https://randomuser.me/api/portraits/women/48.jpg",
      specialization: specDocs.find(s => s.name === "Gynecologist")?._id,
      hospital: hospDocs[2]?._id,
      bio: "Experienced gynecologist specializing in high-risk pregnancies, laparoscopic surgery, fertility treatments, and women's wellness.",
      qualification: "MBBS, MS (OBG), DNB, Fellowship in Reproductive Medicine",
      experience: 15,
      consultationType: [
        { mode: "Offline", fees: 700, avgDuration: 20 },
        { mode: "Online Video", fees: 450, avgDuration: 15 },
      ],
      address: "Max Hospital, Saket",
      pincode: 110017,
      city: "New Delhi",
      state: "Delhi",
      verified: true,
      active: true,
    },
    {
      name: "Dr. Vikram Patel",
      email: "vikram.patel@healthcare.com",
      dob: "1978-06-20",
      phone: "9812345005",
      password: pwd("Doctor@123"),
      pic: "https://randomuser.me/api/portraits/men/36.jpg",
      specialization: specDocs.find(s => s.name === "Neurologist")?._id,
      hospital: hospDocs[3]?._id,
      bio: "Leading neurologist with deep expertise in stroke management, epilepsy, neurodegenerative diseases, and headache disorders.",
      qualification: "MBBS, MD (Medicine), DM (Neurology) – AIIMS",
      experience: 18,
      consultationType: [
        { mode: "Offline", fees: 900, avgDuration: 25 },
        { mode: "Online Video", fees: 550, avgDuration: 15 },
        { mode: "Chat And Audio call", fees: 350, avgDuration: 10 },
      ],
      address: "Medanta – The Medicity, Sector 38",
      pincode: 122001,
      city: "Gurugram",
      state: "Haryana",
      verified: true,
      active: true,
    },
    {
      name: "Dr. Nandini Rao",
      email: "nandini.rao@healthcare.com",
      dob: "1988-03-14",
      phone: "9812345006",
      password: pwd("Doctor@123"),
      pic: "https://randomuser.me/api/portraits/women/33.jpg",
      specialization: specDocs.find(s => s.name === "Pediatrician")?._id,
      hospital: hospDocs[0]?._id,
      bio: "Compassionate pediatrician with focus on neonatal care, childhood infections, growth monitoring, and adolescent medicine.",
      qualification: "MBBS, MD (Pediatrics), IAP Fellowship in Neonatology",
      experience: 10,
      consultationType: [
        { mode: "Offline", fees: 500, avgDuration: 20 },
        { mode: "Online Video", fees: 350, avgDuration: 15 },
      ],
      address: "Apollo Hospital, Bannerghatta Road",
      pincode: 560076,
      city: "Bangalore",
      state: "Karnataka",
      verified: true,
      active: true,
    },
    {
      name: "Dr. Suresh Nair",
      email: "suresh.nair@healthcare.com",
      dob: "1973-09-09",
      phone: "9812345007",
      password: pwd("Doctor@123"),
      pic: "https://randomuser.me/api/portraits/men/55.jpg",
      specialization: specDocs.find(s => s.name === "General Physician")?._id,
      hospital: hospDocs[1]?._id,
      bio: "Trusted general physician with 22 years of practice in family medicine, preventive health, chronic disease management, and geriatric care.",
      qualification: "MBBS, MD (Internal Medicine)",
      experience: 22,
      consultationType: [
        { mode: "Offline", fees: 400, avgDuration: 15 },
        { mode: "Online Video", fees: 300, avgDuration: 10 },
        { mode: "Chat And Audio call", fees: 200, avgDuration: 10 },
      ],
      address: "Fortis Hospital, Sector 62",
      pincode: 160062,
      city: "Mohali",
      state: "Punjab",
      verified: true,
      active: true,
    },
    {
      name: "Dr. Pooja Gupta",
      email: "pooja.gupta@healthcare.com",
      dob: "1990-12-01",
      phone: "9812345008",
      password: pwd("Doctor@123"),
      pic: "https://randomuser.me/api/portraits/women/29.jpg",
      specialization: specDocs.find(s => s.name === "Ophthalmologist")?._id,
      hospital: hospDocs[2]?._id,
      bio: "Young and dynamic ophthalmologist specializing in cataract surgery, LASIK, retinal disorders, and pediatric ophthalmology.",
      qualification: "MBBS, MS (Ophthalmology), Fellowship in Vitreo-Retinal Surgery",
      experience: 8,
      consultationType: [
        { mode: "Offline", fees: 600, avgDuration: 15 },
        { mode: "Online Video", fees: 350, avgDuration: 10 },
      ],
      address: "Max Hospital, Saket",
      pincode: 110017,
      city: "New Delhi",
      state: "Delhi",
      verified: true,
      active: true,
    },
    {
      name: "Dr. Manish Tiwari",
      email: "manish.tiwari@healthcare.com",
      dob: "1980-07-22",
      phone: "9812345009",
      password: pwd("Doctor@123"),
      pic: "https://randomuser.me/api/portraits/men/42.jpg",
      specialization: specDocs.find(s => s.name === "Pulmonologist")?._id,
      hospital: hospDocs[3]?._id,
      bio: "Experienced pulmonologist specializing in asthma, COPD, sleep apnea, lung infections, and interventional pulmonology.",
      qualification: "MBBS, MD (Pulmonary Medicine), FCCP",
      experience: 16,
      consultationType: [
        { mode: "Offline", fees: 700, avgDuration: 20 },
        { mode: "Online Video", fees: 450, avgDuration: 15 },
      ],
      address: "Medanta – The Medicity, Sector 38",
      pincode: 122001,
      city: "Gurugram",
      state: "Haryana",
      verified: true,
      active: true,
    },
    {
      name: "Dr. Deepa Menon",
      email: "deepa.menon@healthcare.com",
      dob: "1986-05-18",
      phone: "9812345010",
      password: pwd("Doctor@123"),
      pic: "https://randomuser.me/api/portraits/women/51.jpg",
      specialization: specDocs.find(s => s.name === "Dentist")?._id,
      hospital: hospDocs[1]?._id,
      bio: "Skilled dentist with expertise in cosmetic dentistry, root canal treatment, dental implants, and orthodontics.",
      qualification: "BDS, MDS (Conservative Dentistry), Fellowship in Implantology",
      experience: 11,
      consultationType: [
        { mode: "Offline", fees: 500, avgDuration: 30 },
      ],
      address: "Fortis Hospital, Sector 62",
      pincode: 160062,
      city: "Mohali",
      state: "Punjab",
      verified: true,
      active: true,
    },
  ];
  const docDocs = await seedCollection(Doctor, doctorsData, "Doctors")
    || await Doctor.find();

  // ── 6. Nurses ──
  const nursesData = [
    {
      name: "Anjali Sharma",
      email: "anjali.nurse@healthcare.com",
      dob: "1992-02-14",
      phone: "9898765001",
      password: pwd("Nurse@123"),
      bio: "Registered nurse with 8 years of experience in ICU, post-operative care, and wound management. Certified in BLS and ACLS.",
      qualification: "BSc Nursing, Diploma in Critical Care",
      experience: 8,
      hospital: hospDocs[0]?._id,
      departments: [deptDocs.find(d => d.name === "Cardiology")?._id, deptDocs.find(d => d.name === "General Medicine")?._id].filter(Boolean),
      fees: 1200,
      address: "Koramangala, Bangalore",
      pincode: 560034,
      city: "Bangalore",
      state: "Karnataka",
      active: true,
    },
    {
      name: "Priya Rajan",
      email: "priya.nurse@healthcare.com",
      dob: "1994-07-22",
      phone: "9898765002",
      password: pwd("Nurse@123"),
      bio: "Skilled home care nurse specializing in elderly care, diabetes management, and physiotherapy assistance. Warm and compassionate.",
      qualification: "GNM, Certificate in Geriatric Nursing",
      experience: 6,
      hospital: hospDocs[1]?._id,
      departments: [deptDocs.find(d => d.name === "Orthopedics")?._id, deptDocs.find(d => d.name === "General Medicine")?._id].filter(Boolean),
      fees: 1000,
      address: "Sector 22, Chandigarh",
      pincode: 160022,
      city: "Chandigarh",
      state: "Punjab",
      active: true,
    },
    {
      name: "Fatima Khan",
      email: "fatima.nurse@healthcare.com",
      dob: "1990-11-05",
      phone: "9898765003",
      password: pwd("Nurse@123"),
      bio: "Neonatal and pediatric care expert with 10 years of experience. NICU-trained and certified lactation consultant.",
      qualification: "BSc Nursing, MSc (Pediatric Nursing)",
      experience: 10,
      hospital: hospDocs[2]?._id,
      departments: [deptDocs.find(d => d.name === "Pediatrics")?._id].filter(Boolean),
      fees: 1500,
      address: "Lajpat Nagar, New Delhi",
      pincode: 110024,
      city: "New Delhi",
      state: "Delhi",
      active: true,
    },
    {
      name: "Meena Devi",
      email: "meena.nurse@healthcare.com",
      dob: "1988-04-30",
      phone: "9898765004",
      password: pwd("Nurse@123"),
      bio: "Experienced surgical nurse with proficiency in OT assistance, pre/post-operative patient care, and emergency medicine.",
      qualification: "BSc Nursing, Certificate in OT Techniques",
      experience: 12,
      hospital: hospDocs[3]?._id,
      departments: [deptDocs.find(d => d.name === "Neurology")?._id, deptDocs.find(d => d.name === "Cardiology")?._id].filter(Boolean),
      fees: 1400,
      address: "DLF Phase 3, Gurugram",
      pincode: 122002,
      city: "Gurugram",
      state: "Haryana",
      active: true,
    },
    {
      name: "Rekha Patil",
      email: "rekha.nurse@healthcare.com",
      dob: "1993-09-12",
      phone: "9898765005",
      password: pwd("Nurse@123"),
      bio: "Compassionate home care nurse specializing in wound dressing, IV therapy, catheter care, and injection administration.",
      qualification: "GNM, Diploma in Community Health Nursing",
      experience: 7,
      hospital: hospDocs[0]?._id,
      departments: [deptDocs.find(d => d.name === "Dermatology")?._id, deptDocs.find(d => d.name === "General Medicine")?._id].filter(Boolean),
      fees: 900,
      address: "Jayanagar, Bangalore",
      pincode: 560041,
      city: "Bangalore",
      state: "Karnataka",
      active: true,
    },
    {
      name: "Sunita Rawat",
      email: "sunita.nurse@healthcare.com",
      dob: "1991-01-18",
      phone: "9898765006",
      password: pwd("Nurse@123"),
      bio: "Oncology-trained nurse with gentle bedside manner. Expert in chemotherapy support, palliative care, and pain management.",
      qualification: "BSc Nursing, PG Diploma in Oncology Nursing",
      experience: 9,
      hospital: hospDocs[2]?._id,
      departments: [deptDocs.find(d => d.name === "Oncology")?._id].filter(Boolean),
      fees: 1600,
      address: "Dwarka Sector 7, New Delhi",
      pincode: 110075,
      city: "New Delhi",
      state: "Delhi",
      active: true,
    },
  ];
  await seedCollection(Nurse, nursesData, "Nurses");

  // ── 7. Manufacturers ──
  const mfrDocs = await seedCollection(Manufacturer, manufacturersData, "Manufacturers")
    || await Manufacturer.find();

  // ── 8. Medicine Categories ──
  const medCatDocs = await seedCollection(MedicineCategory, medicineCategoriesData, "MedicineCategories")
    || await MedicineCategory.find();

  // ── 9. Medicines ──
  const medicinesData = [
    { name: "Paracetamol 500mg",         medicineCategory: medCatDocs.find(c => c.name === "Tablets")?._id,   pic: ["https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400"], description: "Paracetamol is used to relieve mild to moderate pain from headaches, muscle aches, toothaches, colds, and fevers. Take as directed by your physician.", basePrice: 35, discount: 10, finalPrice: 32, stock: true, stockQuantity: 500, expireDate: "2028-06-15", manufacturer: mfrDocs[0]?._id },
    { name: "Azithromycin 500mg",        medicineCategory: medCatDocs.find(c => c.name === "Tablets")?._id,   pic: ["https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400"], description: "Azithromycin is an antibiotic used to treat various bacterial infections including respiratory, skin, and ear infections.", basePrice: 120, discount: 15, finalPrice: 102, stock: true, stockQuantity: 300, expireDate: "2028-03-20", manufacturer: mfrDocs[1]?._id },
    { name: "Amoxicillin Capsule 250mg", medicineCategory: medCatDocs.find(c => c.name === "Capsules")?._id,  pic: ["https://images.unsplash.com/photo-1550572017-edd951b55104?w=400"], description: "Amoxicillin is a penicillin-type antibiotic used to treat a variety of bacterial infections. Effective against tonsillitis, bronchitis, and urinary tract infections.", basePrice: 85, discount: 12, finalPrice: 75, stock: true, stockQuantity: 400, expireDate: "2027-12-31", manufacturer: mfrDocs[2]?._id },
    { name: "Cetirizine 10mg",           medicineCategory: medCatDocs.find(c => c.name === "Tablets")?._id,   pic: ["https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=400"], description: "Cetirizine is an antihistamine used to relieve allergy symptoms such as runny nose, sneezing, itchy eyes, and hives.", basePrice: 45, discount: 20, finalPrice: 36, stock: true, stockQuantity: 600, expireDate: "2028-09-10", manufacturer: mfrDocs[3]?._id },
    { name: "Cough Syrup (Benadryl)",    medicineCategory: medCatDocs.find(c => c.name === "Syrups")?._id,    pic: ["https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=400"], description: "Benadryl cough syrup provides quick relief from dry and wet cough. Suitable for adults and children above 6 years.", basePrice: 110, discount: 10, finalPrice: 99, stock: true, stockQuantity: 250, expireDate: "2027-11-15", manufacturer: mfrDocs[0]?._id },
    { name: "Insulin Injection (Huminsulin)", medicineCategory: medCatDocs.find(c => c.name === "Injections")?._id, pic: ["https://images.unsplash.com/photo-1612462766655-7e22e3bfa0f2?w=400"], description: "Huminsulin is a rapid-acting insulin injection for managing blood glucose levels in Type 1 and Type 2 diabetes patients.", basePrice: 450, discount: 5, finalPrice: 428, stock: true, stockQuantity: 100, expireDate: "2027-08-25", manufacturer: mfrDocs[1]?._id },
    { name: "Betadine Ointment 15g",     medicineCategory: medCatDocs.find(c => c.name === "Ointments")?._id, pic: ["https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400"], description: "Betadine antiseptic ointment for minor cuts, burns, and wound infection prevention. Provides broad-spectrum germ protection.", basePrice: 75, discount: 8, finalPrice: 69, stock: true, stockQuantity: 350, expireDate: "2028-02-28", manufacturer: mfrDocs[2]?._id },
    { name: "Ciprofloxacin Eye Drops",   medicineCategory: medCatDocs.find(c => c.name === "Drops")?._id,     pic: ["https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=400"], description: "Ciprofloxacin ophthalmic drops for bacterial conjunctivitis and corneal ulcers. Use as prescribed by your ophthalmologist.", basePrice: 65, discount: 10, finalPrice: 59, stock: true, stockQuantity: 200, expireDate: "2027-10-20", manufacturer: mfrDocs[3]?._id },
    { name: "Multivitamin Daily Health", medicineCategory: medCatDocs.find(c => c.name === "Vitamins")?._id,  pic: ["https://images.unsplash.com/photo-1556228578-626e9590b81b?w=400"], description: "Complete daily multivitamin with Vitamin A, B-complex, C, D3, E, Zinc, and Iron. Supports immunity, energy, and overall health.", basePrice: 350, discount: 25, finalPrice: 263, stock: true, stockQuantity: 450, expireDate: "2028-12-15", manufacturer: mfrDocs[0]?._id },
    { name: "Omega-3 Fish Oil Capsules", medicineCategory: medCatDocs.find(c => c.name === "Capsules")?._id,  pic: ["https://images.unsplash.com/photo-1559757175-5700dde675bc?w=400"], description: "High-potency Omega-3 fish oil capsules (1000mg) for heart health, joint support, and brain function. No fishy aftertaste.", basePrice: 480, discount: 20, finalPrice: 384, stock: true, stockQuantity: 320, expireDate: "2028-07-30", manufacturer: mfrDocs[1]?._id },
    { name: "Chyawanprash (Dabur) 500g", medicineCategory: medCatDocs.find(c => c.name === "Ayurvedic")?._id, pic: ["https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400"], description: "Dabur Chyawanprash — a time-tested Ayurvedic formulation with Amla, herbs, and spices to boost immunity and vitality.", basePrice: 299, discount: 15, finalPrice: 254, stock: true, stockQuantity: 180, expireDate: "2028-04-10", manufacturer: mfrDocs[3]?._id },
    { name: "Pantoprazole 40mg",         medicineCategory: medCatDocs.find(c => c.name === "Tablets")?._id,   pic: ["https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400"], description: "Pantoprazole is a proton pump inhibitor used to treat acid reflux, GERD, and stomach ulcers. Take before breakfast.", basePrice: 95, discount: 12, finalPrice: 84, stock: true, stockQuantity: 380, expireDate: "2028-01-25", manufacturer: mfrDocs[2]?._id },
    { name: "Metformin 500mg",           medicineCategory: medCatDocs.find(c => c.name === "Tablets")?._id,   pic: ["https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400"], description: "Metformin is an oral anti-diabetic medication used for Type 2 diabetes. It lowers blood glucose by improving insulin sensitivity.", basePrice: 55, discount: 10, finalPrice: 50, stock: true, stockQuantity: 700, expireDate: "2028-05-20", manufacturer: mfrDocs[0]?._id },
    { name: "Ibuprofen 400mg",           medicineCategory: medCatDocs.find(c => c.name === "Tablets")?._id,   pic: ["https://images.unsplash.com/photo-1550572017-edd951b55104?w=400"], description: "Ibuprofen is a nonsteroidal anti-inflammatory drug (NSAID) for pain relief, fever reduction, and inflammation management.", basePrice: 40, discount: 8, finalPrice: 37, stock: true, stockQuantity: 550, expireDate: "2028-08-12", manufacturer: mfrDocs[1]?._id },
    { name: "ORS Powder (Electral)",     medicineCategory: medCatDocs.find(c => c.name === "Syrups")?._id,    pic: ["https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=400"], description: "Electral ORS powder for rehydration during diarrhea, vomiting, and dehydration. WHO-recommended formula. Safe for all ages.", basePrice: 25, discount: 5, finalPrice: 24, stock: true, stockQuantity: 800, expireDate: "2028-10-01", manufacturer: mfrDocs[3]?._id },
  ];
  await seedCollection(Medicine, medicinesData, "Medicines");

  // ── 10. Labs ──
  const labsData = [
    {
      name: "HealthPath Diagnostics",
      username: "healthpath",
      email: "healthpath@lab.com",
      phone: "9777654001",
      password: pwd("Lab@123"),
      pic: ["https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400"],
      availableDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      openingTime: "07:00",
      closingTime: "21:00",
      address: "12th Cross, Indiranagar",
      pincode: 560038,
      city: "Bangalore",
      state: "Karnataka",
    },
    {
      name: "MedScan Laboratories",
      username: "medscan",
      email: "medscan@lab.com",
      phone: "9777654002",
      password: pwd("Lab@123"),
      pic: ["https://images.unsplash.com/photo-1582719471384-894fbb16f461?w=400"],
      availableDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      openingTime: "06:30",
      closingTime: "22:00",
      address: "Block A, Sector 18, Noida",
      pincode: 201301,
      city: "Noida",
      state: "Uttar Pradesh",
    },
    {
      name: "CureWell Pathology Centre",
      username: "curewell",
      email: "curewell@lab.com",
      phone: "9777654003",
      password: pwd("Lab@123"),
      pic: ["https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400"],
      availableDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      openingTime: "08:00",
      closingTime: "20:00",
      address: "Dadar West, Near Station",
      pincode: 400028,
      city: "Mumbai",
      state: "Maharashtra",
    },
  ];
  const labDocs = await seedCollection(Lab, labsData, "Labs")
    || await Lab.find();

  // ── 11. Labtest Categories ──
  const ltCatDocs = await seedCollection(LabtestCategory, labtestCategoriesData, "LabtestCategories")
    || await LabtestCategory.find();

  // ── 12. Lab Tests ──
  const labtestsData = [
    { name: "Complete Blood Count (CBC)",      labtestCategory: ltCatDocs.find(c => c.name === "Blood Tests")?._id,         lab: labDocs[0]?._id, pic: "https://cdn-icons-png.flaticon.com/512/2927/2927590.png", description: "CBC measures red blood cells, white blood cells, hemoglobin, hematocrit, and platelet count. Essential for detecting infections, anemia, and blood disorders.", sampleRequired: "Blood (3ml EDTA tube)", preperation: "No fasting required", reportTime: "Same Day (6-8 hrs)", basePrice: 450, discount: 20, finalPrice: 360 },
    { name: "Thyroid Profile (T3, T4, TSH)",   labtestCategory: ltCatDocs.find(c => c.name === "Thyroid Profile")?._id,     lab: labDocs[0]?._id, pic: "https://cdn-icons-png.flaticon.com/512/5991/5991635.png", description: "Measures thyroid hormones T3, T4, and TSH levels to evaluate thyroid gland function. Helps diagnose hypo/hyperthyroidism.", sampleRequired: "Blood (3ml serum tube)", preperation: "No fasting required. Take sample before thyroid medication.", reportTime: "Same Day (8-10 hrs)", basePrice: 650, discount: 15, finalPrice: 553 },
    { name: "HbA1c (Glycated Hemoglobin)",     labtestCategory: ltCatDocs.find(c => c.name === "Diabetes Screening")?._id,  lab: labDocs[1]?._id, pic: "https://cdn-icons-png.flaticon.com/512/2927/2927471.png", description: "HbA1c gives an average blood sugar level over the past 2-3 months. Critical for diabetes diagnosis and monitoring treatment effectiveness.", sampleRequired: "Blood (3ml EDTA tube)", preperation: "No fasting required", reportTime: "Same Day (6 hrs)", basePrice: 500, discount: 10, finalPrice: 450 },
    { name: "Lipid Profile",                   labtestCategory: ltCatDocs.find(c => c.name === "Heart Health")?._id,        lab: labDocs[1]?._id, pic: "https://cdn-icons-png.flaticon.com/512/3209/3209265.png", description: "Measures total cholesterol, HDL, LDL, VLDL, and triglycerides. Assesses risk for heart disease, stroke, and atherosclerosis.", sampleRequired: "Blood (3ml serum tube)", preperation: "10-12 hours fasting required", reportTime: "Same Day (8 hrs)", basePrice: 550, discount: 18, finalPrice: 451 },
    { name: "Liver Function Test (LFT)",       labtestCategory: ltCatDocs.find(c => c.name === "Liver Function")?._id,      lab: labDocs[2]?._id, pic: "https://cdn-icons-png.flaticon.com/512/3209/3209112.png", description: "LFT measures enzymes (ALT, AST, ALP), bilirubin, albumin, and total protein to assess liver health and detect hepatitis or liver disease.", sampleRequired: "Blood (3ml serum tube)", preperation: "10-12 hours fasting recommended", reportTime: "Next Day", basePrice: 700, discount: 12, finalPrice: 616 },
    { name: "Kidney Function Test (KFT/RFT)",  labtestCategory: ltCatDocs.find(c => c.name === "Kidney Function")?._id,     lab: labDocs[2]?._id, pic: "https://cdn-icons-png.flaticon.com/512/2927/2927456.png", description: "KFT measures creatinine, BUN, uric acid, and electrolytes to evaluate kidney function. Important for patients on medication or with diabetes.", sampleRequired: "Blood (3ml serum tube)", preperation: "No fasting required", reportTime: "Same Day (8 hrs)", basePrice: 600, discount: 15, finalPrice: 510 },
    { name: "Urine Routine Examination",       labtestCategory: ltCatDocs.find(c => c.name === "Urine Tests")?._id,         lab: labDocs[0]?._id, pic: "https://cdn-icons-png.flaticon.com/512/3209/3209169.png", description: "Complete urine analysis including physical, chemical, and microscopic examination. Detects UTIs, kidney disease, and diabetes.", sampleRequired: "Mid-stream urine (20ml)", preperation: "Collect early morning sample for best results", reportTime: "Same Day (4 hrs)", basePrice: 200, discount: 10, finalPrice: 180 },
    { name: "Fasting Blood Sugar (FBS)",       labtestCategory: ltCatDocs.find(c => c.name === "Diabetes Screening")?._id,  lab: labDocs[1]?._id, pic: "https://cdn-icons-png.flaticon.com/512/2927/2927471.png", description: "Measures blood glucose after overnight fasting. Used to screen for diabetes and monitor treatment. Normal range: 70-100 mg/dL.", sampleRequired: "Blood (2ml fluoride tube)", preperation: "10-12 hours overnight fasting mandatory", reportTime: "Same Day (3 hrs)", basePrice: 150, discount: 10, finalPrice: 135 },
    { name: "Full Body Health Checkup",        labtestCategory: ltCatDocs.find(c => c.name === "Full Body Checkup")?._id,   lab: labDocs[0]?._id, pic: "https://cdn-icons-png.flaticon.com/512/2927/2927507.png", description: "Comprehensive 70+ parameter checkup including CBC, Thyroid, Lipid, Liver, Kidney, Sugar, Vitamin D, B12, Iron, and Urine. Ideal annual screening.", sampleRequired: "Blood (10ml) + Urine", preperation: "10-12 hours fasting required", reportTime: "24-48 hours", basePrice: 2500, discount: 30, finalPrice: 1750 },
    { name: "Vitamin D (25-OH) Test",          labtestCategory: ltCatDocs.find(c => c.name === "Blood Tests")?._id,         lab: labDocs[2]?._id, pic: "https://cdn-icons-png.flaticon.com/512/2927/2927590.png", description: "Measures 25-hydroxyvitamin D levels. Vitamin D deficiency is extremely common in India and leads to bone weakness, fatigue, and immune issues.", sampleRequired: "Blood (3ml serum tube)", preperation: "No fasting required", reportTime: "Next Day", basePrice: 800, discount: 20, finalPrice: 640 },
    { name: "Vitamin B12 Test",                labtestCategory: ltCatDocs.find(c => c.name === "Blood Tests")?._id,         lab: labDocs[1]?._id, pic: "https://cdn-icons-png.flaticon.com/512/2927/2927590.png", description: "Measures serum Vitamin B12 levels. Deficiency causes fatigue, numbness, memory issues, and anemia. Common in vegetarians.", sampleRequired: "Blood (3ml serum tube)", preperation: "No fasting required", reportTime: "Next Day", basePrice: 700, discount: 15, finalPrice: 595 },
    { name: "ESR (Erythrocyte Sedimentation Rate)", labtestCategory: ltCatDocs.find(c => c.name === "Blood Tests")?._id,    lab: labDocs[0]?._id, pic: "https://cdn-icons-png.flaticon.com/512/2927/2927590.png", description: "ESR measures the rate at which red blood cells settle. Elevated ESR indicates inflammation, infection, or autoimmune disease.", sampleRequired: "Blood (3ml EDTA tube)", preperation: "No fasting required", reportTime: "Same Day (4 hrs)", basePrice: 150, discount: 5, finalPrice: 143 },
  ];
  await seedCollection(Labtest, labtestsData, "Labtests");

  // ── 13. Testimonials ──
  await seedCollection(Testimonial, testimonialsData, "Testimonials");

  // ── 14. Banners ──
  await seedCollection(Banner, bannersData, "Banners");

  // ── 15. Blogs ──
  await seedCollection(Blog, blogsData, "Blogs");

  // ── 16. Health Packages ──
  const healthPackagesData = [
    {
      name: "Basic Health Screening",
      category: "Basic Health Checkup",
      shortDescription: "Essential 30-parameter checkup for routine health monitoring",
      description: "An affordable basic health screening that covers CBC, blood sugar (fasting), liver function, kidney function, and urine analysis. Ideal for young adults and yearly checkups.",
      image: "https://images.unsplash.com/photo-1551190822-a9ce113ac100?w=600",
      tests: [
        { name: "Complete Blood Count", category: "Hematology" },
        { name: "Fasting Blood Sugar", category: "Biochemistry", preparationRequired: true, preparationInstructions: "10-12 hours fasting" },
        { name: "Liver Function Test", category: "Biochemistry", preparationRequired: true, preparationInstructions: "10-12 hours fasting" },
        { name: "Kidney Function Test", category: "Biochemistry" },
        { name: "Urine Routine", category: "Microbiology" },
      ],
      includedServices: ["Free home sample collection", "Digital report on email", "Doctor consultation on report"],
      suitableFor: ["Routine annual checkup", "Corporate health screening", "Pre-employment checkup"],
      ageGroup: { minAge: 18, maxAge: 45 },
      gender: "All",
      fastingRequired: true,
      fastingHours: 10,
      reportTime: "24 hours",
      homeCollection: true,
      lab: labDocs[0]?._id,
      pricing: { originalPrice: 1200, sellingPrice: 799, discountPercentage: 33 },
      isFeatured: true,
      rating: 4.5,
      reviewCount: 342,
      tags: ["basic", "affordable", "annual"],
    },
    {
      name: "Comprehensive Full Body Checkup",
      category: "Full Body Checkup",
      shortDescription: "70+ parameters covering every vital organ system",
      description: "Our most popular package — a thorough 70+ parameter checkup covering blood counts, thyroid, sugar, lipid profile, liver, kidney, iron, Vitamin D, B12, uric acid, calcium, and urine. Recommended for 30+ adults.",
      image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600",
      tests: [
        { name: "Complete Blood Count", category: "Hematology" },
        { name: "Thyroid Profile (T3, T4, TSH)", category: "Endocrinology" },
        { name: "Lipid Profile", category: "Cardiology", preparationRequired: true, preparationInstructions: "10-12 hours fasting" },
        { name: "Liver Function Test", category: "Gastroenterology" },
        { name: "Kidney Function Test", category: "Nephrology" },
        { name: "Fasting & PP Blood Sugar", category: "Diabetology", preparationRequired: true, preparationInstructions: "12 hours fasting" },
        { name: "Vitamin D & B12", category: "Vitamins" },
        { name: "Iron Studies", category: "Hematology" },
        { name: "Urine Routine", category: "Microbiology" },
      ],
      includedServices: ["Free home sample collection", "Digital + printed report", "Free doctor consultation", "Diet recommendations"],
      suitableFor: ["Age 30+", "Lifestyle disease screening", "Annual comprehensive checkup"],
      ageGroup: { minAge: 25, maxAge: 70 },
      gender: "All",
      fastingRequired: true,
      fastingHours: 12,
      reportTime: "24-48 hours",
      homeCollection: true,
      lab: labDocs[0]?._id,
      pricing: { originalPrice: 3500, sellingPrice: 1999, discountPercentage: 43 },
      isFeatured: true,
      rating: 4.7,
      reviewCount: 1256,
      tags: ["full-body", "popular", "comprehensive"],
    },
    {
      name: "Diabetes Care Package",
      category: "Diabetes Care",
      shortDescription: "Complete diabetes monitoring with HbA1c, sugar, kidney, and eye screening",
      description: "Specially designed for diabetic patients or those at risk. Includes HbA1c, fasting & post-prandial sugar, kidney function, lipid profile, and urine microalbumin to track complications early.",
      image: "https://images.unsplash.com/photo-1593491034932-760e9be91e43?w=600",
      tests: [
        { name: "HbA1c (Glycated Hemoglobin)", category: "Diabetology" },
        { name: "Fasting Blood Sugar", category: "Diabetology", preparationRequired: true, preparationInstructions: "10-12 hours fasting" },
        { name: "Post-Prandial Blood Sugar", category: "Diabetology", preparationRequired: true, preparationInstructions: "2 hours after meal" },
        { name: "Kidney Function Test", category: "Nephrology" },
        { name: "Lipid Profile", category: "Cardiology" },
        { name: "Urine Microalbumin", category: "Nephrology" },
      ],
      includedServices: ["Free home sample collection", "Diabetes diet plan", "Endocrinologist consultation"],
      suitableFor: ["Diabetic patients", "Pre-diabetics", "Family history of diabetes"],
      ageGroup: { minAge: 25, maxAge: 80 },
      gender: "All",
      fastingRequired: true,
      fastingHours: 10,
      reportTime: "24 hours",
      homeCollection: true,
      lab: labDocs[1]?._id,
      pricing: { originalPrice: 2200, sellingPrice: 1499, discountPercentage: 32 },
      isFeatured: true,
      rating: 4.6,
      reviewCount: 890,
      tags: ["diabetes", "sugar", "HbA1c"],
    },
    {
      name: "Women's Wellness Package",
      category: "Women Health",
      shortDescription: "Complete women's health screening including hormonal, thyroid & anemia panel",
      description: "Tailored health checkup for women covering CBC, thyroid profile, iron studies, Vitamin D, B12, calcium, hormonal panel (FSH, LH, Prolactin), and Pap smear preparation guidance.",
      image: "https://images.unsplash.com/photo-1612462766655-7e22e3bfa0f2?w=600",
      tests: [
        { name: "Complete Blood Count", category: "Hematology" },
        { name: "Thyroid Profile", category: "Endocrinology" },
        { name: "Iron Studies + Ferritin", category: "Hematology" },
        { name: "Vitamin D & B12", category: "Vitamins" },
        { name: "Calcium", category: "Bone Health" },
        { name: "Hormonal Panel (FSH, LH, Prolactin)", category: "Reproductive Health" },
      ],
      includedServices: ["Free home sample collection", "Gynecologist consultation", "Bone density guidance"],
      suitableFor: ["Women 25+", "PCOS screening", "Pre-pregnancy planning"],
      ageGroup: { minAge: 18, maxAge: 65 },
      gender: "Female",
      fastingRequired: false,
      reportTime: "24-48 hours",
      homeCollection: true,
      lab: labDocs[2]?._id,
      pricing: { originalPrice: 2800, sellingPrice: 1899, discountPercentage: 32 },
      isFeatured: false,
      rating: 4.8,
      reviewCount: 673,
      tags: ["women", "hormones", "PCOS", "wellness"],
    },
    {
      name: "Senior Citizen Health Checkup",
      category: "Senior Citizen",
      shortDescription: "80+ parameters designed for comprehensive geriatric health monitoring",
      description: "An extensive package for senior citizens (60+) covering all vital parameters plus PSA (men), bone health markers, ECG readiness, and chest X-ray guidance. Includes free home visit.",
      image: "https://images.unsplash.com/photo-1551190822-a9ce113ac100?w=600",
      tests: [
        { name: "Complete Blood Count", category: "Hematology" },
        { name: "Thyroid Profile", category: "Endocrinology" },
        { name: "Lipid Profile", category: "Cardiology", preparationRequired: true, preparationInstructions: "12 hours fasting" },
        { name: "Liver & Kidney Function", category: "Multi-organ" },
        { name: "HbA1c + Fasting Sugar", category: "Diabetology" },
        { name: "Vitamin D, B12, Calcium", category: "Bone Health" },
        { name: "Uric Acid & ESR", category: "Inflammation" },
        { name: "Urine Routine", category: "Microbiology" },
      ],
      includedServices: ["Free home sample collection", "Free doctor consultation", "Printed report delivery", "Diet & exercise plan"],
      suitableFor: ["Senior citizens 60+", "Retired individuals", "Chronic disease monitoring"],
      ageGroup: { minAge: 55, maxAge: 90 },
      gender: "All",
      fastingRequired: true,
      fastingHours: 12,
      reportTime: "48 hours",
      homeCollection: true,
      lab: labDocs[1]?._id,
      pricing: { originalPrice: 4500, sellingPrice: 2999, discountPercentage: 33 },
      isFeatured: true,
      rating: 4.9,
      reviewCount: 445,
      tags: ["senior", "elderly", "comprehensive", "geriatric"],
    },
    {
      name: "Heart Health Package",
      category: "Heart Health",
      shortDescription: "Cardiac risk assessment with lipid profile, ECG markers, and inflammation tests",
      description: "Assess your cardiovascular risk with a targeted package including lipid profile, hs-CRP, homocysteine, fasting sugar, kidney function, and ECG preparation readiness evaluation.",
      image: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=600",
      tests: [
        { name: "Lipid Profile", category: "Cardiology", preparationRequired: true, preparationInstructions: "12 hours fasting" },
        { name: "hs-CRP (High-Sensitivity C-Reactive Protein)", category: "Inflammation" },
        { name: "Homocysteine", category: "Cardiology" },
        { name: "Fasting Blood Sugar", category: "Diabetology", preparationRequired: true },
        { name: "Kidney Function Test", category: "Nephrology" },
        { name: "Complete Blood Count", category: "Hematology" },
      ],
      includedServices: ["Free home sample collection", "Cardiologist consultation", "Heart-healthy diet plan"],
      suitableFor: ["Age 35+", "Family history of heart disease", "Hypertension patients"],
      ageGroup: { minAge: 30, maxAge: 75 },
      gender: "All",
      fastingRequired: true,
      fastingHours: 12,
      reportTime: "24 hours",
      homeCollection: true,
      lab: labDocs[0]?._id,
      pricing: { originalPrice: 2500, sellingPrice: 1699, discountPercentage: 32 },
      isFeatured: false,
      rating: 4.6,
      reviewCount: 523,
      tags: ["heart", "cardiac", "cholesterol"],
    },
  ];
  await seedCollection(HealthPackage, healthPackagesData, "HealthPackages");

  /* ── Done ── */
  console.log("\n" + "─".repeat(50));
  console.log("🎉 Seeding complete!\n");
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
