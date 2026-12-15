const HospitalRouter = require("express").Router()

const { hospitalUploader } = require("../middleware/fileuploader");

const { createRecord,
    getRecord,
    getSingleRecord,
    updaterecord,
    deleteRecord,
    login,
    forgetPassword1,
    forgetPassword2,
    forgetPassword3, } = require("../controllers/HospitalController");
const { verifyAdmin, verifyBoth } = require("../middleware/authorization");



HospitalRouter.post("", hospitalUploader.array("pic"), createRecord);
HospitalRouter.get("", getRecord);
HospitalRouter.get("/:_id", getSingleRecord);
HospitalRouter.put("/:_id", verifyAdmin, hospitalUploader.array("pic"), updaterecord);
HospitalRouter.delete("/:_id", verifyAdmin, deleteRecord);
HospitalRouter.post("/login", login)
HospitalRouter.post("/forgetPassword-1", forgetPassword1)
HospitalRouter.post("/forgetPassword-2", forgetPassword2)
HospitalRouter.post("/forgetPassword-3", forgetPassword3)

module.exports = HospitalRouter