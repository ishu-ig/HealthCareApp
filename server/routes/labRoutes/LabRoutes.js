const LabRouter = require("express").Router()

const { labUploader } = require("../../middleware/fileuploader");

const { createRecord,
    getRecord,
    getSingleRecord,
    updaterecord,
    deleteRecord,
    login,
    forgetPassword1,
    forgetPassword2,
    forgetPassword3,
    updateRecord } = require("../../controllers/labController/LabController");
const { verifyAdmin, verifyBoth } = require("../../middleware/authorization");



LabRouter.post("", labUploader.fields([{ name: "pic", maxCount: 1 }, { name: "image", maxCount: 1 }]), createRecord);
LabRouter.get("", getRecord);
LabRouter.get("/:_id", verifyAdmin, getSingleRecord);
LabRouter.put("/:_id", verifyAdmin, labUploader.fields([{ name: "pic", maxCount: 1 }, { name: "image", maxCount: 1 }]), updateRecord);
LabRouter.delete("/:_id", verifyAdmin, deleteRecord);
LabRouter.post("/login", login)
LabRouter.post("/forgetPassword-1", forgetPassword1)
LabRouter.post("/forgetPassword-2", forgetPassword2)
LabRouter.post("/forgetPassword-3", forgetPassword3)

module.exports = LabRouter