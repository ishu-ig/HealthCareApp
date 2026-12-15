const User = require("../models/User")
const bcrypt = require("bcrypt")
const { deleteFromCloudinary } = require("../cloudinaryMethods")
const { login, forgetPassword1, forgetPassword2, forgetPassword3 } = require("../Login_ForgetPassword")

const schema = require("../Password")

// Public signup may only self-assign one of these — anything else
// (e.g. "Admin", "Super Admin") falls back to "Buyer".
const ALLOWED_SIGNUP_ROLES = ["Doctor", "Nurse", "Lab", "Hospital", "Medicine Store", "Buyer"];

async function createRecord(req, res) {
    try {
        // Guard: body missing or password missing/not a string
        if (!req.body || typeof req.body.password !== "string") {
            if (req.file?.path) await deleteFromCloudinary(req.file.path);
            return res.status(400).send({
                result: "Fail",
                reason: "Password is required"
            });
        }

        const validationErrors = schema.validate(req.body.password, { list: true });

        if (validationErrors.length > 0) {
            if (req.file?.path) await deleteFromCloudinary(req.file.path);
            const errorMessages = validationErrors.map(error => {
                switch (error) {
                    case 'min': return "Password must be at least 8 characters long.";
                    case 'max': return "Password must not exceed 100 characters.";
                    case 'uppercase': return "Password must contain at least one uppercase letter.";
                    case 'lowercase': return "Password must contain at least one lowercase letter.";
                    case 'digits': return "Password must contain at least one digit.";
                    case 'symbols': return "Password must contain at least one special character.";
                    case 'spaces': return "Password should not contain spaces.";
                    case 'oneOf': return "This password is too common. Please choose another one.";
                    default: return "Invalid password.";
                }
            });

            return res.status(400).send({
                result: "Fail",
                reason: errorMessages
            });
        }

        const hash = await bcrypt.hash(req.body.password, 12);

        let data = new User(req.body)

        if (req.headers.authorization) {
            // Authenticated request (e.g. an admin panel) — trust role/active as given
            data.role = req.body.role
            data.active = req.body.active
        } else {
            // Public signup — honor the requested role, but only from an allow-list
            // so people can't self-assign something like "Admin" or "Super Admin"
            data.role = ALLOWED_SIGNUP_ROLES.includes(req.body.role) ? req.body.role : "Buyer";
            data.active = true;
        }

        data.password = hash;
        const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
        if (uploadedFile) {
            data.pic = uploadedFile.path;
        }
        await data.save();
        res.send({
            result: "Done",
            data: data
        });
    } catch (error) {
        const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
        if (uploadedFile?.path) {
            await deleteFromCloudinary(uploadedFile.path)
        }

        let errorMessage = {};

        if (error.keyValue?.username) errorMessage.username = "User with this Username Already Exists.";
        if (error.keyValue?.email) errorMessage.email = "User with this Email Address Already Exists.";
        if (error.errors?.name) errorMessage.name = error.errors.name.message;
        if (error.errors?.username) errorMessage.username = error.errors.username.message;
        if (error.errors?.email) errorMessage.email = error.errors.email.message;
        if (error.errors?.phone) errorMessage.phone = error.errors.phone.message;
        if (error.errors?.password) errorMessage.password = error.errors.password.message;

        console.log(error)

        if (Object.keys(errorMessage).length === 0) {
            res.status(500).send({
                result: "Fail",
                reason: "Internal Server Error"
            });
        } else {
            res.status(400).send({
                result: "Fail",
                reason: errorMessage
            });
        }
    }
}

async function getRecord(req, res) {
    try {
        let data = await User.find().sort({ _id: -1 })
        res.send({
            result: "Done",
            count: data.length,
            data: data
        })
    } catch (error) {
        console.log(error)
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error"
        })
    }
}

// GET /api/user/check-username?username=xyz
async function checkUsername(req, res) {
    try {
        const raw = req.query.username
        const username = typeof raw === "string" ? raw.trim().toLowerCase() : ""

        if (!username || username.length < 3) {
            return res.status(400).send({
                result: "Fail",
                reason: "Username must be at least 3 characters"
            })
        }

        if (!/^[a-z0-9_.]+$/.test(username)) {
            return res.status(400).send({
                result: "Fail",
                reason: "Username contains invalid characters"
            })
        }

        const existing = await User.findOne({ username }).select("_id")

        res.send({
            result: "Done",
            available: !existing
        })
    } catch (error) {
        console.log(error)
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error"
        })
    }
}

async function getSingleRecord(req, res) {
    try {
        let data = await User.findOne({ _id: req.params._id })
        if (data) {
            res.send({
                result: "Done",
                data: data
            })
        } else {
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            })
        }
    } catch (error) {
        console.log(error)
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error"
        })
    }
}

async function updateRecord(req, res) {
    try {
        let data = await User.findOne({ _id: req.params._id })
        if (data) {
            data.name = req.body.name ?? data.name
            data.username = req.body.username ?? data.username
            data.email = req.body.email ?? data.email
            data.phone = req.body.phone ?? data.phone
            data.address = req.body.address ?? data.address
            data.state = req.body.state ?? data.state
            data.pin = req.body.pin ?? data.pin
            data.city = req.body.city ?? data.city
            data.active = req.body.active ?? data.active
            if (req.headers.authorization)
                data.role = req.body.role

            const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
            if (uploadedFile) {
                let oldPic = data.pic
                data.pic = uploadedFile.path
                await data.save()
                if (oldPic) await deleteFromCloudinary(oldPic)
            } else {
                await data.save()
            }

            res.send({
                result: "Done",
                data: data
            })
        } else {
            const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
            if (uploadedFile?.path) await deleteFromCloudinary(uploadedFile.path)
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            })
        }
    } catch (error) {
        const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
        if (uploadedFile?.path) {
            await deleteFromCloudinary(uploadedFile.path)
        }

        console.log(error)

        let errorMessage = {}
        if (error.keyValue?.username) errorMessage.username = "User with this Username Already Exists."
        if (error.keyValue?.email) errorMessage.email = "User with this Email Address Already Exists."

        if (Object.values(errorMessage).length === 0) {
            res.status(500).send({
                result: "Fail",
                reason: "Internal Server Error"
            })
        } else {
            res.status(400).send({
                result: "Fail",
                reason: errorMessage
            })
        }
    }
}

async function deleteRecord(req, res) {
    try {
        let data = await User.findOne({ _id: req.params._id })
        if (data) {
            if (data.pic) {
                await deleteFromCloudinary(data.pic)
            }
            await data.deleteOne()
            res.send({
                result: "Done",
                data: data
            })
        } else {
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            })
        }
    } catch (error) {
        console.log(error)
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error"
        })
    }
}

module.exports = {
    createRecord: createRecord,
    getRecord: getRecord,
    getSingleRecord: getSingleRecord,
    updateRecord: updateRecord,
    deleteRecord: deleteRecord,
    login: login(User, { getSecretKey: () => process.env.JWT_SECRET_KEY_ADMIN }),
    forgetPassword1: forgetPassword1(User),
    forgetPassword2: forgetPassword2(User),
    forgetPassword3: forgetPassword3(User),
    checkUsername: checkUsername,
}