const DoctorAppointmentRouter = require("express").Router()


const { createRecord,
    getRecord,
    updateRecord,
    getSingleRecord,
    deleteRecord,
    getUserRecord,
    order,
    verifyOrder,
    startVideoCall,
    endVideoCall
} = require("../../controllers/doctorController/DoctorAppointmentController");
const { verifyBoth, verifyAdmin } = require("../../middleware/authorization");



DoctorAppointmentRouter.post("", createRecord);
DoctorAppointmentRouter.get("", getRecord);
DoctorAppointmentRouter.get("/user/:userid", verifyBoth, getUserRecord);
DoctorAppointmentRouter.get("/single/:_id", verifyBoth, getSingleRecord);
DoctorAppointmentRouter.put("/:_id", verifyBoth, updateRecord);
DoctorAppointmentRouter.delete("/:_id", verifyBoth, deleteRecord);
DoctorAppointmentRouter.post("/order", verifyBoth, order);
DoctorAppointmentRouter.post("/verify", verifyBoth, verifyOrder);
DoctorAppointmentRouter.post("/:_id/start-call", verifyBoth, startVideoCall);
DoctorAppointmentRouter.post("/:_id/end-call", verifyBoth, endVideoCall);

module.exports = DoctorAppointmentRouter