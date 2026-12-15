const mongoose = require("mongoose");

const PrescriptionMedicineSchema = new mongoose.Schema(
    {
        medicineType: {
            type: String,
            enum: ["Website", "Other"],
            default: "Website"
        },

        medicine: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Medicine",
            default: null
        },

        medicineName: {
            type: String,
            trim: true
        },

        dosage: {
            type: String,
            required: true
        },

        frequency: {
            type: String,
            required: true
        },

        duration: {
            type: String,
            required: true
        },

        timing: {
            type: String,
            enum: [
                "Before Breakfast",
                "After Breakfast",
                "Before Lunch",
                "After Lunch",
                "Before Dinner",
                "After Dinner",
                "Morning",
                "Afternoon",
                "Evening",
                "Night",
                "Anytime"
            ],
            default: "Anytime"
        },

        quantity: {
            type: Number,
            default: 1
        },

        instructions: {
            type: String,
            trim: true
        }
    },
    { _id: false }
);

const PrescriptionSchema = new mongoose.Schema(
    {
        appointment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "DoctorAppointment",
            required: true
        },

        doctor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor",
            required: true
        },

        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        hospital: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hospital"
        },

        diagnosis: {
            type: String,
            required: true
        },

        symptoms: {
            type: String
        },

        notes: {
            type: String
        },

        medicines: [PrescriptionMedicineSchema],

        followUpDate: Date,

        followUpNotes: String,

        status: {
            type: String,
            enum: [
                "Active",
                "Completed",
                "Cancelled"
            ],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Prescription",
    PrescriptionSchema
);