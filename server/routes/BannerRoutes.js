const BannerRouter = require("express").Router();
const { bannerUploader } = require("../middleware/fileuploader");
const {
  createRecord,
  getRecord,
  getSingleRecord,
  updateRecord,
  deleteRecord,
} = require("../controllers/BannerController");
const { verifyBoth, verifyAdmin } = require("../middleware/authorization");

BannerRouter.post("", verifyAdmin, bannerUploader.fields([{ name: "pic", maxCount: 1 }, { name: "image", maxCount: 1 }]), createRecord);
BannerRouter.get("", getRecord);
BannerRouter.get("/:_id", verifyBoth, getSingleRecord);
BannerRouter.put("/:_id", verifyBoth, bannerUploader.fields([{ name: "pic", maxCount: 1 }, { name: "image", maxCount: 1 }]), updateRecord);
BannerRouter.delete("/:_id", verifyBoth, deleteRecord);

module.exports = BannerRouter;
