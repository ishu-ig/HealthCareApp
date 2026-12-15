const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Full Name is mandatory"]
    },
    username: {
        type: String,
        unique: true,
        required: [true, "User Name is mandatory"]
    },
    email: {
        type: String,
        unique: true,
        required: [true, "Email Address is mandatory"]
    },
    dob: {
        type: String,
    },
    age: {
        type: Number,
    },
    weight: {
        type: Number,
    },
    height:{
        type : Number,
    },
    bmi:{
        type:String
    },
    phone: {
        type: String,
        required: [true, "Phone Number is mandatory"]
    },
    password: {
        type: String,
        required: [true, "Password is mandatory"]
    },
    role: {
        type: String,
        default: "Buyer"
    },
    address: {
        type: String,
        default: ""
    },
    pin: {
        type: String,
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
    otp: {
        type: String,
        default: "-234567"
    },
    pic: {
        type: String,
        default: ""
    },
    prescription: [
        {
            type: mongoose.Schema.ObjectId,
            ref: "Prescription"   // ✅ string matching mongoose.model("Prescription", ...)
        }
    ],
    labReport: [
        {
            type: mongoose.Schema.ObjectId,
            ref: "LabReport"      // ✅ string
        }
    ],
    active: {
        type: Boolean,
        default: true
    }
});

const User = mongoose.model("User", UserSchema);

module.exports = User;