const mongoose = require("mongoose");

const ShiftSchema = new mongoose.Schema(
    {
        startTime: {
            type: String,
            required: true
        },
        endTime: {
            type: String,
            required: true
        },
        shift: {
            type: String,
            enum: ["Morning", "Evening", "Night", "Custom"],
            default: "Custom"
        }
    },
    { _id: false }
);

const DayScheduleSchema = new mongoose.Schema(
    {
        day: {
            type: String,
            enum: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday"
            ],
            required: true
        },
        available: {
            type: Boolean,
            default: true
        },
        shifts: [ShiftSchema]
    },
    { _id: false }
);

const LeaveSchema = new mongoose.Schema(
    {
        from: {
            type: Date,
            required: true
        },
        to: {
            type: Date,
            required: true
        },
        reason: {
            type: String,
            trim: true
        }
    },
    { _id: false }
);

const NurseScheduleSchema = new mongoose.Schema(
    {
        nurse: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Nurse",
            required: true,
            unique: true
        },
        hospital: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hospital"
        },
        weeklySchedule: [DayScheduleSchema],
        maxPatientsPerDay: {
            type: Number,
            default: 10
        },
        homeVisit: {
            type: Boolean,
            default: false
        },
        onlineConsultation: {
            type: Boolean,
            default: false
        },
        leaves: [LeaveSchema],
        active: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("NurseSchedule", NurseScheduleSchema);