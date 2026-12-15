const BloodBankRouter = require("express").Router();

const { bloodBankUploader } = require("../../middleware/fileuploader");
const {
    createRecord,
    getRecord,
    getSingleRecord,
    updateRecord,
    deleteRecord,
    login,
    forgetPassword1,
    forgetPassword2,
    forgetPassword3
} = require("../../controllers/bloodBankController/BloodBankController");
const { verifyAdmin } = require("../../middleware/authorization");

BloodBankRouter.post("", bloodBankUploader.fields([{ name: "pic", maxCount: 1 }, { name: "image", maxCount: 1 }]), createRecord);
BloodBankRouter.get("", getRecord);
BloodBankRouter.get("/:_id", verifyAdmin, getSingleRecord);
BloodBankRouter.put("/:_id", verifyAdmin, bloodBankUploader.fields([{ name: "pic", maxCount: 1 }, { name: "image", maxCount: 1 }]), updateRecord);
BloodBankRouter.delete("/:_id", verifyAdmin, deleteRecord);
BloodBankRouter.post("/login", login);
BloodBankRouter.post("/forgetPassword-1", forgetPassword1);
BloodBankRouter.post("/forgetPassword-2", forgetPassword2);
BloodBankRouter.post("/forgetPassword-3", forgetPassword3);

module.exports = BloodBankRouter;
