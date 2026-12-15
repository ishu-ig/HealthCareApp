const mongoose = require("mongoose");

/* ---------------- Verification documents ---------------- */

// One document = a file, its review status, and the admin's reason if rejected
const slot = () => ({
    url: { type: String, default: "" },
    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending",
    },
    remarks: { type: String, default: "" },
});

// Every one of these must be uploaded and approved for the doctor to be verified
const REQUIRED_DOCS = [
    "identityProof",
    "profilePhoto",
    "mbbsDegree",
    "mbbsMarksheet",
    "registrationCertificate",
    "internshipCertificate",
    "tenthCertificate",
    "signature",
];

const VerificationSchema = new mongoose.Schema(
    {
        documents: {
            identityProof: slot(),
            profilePhoto: slot(),
            mbbsDegree: slot(),
            mbbsMarksheet: slot(),
            registrationCertificate: slot(),
            internshipCertificate: slot(),
            tenthCertificate: slot(),
            signature: slot(),
            additionalQualification: slot(), // optional
            experienceCertificate: slot(),   // optional
        },
        registrationNumber: { type: String, default: "" },
        medicalCouncil: { type: String, default: "" },
    },
    { _id: false }
);

/* ---------------- Doctor ---------------- */

const DoctorSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Full Name is mandatory"],
        },
        email: {
            type: String,
            unique: true,
            required: [true, "Email Address is mandatory"],
        },
        dob: {
            type: String,
        },
        phone: {
            type: String,
            required: [true, "Phone Number is mandatory"],
        },
        password: {
            type: String,
            required: [true, "Password is mandatory"],
        },
        pic: {
            type: String,
            default: "",
        },
        specialization: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Specialization",
        },
        hospital: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hospital",
        },
        bio: {
            type: String,
            default: "",
        },
        qualification: {
            type: String,
            default: "",
        },
        experience: {
            type: Number,
            default: null,
        },

        // Each entry pairs a consultation type with its fee and the average
        // time spent per patient. `mode` is used instead of `type`, which is
        // reserved in Mongoose.
        consultationType: [
            {
                mode: {
                    type: String,
                    enum: ["Offline", "Online Video", "Chat And Audio call"],
                    required: true,
                },
                fees: {
                    type: Number,
                    default: null,
                },
                // Average consultation time per patient, in minutes
                avgDuration: {
                    type: Number,
                    min: [5, "Minimum duration is 5 minutes"],
                    max: [180, "Maximum duration is 180 minutes"],
                    default: 15,
                },
            },
        ],

        address: {
            type: String,
            default: "",
        },
        pincode: {
            type: Number,
            default: null,
        },
        city: {
            type: String,
            default: "",
        },
        state: {
            type: String,
            default: "",
        },

        // Hidden from every query unless you ask for it with .select("+verification").
        // A route that forgets to filter it can never leak the documents.
        verification: {
            type: VerificationSchema,
            default: () => ({}),
            select: false,
        },

        // true only when every required document is approved.
        // Kept in sync by the pre-save hook, so the patient app can run
        // Doctor.find({ verified: true, active: true })
        verified: {
            type: Boolean,
            default: false,
            index: true,
        },

        active: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

/* ---------------- Verification status ---------------- */

// Incomplete   -> a required document has not been uploaded
// Resubmission -> at least one document was rejected
// Approved     -> every required document is approved
// Pending      -> everything uploaded, waiting for review
DoctorSchema.virtual("verificationStatus").get(function () {
    const d = this.verification?.documents;
    if (!d) return undefined; // verification was not loaded in this query

    if (REQUIRED_DOCS.some((k) => !d[k]?.url)) return "Incomplete";
    if (REQUIRED_DOCS.some((k) => d[k].status === "Rejected")) return "Resubmission";
    if (REQUIRED_DOCS.every((k) => d[k].status === "Approved")) return "Approved";
    return "Pending";
});

DoctorSchema.set("toJSON", { virtuals: true });
DoctorSchema.set("toObject", { virtuals: true });

// Recalculate only when verification was loaded, so saving a doctor that was
// fetched without it never resets the flag by mistake.
DoctorSchema.pre("save", function (next) {
    if (this.isSelected("verification")) {
        this.verified = this.verificationStatus === "Approved";
    }
    next();
});

DoctorSchema.statics.REQUIRED_DOCS = REQUIRED_DOCS;

const Doctor = mongoose.model("Doctor", DoctorSchema);

module.exports = Doctor;