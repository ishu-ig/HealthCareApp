const mongoose = require("mongoose");

const DoctorAppointmentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is mandatory"],
    },

    // ✅ Fix: doctor field was completely missing from schema
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: [true, "Doctor is mandatory"],
    },

    hospital: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hospital",
    },

    serviceType: {
      type: String,
      default: "Consultation",
    },

    date: {
      type: Date,
      required: [true, "Date is mandatory"],
    },

    appointmentTime: {
      type: String,
      default: "",
    },

    reportingTime: {
      type: String,
      default: "",
    },

    appointmentMode: {
      type: String,
      default: "Offline",
    },

    fees: {
      type: Number,
      default: 500,
    },

    status: {
      type: String,
      enum: ["Pending", "Accepted", "In Progress", "Completed", "Cancelled"],
      default: "Pending",
    },

    appointmentStatus: {
      type: Boolean,
      default: true,
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Done", "Failed"],  // ✅ Fix: was "Paid" but controller sets "Done"
      default: "Pending",
    },

    paymentMode: {
      type: String,
      enum: ["Cash", "Net Banking"],        // ✅ Fix: was "Online" but frontend sends "Cash"/"Net Banking"
      default: "Cash",
    },

    sequenceNo: {
      type: Number,
      default: 1,
    },

    rppid: {
      type: String,                         // Razorpay payment id
      default: "",
    },

    // ══ Video Consultation (Telehealth) ══
    meetingRoomId: {
      type: String,
      default: "",
    },

    meetingLink: {
      type: String,
      default: "",
    },

    callStatus: {
      type: String,
      enum: [
        "Scheduled",
        "Waiting",
        "Ringing",
        "In Progress",
        "Completed",
        "Rejected",
        "Missed",
        "Cancelled",
        "Calling",
        "Ongoing",
      ],
      default: "Scheduled",
    },

    connectionStatus: {
      type: String,
      enum: ["Disconnected", "Connecting", "Connected", "Reconnecting"],
      default: "Disconnected",
    },

    doctorNotes: {
      type: String,
      default: "",
    },

    diagnosis: {
      type: String,
      default: "",
    },

    prescriptionNotes: {
      type: String,
      default: "",
    },

    prescription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prescription",
      default: null,
    },

    rejectionReason: {
      type: String,
      default: "",
    },

    callStartedAt: {
      type: Date,
    },

    callEndedAt: {
      type: Date,
    },

    callDuration: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const DoctorAppointment = mongoose.model("DoctorAppointment", DoctorAppointmentSchema);
module.exports = DoctorAppointment;