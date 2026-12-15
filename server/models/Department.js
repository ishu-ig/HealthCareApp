const mongoose = require("mongoose");

const DepartmentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Department name is mandatory"],
            trim: true,
            unique: true, // one canonical "Cardiology" doc for the whole system
        },
        icon: {
            type: String,
            default: "",
        },
        active:{
            type : Boolean,
            default : true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Department", DepartmentSchema);