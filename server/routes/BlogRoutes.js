const BlogRouter = require("express").Router();
const { blogUploader } = require("../middleware/fileuploader");
const {
  createRecord,
  getRecord,
  getSingleRecord,
  updateRecord,
  deleteRecord,
} = require("../controllers/BlogController");
const { verifyBoth, verifyAdmin } = require("../middleware/authorization");

BlogRouter.post("", verifyAdmin, blogUploader.fields([{ name: "pic", maxCount: 1 }, { name: "image", maxCount: 1 }]), createRecord);
BlogRouter.get("", getRecord);
BlogRouter.get("/:_id", verifyBoth, getSingleRecord);
BlogRouter.put("/:_id", verifyBoth, blogUploader.fields([{ name: "pic", maxCount: 1 }, { name: "image", maxCount: 1 }]), updateRecord);
BlogRouter.delete("/:_id", verifyBoth, deleteRecord);

module.exports = BlogRouter;
