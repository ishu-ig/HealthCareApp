const mongoose = require("mongoose");

const NurseSchema = new mongoose.Schema({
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
    bio: {
        type: String,
        
    },
    qualification: {
        type: String,
        
    },
    experience: {
        type: Number,
        
    },
    hospital: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Hospital",
    },
    departments: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department",
        default: "",
    }],
    fees: {
        type: Number,
        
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
    active: {
        type: Boolean,
        default: true
    },
}, { timestamps: true });

const Nurse = mongoose.model("Nurse", NurseSchema);

module.exports = Nurse;