const NurseScheduleRouter = require("express").Router()
const { updaterecord } = require("../../controllers/nurseController/NurseController")
const { createRecord,
    getRecord,
    updateRecord,
    getSingleRecord,
    deleteRecord,
    getByNurse
} = require("../../controllers/nurseController/NurseScheduleControllaer");
NurseScheduleRouter.post("/", createRecord)
NurseScheduleRouter.get("/", getRecord)
NurseScheduleRouter.get("/:_id", getSingleRecord)
NurseScheduleRouter.get("/Nurse/:NurseId", getByNurse)
NurseScheduleRouter.put("/:_id", updateRecord)
NurseScheduleRouter.delete("/:_id", deleteRecord)

module.exports = NurseScheduleRouter