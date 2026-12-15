const MedicineCategoryRouter = require("express").Router()

const { medicineCategoryUploader } = require("../../middleware/fileuploader");

const { createRecord,
    getRecord,
    getSingleRecord,
    updaterecord,
    deleteRecord } = require("../../controllers/medicineController/MedicineCategoryController");
const { verifyAdmin, verifyBoth } = require("../../middleware/authorization");



MedicineCategoryRouter.post("", verifyAdmin, medicineCategoryUploader.fields([{ name: "image", maxCount: 1 }, { name: "pic", maxCount: 1 }]), createRecord);
MedicineCategoryRouter.get("", getRecord);
MedicineCategoryRouter.get("/:_id", verifyAdmin, getSingleRecord);
MedicineCategoryRouter.put("/:_id", verifyAdmin, medicineCategoryUploader.fields([{ name: "image", maxCount: 1 }, { name: "pic", maxCount: 1 }]), updaterecord);
MedicineCategoryRouter.delete("/:_id", verifyAdmin, deleteRecord);

module.exports = MedicineCategoryRouter