const Hospital = require("../models/Hospital")
const { deleteFromCloudinary } = require("../cloudinaryMethods")
const bcrypt = require("bcrypt")

const { login, forgetPassword1, forgetPassword2, forgetPassword3 } = require("../Login_ForgetPassword")
const schema = require("../Password")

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

        let data = new Hospital(req.body);
        data.password = hash;
        if (req.files && req.files.length) {
            data.pic = req.files.map(f => f.path);
        } else if (req.file) {
            data.pic = [req.file.path];
        }
        await data.save();
        res.send({
            result: "Done",
            data: data
        });
    } catch (error) {
        const uploadedFiles = req.files || (req.file ? [req.file] : []);
        for (const f of uploadedFiles) {
            if (f?.path) await deleteFromCloudinary(f.path);
        }
        console.log(error);

        let errorMessage = {}
        if (error.keyValue?.name) errorMessage.name = "Hospital With this name Already Exist"
        if (error.keyValue?.email) errorMessage.email = "Email Already Exist"
        if (error.errors?.name) errorMessage.name = error.errors.name.message
        if (error.errors?.pic) errorMessage.pic = error.errors.pic.message
        if (error.errors?.email) errorMessage.email = error.errors.email.message
        if (error.errors?.phone) errorMessage.phone = error.errors.phone.message
        if (error.errors?.password) errorMessage.password = error.errors.password.message
        if (error.errors?.address) errorMessage.address = error.errors.address.message
        if (error.errors?.state) errorMessage.state = error.errors.state.message
        if (error.errors?.city) errorMessage.city = error.errors.city.message
        if (error.errors?.pincode) errorMessage.pincode = error.errors.pincode.message
        if (error.errors?.establishYear) errorMessage.establishYear = error.errors.establishYear.message
        if (error.errors?.accreditation) errorMessage.accreditation = error.errors.accreditation.message
        if (error.errors?.emergencyContact) errorMessage.emergencyContact = error.errors.emergencyContact.message

        if (Object.values(errorMessage).length === 0) {
            res.status(500).send({
                result: "Fail",
                reason: "Internal Server Error"
            })
        }
        else {
            res.status(400).send({
                result: "Fail",
                reason: errorMessage
            })
        }
    }
}

async function getRecord(req, res) {
    try {
        let data = await Hospital.find().sort({ _id: -1 })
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
        let data = await Hospital.findOne({ _id: req.params._id })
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

async function updaterecord(req, res) {
    try {
        let data = await Hospital.findOne({ _id: req.params._id })
        if (data) {
            data.name = req.body.name ?? data.name
            data.email = req.body.email ?? data.email
            data.phone = req.body.phone ?? data.phone
            data.city = req.body.city ?? data.city
            data.state = req.body.state ?? data.state
            data.pincode = req.body.pincode ?? data.pincode
            data.address = req.body.address ?? data.address
            data.accreditation = req.body.accreditation ?? data.accreditation
            data.emergencyContact = req.body.emergencyContact ?? data.emergencyContact
            data.establishYear = req.body.establishYear ?? data.establishYear
            data.departments = req.body.departments ?? data.departments
            data.active = req.body.active ?? data.active

            let existing = [];
            if (req.body.existingPic) {
                existing = Array.isArray(req.body.existingPic) ? req.body.existingPic : [req.body.existingPic];
            }
            let newPics = [];
            if (req.files && req.files.length) {
                newPics = req.files.map(f => f.path);
            } else if (req.file) {
                newPics = [req.file.path];
            }

            if (req.body.existingPic !== undefined || newPics.length > 0) {
                const oldPics = Array.isArray(data.pic) ? data.pic : (data.pic ? [data.pic] : []);
                const removedPics = oldPics.filter(p => !existing.includes(p));
                data.pic = [...existing, ...newPics];
                await data.save();
                for (const p of removedPics) {
                    await deleteFromCloudinary(p);
                }
            } else {
                await data.save();
            }

            res.send({
                result: "Done",
                data: data
            });
        }
        else {
            const uploadedFiles = req.files || (req.file ? [req.file] : []);
            for (const f of uploadedFiles) {
                if (f?.path) await deleteFromCloudinary(f.path);
            }
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            });
        }
    } catch (error) {
        const uploadedFiles = req.files || (req.file ? [req.file] : []);
        for (const f of uploadedFiles) {
            if (f?.path) await deleteFromCloudinary(f.path);
        }
        console.log(error);
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server error"
        });
    }
}

async function deleteRecord(req, res) {
    try {
        let data = await Hospital.findOne({ _id: req.params._id })
        if (data) {
            if (data.pic) {
                await deleteFromCloudinary(data.pic)
            }
            await data.deleteOne()
            res.send({
                result: "Done",
                data: data
            })
        }
        else {
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            })
        }
    } catch (error) {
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
    updaterecord: updaterecord,
    deleteRecord: deleteRecord,
    login: login(Hospital, { getSecretKey: () => process.env.JWT_SECRET_KEY_ADMIN }),
    forgetPassword1: forgetPassword1(Hospital),
    forgetPassword2: forgetPassword2(Hospital),
    forgetPassword3: forgetPassword3(Hospital),
}