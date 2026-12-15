const mongoose = require("mongoose");

const BloodBankSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Blood Bank Name is mandatory"]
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
        type: String,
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
    closingTime: {
        type: String,
        required: [true, "Close Time is mandatory"]
    },
    licenseNumber: {
        type: String,
        default: ""
    },
    open24x7: {
        type: Boolean,
        default: false
    },
    components: {
        type: [String],
        default: ["Whole Blood", "Packed Red Cells (PRBC)"]
    },
    stock: {
        "A+": { type: Number, default: 0 },
        "A-": { type: Number, default: 0 },
        "B+": { type: Number, default: 0 },
        "B-": { type: Number, default: 0 },
        "AB+": { type: Number, default: 0 },
        "AB-": { type: Number, default: 0 },
        "O+": { type: Number, default: 0 },
        "O-": { type: Number, default: 0 }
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

const BloodBank = mongoose.model("BloodBank", BloodBankSchema);

module.exports = BloodBank;
