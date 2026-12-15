const LabtestCategoryRouter = require("express").Router()

const { labtestCategoryUploader } = require("../../middleware/fileuploader");

const { createRecord,
    getRecord,
    getSingleRecord,
    updaterecord,
    deleteRecord } = require("../../controllers/labController/LabtestCategoryController");
const { verifyAdmin, verifyBoth } = require("../../middleware/authorization");



LabtestCategoryRouter.post("", verifyAdmin, labtestCategoryUploader.fields([{ name: "pic", maxCount: 1 }, { name: "image", maxCount: 1 }]), createRecord);
LabtestCategoryRouter.get("", getRecord);
LabtestCategoryRouter.get("/:_id", verifyAdmin, getSingleRecord);
LabtestCategoryRouter.put("/:_id", verifyAdmin, labtestCategoryUploader.fields([{ name: "pic", maxCount: 1 }, { name: "image", maxCount: 1 }]), updaterecord);
LabtestCategoryRouter.delete("/:_id", verifyAdmin, deleteRecord);

module.exports = LabtestCategoryRouter