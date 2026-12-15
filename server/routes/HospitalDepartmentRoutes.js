const HospitalDepartmentRouter = require("express").Router()

const {
    createRecord,
    getByHospital,
    getSingleRecord,
    updateRecord,
    deleteRecord,
} = require("../controllers/HospitalDepartmentController");
const { verifyAdmin, verifyBoth } = require("../middleware/authorization");

// verifyBoth is used here on the assumption it allows either an Admin
// token or the owning Hospital's own token (a hospital managing its own
// departments). Swap to verifyAdmin below if hospitals should NOT be able
// to manage their own department links directly.
HospitalDepartmentRouter.post("", verifyBoth, createRecord);
HospitalDepartmentRouter.get("/hospital/:hospitalId", getByHospital);
HospitalDepartmentRouter.get("/:_id", getSingleRecord);
HospitalDepartmentRouter.put("/:_id", verifyBoth, updateRecord);
HospitalDepartmentRouter.delete("/:_id", verifyAdmin, deleteRecord);

module.exports = HospitalDepartmentRouter