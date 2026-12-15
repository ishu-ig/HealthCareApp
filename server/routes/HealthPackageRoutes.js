const HealthPackageRouter = require("express").Router();
const { healthPackageUploader } = require("../middleware/fileuploader");
const {
  createRecord,
  getRecord,
  getSingleRecord,
  updaterecord,
  deleteRecord,
} = require("../controllers/HealthPackageController");
const { verifyAdmin } = require("../middleware/authorization");

HealthPackageRouter.post(
  "",
  verifyAdmin,
  healthPackageUploader.fields([{ name: "image", maxCount: 1 }, { name: "pic", maxCount: 1 }]),
  createRecord
);
HealthPackageRouter.get("", getRecord);
HealthPackageRouter.get("/:_id", getSingleRecord);
HealthPackageRouter.put(
  "/:_id",
  verifyAdmin,
  healthPackageUploader.fields([{ name: "image", maxCount: 1 }, { name: "pic", maxCount: 1 }]),
  updaterecord
);
HealthPackageRouter.delete("/:_id", verifyAdmin, deleteRecord);

module.exports = HealthPackageRouter;
