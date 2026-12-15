const mongoose = require("mongoose");

const SessionSchema = new mongoose.Schema(
    {
        startTime: {
            type: String,
            required: true
        },
        endTime: {
            type: String,
            required: true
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
        sessions: [SessionSchema]
    },
    { _id: false }
);

const LeaveSchema = new mongoose.Schema(
    {
        fromDate: {
            type: Date,
            required: true
        },
        toDate: {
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

const DoctorScheduleSchema = new mongoose.Schema(
    {
        doctor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor",
            required: true,
            unique: true
        },
        hospital: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hospital"
        },
        weeklySchedule: [DayScheduleSchema],
        onlineWeeklySchedule: [DayScheduleSchema],
        slotDuration: {
            type: Number,
            default: 30
        },
        maxPatientsPerDay: {
            type: Number,
            default: 25
        },
        consultationMode: {
            online: {
                type: Boolean,
                default: true
            },
            offline: {
                type: Boolean,
                default: true
            }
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

module.exports = mongoose.model("DoctorSchedule", DoctorScheduleSchema);