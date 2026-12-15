const DoctorScheduleRouter = require("express").Router()

const {
    createRecord,
    getRecord,
    getSingleRecord,
    getByDoctor,
    updaterecord,
    addLeave,
    deleteRecord
} = require("../../controllers/doctorController/DoctorScheduleController");
const { verifyAdmin } = require("../../middleware/authorization");

DoctorScheduleRouter.post("", createRecord)
DoctorScheduleRouter.get("", getRecord)
DoctorScheduleRouter.get("/doctor/:doctorId", getByDoctor)
DoctorScheduleRouter.get("/:_id", getSingleRecord)
DoctorScheduleRouter.put("/:_id", updaterecord)
DoctorScheduleRouter.put("/:_id/leave", verifyAdmin, addLeave)
DoctorScheduleRouter.delete("/:_id", verifyAdmin, deleteRecord)

module.exports = DoctorScheduleRouter