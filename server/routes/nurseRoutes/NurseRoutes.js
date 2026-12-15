const NurseRouter = require("express").Router()

const { nurseUploader } = require("../../middleware/fileuploader");

const { createRecord,
    getRecord,
    getSingleRecord,
    deleteRecord,
    login,
    forgetPassword1,
    forgetPassword2,
    forgetPassword3,
    updateRecord } = require("../../controllers/nurseController/NurseController");
const { verifyAdmin, verifyBoth } = require("../../middleware/authorization");



NurseRouter.post("", nurseUploader.single("pic"), createRecord);
NurseRouter.get("", getRecord);
NurseRouter.get("/:_id", getSingleRecord);
NurseRouter.put("/:_id", verifyAdmin, nurseUploader.single("pic"), updateRecord);
NurseRouter.delete("/:_id", verifyAdmin, deleteRecord);
NurseRouter.post("/login", login)
NurseRouter.post("/forgetPassword-1", forgetPassword1)
NurseRouter.post("/forgetPassword-2", forgetPassword2)
NurseRouter.post("/forgetPassword-3", forgetPassword3)

module.exports = NurseRouter