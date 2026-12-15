const mongoose = require("mongoose");

const MedicineCategorySchema = new mongoose.Schema(
{
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    image: {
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

module.exports = mongoose.model(
    "MedicineCategory",
    MedicineCategorySchema
);