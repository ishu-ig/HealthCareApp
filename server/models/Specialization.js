const mongoose = require("mongoose");

const SpecializationSchema = new mongoose.Schema(
{
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    icon: {
        type: String,
        default: ""
    },

    pic: {
        type: String,
        default: ""
    },

    description: {
        type: String,
        default: ""
    },

    active: {
        type: Boolean,
        default: true
    }
},
{
    timestamps: true
});

const Specialization = mongoose.model("Specialization", SpecializationSchema);

module.exports = Specialization;