const LabtestRouter = require("express").Router()

const { labtestUploader } = require("../../middleware/fileuploader");

const { createRecord,
    getRecord,
    getSingleRecord,
    updaterecord,
    deleteRecord } = require("../../controllers/labController/LabtestController");
const { verifyAdmin, verifyBoth } = require("../../middleware/authorization");



LabtestRouter.post("", verifyAdmin, labtestUploader.fields([{ name: "pic", maxCount: 1 }, { name: "image", maxCount: 1 }]), createRecord);
LabtestRouter.get("", getRecord);
LabtestRouter.get("/:_id", getSingleRecord);
LabtestRouter.put("/:_id", verifyAdmin, labtestUploader.fields([{ name: "pic", maxCount: 1 }, { name: "image", maxCount: 1 }]), updaterecord);
LabtestRouter.delete("/:_id", verifyAdmin, deleteRecord);

module.exports = LabtestRouter