const Lab = require("../../models/labModel/Lab")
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

        let data = new Lab(req.body)
        data.password = hash
        const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
        if (uploadedFile) {
            // schema field is an array of Strings
            data.pic = [uploadedFile.path]
        }
        data.availableDays = [].concat(req.body.availableDays)
        await data.save()
        res.send({
            result: "Done",
            data: data
        })
    } catch (error) {
        const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
        if (uploadedFile?.path) await deleteFromCloudinary(uploadedFile.path)

        console.log(error)

        let errorMessage = {}
        if (error.keyValue?.name) errorMessage.name = "Lab Already Exist"
        if (error.keyValue?.email) errorMessage.email = "Email Already Exist"
        if (error.errors?.name) errorMessage.name = error.errors.name.message
        if (error.errors?.pic) errorMessage.pic = error.errors.pic.message
        if (error.errors?.email) errorMessage.email = error.errors.email.message
        if (error.errors?.phone) errorMessage.phone = error.errors.phone.message
        if (error.errors?.password) errorMessage.password = error.errors.password.message
        if (error.errors?.city) errorMessage.city = error.errors.city.message
        if (error.errors?.state) errorMessage.state = error.errors.state.message
        if (error.errors?.address) errorMessage.address = error.errors.address.message
        if (error.errors?.pincode) errorMessage.pincode = error.errors.pincode.message
        if (error.errors?.openingTime) errorMessage.openingTime = error.errors.openingTime.message
        if (error.errors?.closingTime) errorMessage.closingTime = error.errors.closingTime.message
        if (error.errors?.availableDays) errorMessage.availableDays = error.errors.availableDays.message

        if (Object.keys(errorMessage).length === 0) {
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
        let data = await Lab.find().sort({ _id: -1 })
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

async function getSingleRecord(req, res) {
    try {
        let data = await Lab.findOne({ _id: req.params._id })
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
        console.log(error)
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error"
        })
    }
}

async function updateRecord(req, res) {
    try {
        let data = await Lab.findOne({ _id: req.params._id })
        if (data) {
            data.name = req.body.name ?? data.name
            data.city = req.body.city ?? data.city
            data.state = req.body.state ?? data.state
            data.address = req.body.address ?? data.address
            data.closingTime = req.body.closingTime ?? data.closingTime
            data.location = req.body.location ?? data.location
            data.pincode = req.body.pincode ?? data.pincode
            data.number = req.body.number ?? data.number
            data.openingTime = req.body.openingTime ?? data.openingTime
            data.availableDays = req.body.availableDays ?? data.availableDays
            data.active = req.body.active ?? data.active

            const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
            if (uploadedFile) {
                let oldPics = data.pic
                data.pic = [uploadedFile.path]
                await data.save()
                if (oldPics) await deleteFromCloudinary(oldPics)
            } else {
                await data.save()
            }

            res.send({
                result: "Done",
                data: data
            })
        }
        else {
            const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
            if (uploadedFile?.path) await deleteFromCloudinary(uploadedFile.path)
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            })
        }
    } catch (error) {
        const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
        if (uploadedFile?.path) await deleteFromCloudinary(uploadedFile.path)
        console.log(error)
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server error"
        })
    }
}

async function deleteRecord(req, res) {
    try {
        let data = await Lab.findOne({ _id: req.params._id })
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
    login: login(Lab, { getSecretKey: () => process.env.JWT_SECRET_KEY_ADMIN }),
    forgetPassword1: forgetPassword1(Lab),
    forgetPassword2: forgetPassword2(Lab),
    forgetPassword3: forgetPassword3(Lab),
}