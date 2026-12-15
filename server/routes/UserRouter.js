const UserRouter = require("express").Router()
const { userUploader } = require("../middleware/fileuploader")

const { createRecord,
    getRecord,
    updateRecord,
    getSingleRecord,
    deleteRecord,
    login,
    forgetPassword1,
    forgetPassword2,
    forgetPassword3,
    checkUsername,
} = require("../controllers/UserController")

UserRouter.post("", userUploader.fields([{ name: "pic", maxCount: 1 }, { name: "image", maxCount: 1 }]), createRecord)
UserRouter.get("", getRecord)
UserRouter.get("/check-username", checkUsername)   // ← MUST come before "/:_id"
UserRouter.get("/:_id", getSingleRecord)
UserRouter.put("/:_id", userUploader.fields([{ name: "pic", maxCount: 1 }, { name: "image", maxCount: 1 }]), updateRecord)
UserRouter.delete("/:_id", deleteRecord)
UserRouter.post("/login", login)
UserRouter.post("/forgetPassword-1", forgetPassword1)
UserRouter.post("/forgetPassword-2", forgetPassword2)
UserRouter.post("/forgetPassword-3", forgetPassword3)

module.exports = UserRouter