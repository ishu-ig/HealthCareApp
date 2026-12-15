const mongoose = require("mongoose");

const LabSchema = new mongoose.Schema({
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
    pic: [{
        type: String, // path to logo/image
        required: [true, "Pic is mandatory"]
    }],
    availableDays: {
        type: [String],
        required: [true, "Available Days is mandatory"]
    },
    openingTime: {
        type: String,
        required: [true, "Open Time is mandatory"]
    },
    // Standardized on "closingTime" — the old controller wrote
    // `data.closeTime`, which doesn't match this field name and so
    // never actually persisted.
    closingTime: {
        type: String,
        required: [true, "Close Time is mandatory"]
    },
    address: {
        type: String,
        default: ""
    },
    pincode: {
        type: Number,
        default: ""
    },
    city: {
        type: String,
        default: ""
    },
    state: {
        type: String,
        default: ""
    },
    active: {
        type: Boolean,
        default: true
    },
}, { timestamps: true });

const Lab = mongoose.model("Lab", LabSchema);

module.exports = Lab;