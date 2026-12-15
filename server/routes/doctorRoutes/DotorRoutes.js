const DoctorRouter = require("express").Router();

const { doctorUploader } = require("../../middleware/fileuploader");
const Doctor = require("../../models/doctorModel/Doctor");

const {
    createRecord,
    getRecord,
    getSingleRecord,
    updateRecord,
    verifyDocument,
    deleteRecord,
    login,
    forgetPassword1,
    forgetPassword2,
    forgetPassword3,
    checkEmail,
} = require("../../controllers/doctorController/DoctorController");
const { verifyAdmin, verifyBoth } = require("../../middleware/authorization");

// Profile picture + every verification document (one file each)
const DOC_KEYS = [...Doctor.REQUIRED_DOCS, "additionalQualification", "experienceCertificate"];

const uploadFields = doctorUploader.fields([
    { name: "pic", maxCount: 1 },
    ...DOC_KEYS.map((name) => ({ name, maxCount: 1 })),
]);

DoctorRouter.post("", uploadFields, createRecord);
DoctorRouter.get("", getRecord);
DoctorRouter.get("/check-email", checkEmail);   // ← MUST come before "/:_id"
DoctorRouter.get("/:_id", getSingleRecord);
DoctorRouter.put("/:_id", verifyBoth, uploadFields, updateRecord);
DoctorRouter.put("/:_id/verification/:key", verifyAdmin, verifyDocument);
DoctorRouter.delete("/:_id", verifyAdmin, deleteRecord);
DoctorRouter.post("/login", login);
DoctorRouter.post("/forgetPassword-1", forgetPassword1);
DoctorRouter.post("/forgetPassword-2", forgetPassword2);
DoctorRouter.post("/forgetPassword-3", forgetPassword3);

module.exports = DoctorRouter;