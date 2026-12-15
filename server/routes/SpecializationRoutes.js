const SpecializationRouter = require("express").Router()

const { specializationUploader } = require("../middleware/fileuploader");

const { createRecord,
    getRecord,
    getSingleRecord,
    updaterecord,
    deleteRecord } = require("../controllers/SpecializationConlroller");
const { verifyAdmin, verifyBoth } = require("../middleware/authorization");



SpecializationRouter.post("", verifyAdmin, specializationUploader.fields([{ name: "pic", maxCount: 1 }, { name: "icon", maxCount: 1 }]), createRecord);
SpecializationRouter.get("", getRecord);
SpecializationRouter.get("/:_id", verifyAdmin, getSingleRecord);
SpecializationRouter.put("/:_id", verifyAdmin, specializationUploader.fields([{ name: "pic", maxCount: 1 }, { name: "icon", maxCount: 1 }]), updaterecord);
SpecializationRouter.delete("/:_id", verifyAdmin, deleteRecord);

module.exports = SpecializationRouter