const express = require("express")
const PrescriptionRouter = express.Router()
const controller = require("../../controllers/doctorController/PrescriptionController")

PrescriptionRouter.post("/", controller.createRecord)
PrescriptionRouter.get("/", controller.getRecord)
PrescriptionRouter.get("/patient/:userId", controller.getByPatient)
PrescriptionRouter.get("/doctor/:doctorId", controller.getByDoctor)
PrescriptionRouter.get("/:_id", controller.getSingleRecord)
PrescriptionRouter.put("/:_id", controller.updateRecord)
PrescriptionRouter.delete("/:_id", controller.deleteRecord)

module.exports = PrescriptionRouter