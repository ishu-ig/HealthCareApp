const Nurse = require("../../models/nurseModel/Nurse")
const NurseSchedule = require("../../models/nurseModel/NurseSchedule")
const { deleteFromCloudinary } = require("../../cloudinaryMethods")
const bcrypt = require("bcrypt")

const { login, forgetPassword1, forgetPassword2, forgetPassword3 } = require("../../Login_ForgetPassword")
const schema = require("../../Password")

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

        let data = new Nurse(req.body)
        data.password = hash
        if (req.file) {
            data.pic = req.file.path
        }
        await data.save()

        // auto-create a default (blank) schedule aligned to this nurse
        try {
            await new NurseSchedule({
                nurse: data._id,
                hospital: data.hospital,
                weeklySchedule: []
            }).save()
        } catch (scheduleError) {
            console.log("Failed to auto-create nurse schedule:", scheduleError)
        }

        let finalData = await Nurse.findOne({ _id: data._id })
            .populate("hospital", ["name"])

        res.send({
            result: "Done",
            data: finalData
        })
    } catch (error) {
        if (req.file?.path) {
            await deleteFromCloudinary(req.file.path)
        }
        console.log(error)

        let errorMessage = {}
        if (error.keyValue?.email) errorMessage.email = "A Nurse with this Email Address Already Exists."
        if (error.errors?.name) errorMessage.name = error.errors.name.message
        if (error.errors?.pic) errorMessage.pic = error.errors.pic.message
        if (error.errors?.hospital) errorMessage.hospital = error.errors.hospital.message
        if (error.errors?.email) errorMessage.email = error.errors.email.message
        if (error.errors?.password) errorMessage.password = error.errors.password.message
        if (error.errors?.bio) errorMessage.bio = error.errors.bio.message
        if (error.errors?.gender) errorMessage.gender = error.errors.gender.message
        if (error.errors?.phone) errorMessage.phone = error.errors.phone.message
        if (error.errors?.dob) errorMessage.dob = error.errors.dob.message
        if (error.errors?.fees) errorMessage.fees = error.errors.fees.message
        if (error.errors?.qualification) errorMessage.qualification = error.errors.qualification.message
        if (error.errors?.address) errorMessage.address = error.errors.address.message
        if (error.errors?.state) errorMessage.state = error.errors.state.message
        if (error.errors?.city) errorMessage.city = error.errors.city.message
        if (error.errors?.pincode) errorMessage.pincode = error.errors.pincode.message

        if (Object.keys(errorMessage).length === 0) {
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

async function getRecord(req, res) {
    try {
        let data = await Nurse.find().sort({ _id: -1 })
            .populate("hospital", ["name"])
            .populate("departments", ["name"])
        res.send({
            result: "Done",
            count: data.length,
            data: data
        })
    } catch (error) {
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error"
        })
    }
}

async function getSingleRecord(req, res) {
    try {
        let data = await Nurse.findOne({ _id: req.params._id })
            .populate("hospital", ["name"])
            .populate("departments", ["name"])
        if (data)
            res.send({
                result: "Done",
                data: data
            })
        else
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            })
    } catch (error) {
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error"
        })
    }
}

async function updateRecord(req, res) {
    try {
        let data = await Nurse.findOne({ _id: req.params._id })
        if (data) {
            data.name = req.body.name ?? data.name;
            data.hospital = req.body.hospital ?? data.hospital;
            data.bio = req.body.bio ?? data.bio;
            data.gender = req.body.gender ?? data.gender;
            data.phone = req.body.phone ?? data.phone;
            data.dob = req.body.dob ?? data.dob;
            data.fees = req.body.fees ?? data.fees;
            data.qualification = req.body.qualification ?? data.qualification;
            data.address = req.body.address ?? data.address;
            data.city = req.body.city ?? data.city;
            data.state = req.body.state ?? data.state;
            data.pincode = req.body.pincode ?? data.pincode;
            data.active = req.body.active ?? data.active;

            if (req.file) {
                let oldPic = data.pic
                data.pic = req.file.path
                await data.save()
                if (oldPic) await deleteFromCloudinary(oldPic)
            } else {
                await data.save()
            }

            // keep schedule's hospital aligned with nurse's hospital
            if (req.body.hospital) {
                try {
                    await NurseSchedule.updateOne(
                        { nurse: data._id },
                        { hospital: data.hospital }
                    )
                } catch (syncError) {
                    console.log("Failed to sync nurse schedule hospital:", syncError)
                }
            }

            let finalData = await Nurse.findOne({ _id: data._id })
                .populate("hospital", ["name"])

            res.send({
                result: "Done",
                data: finalData
            })
        } else {
            if (req.file?.path) await deleteFromCloudinary(req.file.path)
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            })
        }
    } catch (error) {
        if (req.file?.path) {
            await deleteFromCloudinary(req.file.path)
        }

        console.log(error)

        let errorMessage = {}
        if (error.errors?.hospital) errorMessage.hospital = error.errors.hospital.message
        if (error.errors?.bio) errorMessage.bio = error.errors.bio.message
        if (error.errors?.fees) errorMessage.fees = error.errors.fees.message
        if (error.errors?.qualification) errorMessage.qualification = error.errors.qualification.message
        if (error.errors?.address) errorMessage.address = error.errors.address.message
        if (error.errors?.state) errorMessage.state = error.errors.state.message
        if (error.errors?.city) errorMessage.city = error.errors.city.message
        if (error.errors?.pincode) errorMessage.pincode = error.errors.pincode.message

        if (Object.keys(errorMessage).length === 0) {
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
        let data = await Nurse.findOne({ _id: req.params._id })
        if (data) {
            if (data.pic) {
                await deleteFromCloudinary(data.pic)
            }

            await data.deleteOne()

            // cascade delete the linked schedule
            try {
                await NurseSchedule.deleteOne({ nurse: data._id })
            } catch (scheduleError) {
                console.log("Failed to delete linked nurse schedule:", scheduleError)
            }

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
    // Nurse has no `role` field the way User does, so it needs an
    // explicit secret-key strategy — nurses always sign with the admin
    // secret, never the buyer one.
    login: login(Nurse, { getSecretKey: () => process.env.JWT_SECRET_KEY_ADMIN }),
    forgetPassword1: forgetPassword1(Nurse),
    forgetPassword2: forgetPassword2(Nurse),
    forgetPassword3: forgetPassword3(Nurse),
}