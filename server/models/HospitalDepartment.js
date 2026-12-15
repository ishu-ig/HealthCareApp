const mongoose = require("mongoose");

const HospitalDepartmentSchema = new mongoose.Schema(
    {
        hospital: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hospital",
            required: true,
        },
        department: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Department",
            required: true,
        },
        image: {
            type: String,
            default: "",
        },
        description: {
            type: String,
            trim: true,
            default: "",
        },
        headOfDepartment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor",
            default: null,
        },
        active: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

// A given hospital can only link to a given department ONCE.
// This is the constraint that actually prevents duplication per hospital,
// while still letting many different hospitals share the same Department doc.
HospitalDepartmentSchema.index({ hospital: 1, department: 1 }, { unique: true });

module.exports = mongoose.model("HospitalDepartment", HospitalDepartmentSchema);