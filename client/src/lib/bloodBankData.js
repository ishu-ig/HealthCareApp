export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export const BLOOD_COMPONENTS = [
    "Whole Blood",
    "Packed Red Cells (PRBC)",
    "Single Donor Platelets (SDP)",
    "Fresh Frozen Plasma (FFP)",
];

export const BLOOD_COMPATIBILITY = {
    "O-": { canDonateTo: ["All Groups (Universal Donor)"], canReceiveFrom: ["O-"] },
    "O+": { canDonateTo: ["O+", "A+", "B+", "AB+"], canReceiveFrom: ["O+", "O-"] },
    "A-": { canDonateTo: ["A+", "A-", "AB+", "AB-"], canReceiveFrom: ["A-", "O-"] },
    "A+": { canDonateTo: ["A+", "AB+"], canReceiveFrom: ["A+", "A-", "O+", "O-"] },
    "B-": { canDonateTo: ["B+", "B-", "AB+", "AB-"], canReceiveFrom: ["B-", "O-"] },
    "B+": { canDonateTo: ["B+", "AB+"], canReceiveFrom: ["B+", "B-", "O+", "O-"] },
    "AB-": { canDonateTo: ["AB+", "AB-"], canReceiveFrom: ["AB-", "A-", "B-", "O-"] },
    "AB+": { canDonateTo: ["AB+"], canReceiveFrom: ["All Groups (Universal Recipient)"] },
};

export const BLOOD_CENTERS = [
    {
        _id: "bb-1",
        name: "Central Medical Blood Bank & Apheresis Unit",
        city: "New Delhi",
        address: "14 Ansari Nagar, AIIMS Road, New Delhi",
        phone: "+91 11-2658-8500",
        open24x7: true,
        verified: true,
        license: "NABH-BB-2026-014",
        components: ["Whole Blood", "Packed Red Cells (PRBC)", "Single Donor Platelets (SDP)", "Fresh Frozen Plasma (FFP)"],
        stock: { "O+": 28, "O-": 4, "A+": 22, "A-": 6, "B+": 31, "B-": 5, "AB+": 18, "AB-": 3 },
    },
    {
        _id: "bb-2",
        name: "Red Cross Regional Transfusion Center",
        city: "Noida",
        address: "Sector 62, Institutional Area, Noida",
        phone: "+91 120-240-1122",
        open24x7: true,
        verified: true,
        license: "NABH-BB-2026-089",
        components: ["Whole Blood", "Packed Red Cells (PRBC)", "Fresh Frozen Plasma (FFP)"],
        stock: { "O+": 19, "O-": 2, "A+": 16, "A-": 4, "B+": 24, "B-": 3, "AB+": 11, "AB-": 2 },
    },
    {
        _id: "bb-3",
        name: "Lifeline Voluntary Blood & Platelet Bank",
        city: "Gurugram",
        address: "DLF Phase IV, Medicity Road, Gurugram",
        phone: "+91 124-414-9900",
        open24x7: true,
        verified: true,
        license: "NABH-BB-2026-102",
        components: ["Whole Blood", "Packed Red Cells (PRBC)", "Single Donor Platelets (SDP)"],
        stock: { "O+": 25, "O-": 5, "A+": 18, "A-": 7, "B+": 21, "B-": 6, "AB+": 14, "AB-": 4 },
    },
    {
        _id: "bb-4",
        name: "Saharanpur District Charitable Blood Center",
        city: "Saharanpur",
        address: "Delhi Road, Near Civil Hospital, Saharanpur",
        phone: "+91 132-272-4411",
        open24x7: true,
        verified: true,
        license: "UP-SBTC-2026-041",
        components: ["Whole Blood", "Packed Red Cells (PRBC)", "Fresh Frozen Plasma (FFP)"],
        stock: { "O+": 15, "O-": 3, "A+": 12, "A-": 2, "B+": 19, "B-": 2, "AB+": 8, "AB-": 1 },
    },
    {
        _id: "bb-5",
        name: "Metro Trauma & Emergency Blood Depot",
        city: "Faridabad",
        address: "Sector 16A, Mathura Road, Faridabad",
        phone: "+91 129-400-7788",
        open24x7: false,
        verified: true,
        license: "HR-SBTC-2026-055",
        components: ["Whole Blood", "Packed Red Cells (PRBC)"],
        stock: { "O+": 11, "O-": 1, "A+": 10, "A-": 3, "B+": 14, "B-": 2, "AB+": 6, "AB-": 1 },
    },
];

export const UPCOMING_CAMPS = [
    {
        id: "camp-1",
        title: "Mega Voluntary Blood Donation Drive",
        date: "Sunday, Dec 6, 2026",
        time: "09:00 AM – 04:00 PM",
        location: "Central Medical Plaza, Sector 62, Noida",
        organizer: "HealthCare & Red Cross Society",
    },
    {
        id: "camp-2",
        title: "Corporate Life-Saver Platelet Camp",
        date: "Wednesday, Dec 9, 2026",
        time: "10:00 AM – 03:30 PM",
        location: "CyberHub Atrium, DLF Phase II, Gurugram",
        organizer: "Lifeline Blood Foundation",
    },
    {
        id: "camp-3",
        title: "Community Emergency Donor Camp",
        date: "Saturday, Dec 12, 2026",
        time: "08:30 AM – 02:30 PM",
        location: "Civil Hospital Grounds, Saharanpur",
        organizer: "District Transfusion Network",
    },
];

export function getSavedBloodRequests() {
    if (typeof window === "undefined") return [];
    try {
        const raw = localStorage.getItem("hc_blood_requests");
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export function saveBloodRequest(entry) {
    if (typeof window === "undefined") return [];
    const next = [entry, ...getSavedBloodRequests()].slice(0, 20);
    localStorage.setItem("hc_blood_requests", JSON.stringify(next));
    return next;
}

export function getSavedDonors() {
    if (typeof window === "undefined") return [];
    try {
        const raw = localStorage.getItem("hc_blood_donors");
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export function saveDonorRegistration(entry) {
    if (typeof window === "undefined") return [];
    const next = [entry, ...getSavedDonors()].slice(0, 20);
    localStorage.setItem("hc_blood_donors", JSON.stringify(next));
    return next;
}
