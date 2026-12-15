const mongoose = require("mongoose");

const HospitalSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Full Name is mandatory"]
    },
    email: {
        type: String,
        unique: true,
        required: [true, "Email Address is mandatory"]
    },
    dob: {
        type: String,  
    },
    phone: {
        type: String,
        required: [true, "Phone Number is mandatory"]
    },
    password: {
        type: String,
        required: [true, "Password is mandatory"]
    },
    address: {
        type: String,
        default:""
    },
    pincode: {
        type: Number,
        default:""
    },
    city: {
        type: String,
        default:""
    },
    state: {
        type: String,
        default:""
    },
    establishYear: {
        type: Number,
    },
    departments: [{
        type: mongoose.Schema.ObjectId,
        ref: "Department"
    }],
    pic: [{
        type: String, // path to logo/image
    }],
    accreditation: {
        type: String, // e.g., NABH, JCI
    },
    emergencyContact: {
        type: String,
    },
    active: {
        type: Boolean,
        default: true
    },
}, { timestamps: true });

const Hospital = mongoose.model("Hospital", HospitalSchema);

module.exports = Hospital;