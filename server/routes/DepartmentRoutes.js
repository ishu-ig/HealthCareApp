const DepartmentRouter = require("express").Router()

const { departmentUploader } = require("../middleware/fileuploader");

const { createRecord,
    getRecord,
    getSingleRecord,
    updateRecord,
    deleteRecord } = require("../controllers/DepartmentController");
const { verifyAdmin, verifyBoth } = require("../middleware/authorization");



DepartmentRouter.post("", verifyAdmin, departmentUploader.fields([{ name: "icon", maxCount: 1 }, { name: "pic", maxCount: 1 }]), createRecord);
DepartmentRouter.get("", getRecord);
DepartmentRouter.get("/:_id", getSingleRecord);
DepartmentRouter.put("/:_id", verifyAdmin, departmentUploader.fields([{ name: "icon", maxCount: 1 }, { name: "pic", maxCount: 1 }]), updateRecord);
DepartmentRouter.delete("/:_id", verifyAdmin, deleteRecord);

module.exports = DepartmentRouter