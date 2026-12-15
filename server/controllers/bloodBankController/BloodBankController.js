const BloodBank = require("../../models/bloodBankModel/BloodBank");
const { deleteFromCloudinary } = require("../../cloudinaryMethods");
const bcrypt = require("bcrypt");

const { login, forgetPassword1, forgetPassword2, forgetPassword3 } = require("../../Login_ForgetPassword");
const schema = require("../../Password");

async function createRecord(req, res) {
    try {
        const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];

        if (!req.body || typeof req.body.password !== "string") {
            if (uploadedFile?.path) await deleteFromCloudinary(uploadedFile.path);
            return res.status(400).send({
                result: "Fail",
                reason: "Password is required"
            });
        }

        const validationErrors = schema.validate(req.body.password, { list: true });

        if (validationErrors.length > 0) {
            if (uploadedFile?.path) await deleteFromCloudinary(uploadedFile.path);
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

        let data = new BloodBank(req.body);
        data.password = hash;

        if (uploadedFile) {
            data.pic = [uploadedFile.path];
        }
        if (req.body.availableDays) {
            data.availableDays = [].concat(req.body.availableDays);
        }
        if (req.body.components) {
            data.components = [].concat(req.body.components);
        }
        if (typeof req.body.stock === "string") {
            try {
                data.stock = JSON.parse(req.body.stock);
            } catch {
                // keep default stock if JSON parse fails
            }
        }

        await data.save();
        res.send({
            result: "Done",
            data: data
        });
    } catch (error) {
        const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
        if (uploadedFile?.path) await deleteFromCloudinary(uploadedFile.path);

        console.log(error);

        let errorMessage = {};
        if (error.keyValue?.name) errorMessage.name = "Blood Bank Already Exist";
        if (error.keyValue?.email) errorMessage.email = "Email Already Exist";
        if (error.errors?.name) errorMessage.name = error.errors.name.message;
        if (error.errors?.pic) errorMessage.pic = error.errors.pic.message;
        if (error.errors?.email) errorMessage.email = error.errors.email.message;
        if (error.errors?.phone) errorMessage.phone = error.errors.phone.message;
        if (error.errors?.password) errorMessage.password = error.errors.password.message;
        if (error.errors?.city) errorMessage.city = error.errors.city.message;
        if (error.errors?.state) errorMessage.state = error.errors.state.message;
        if (error.errors?.address) errorMessage.address = error.errors.address.message;
        if (error.errors?.pincode) errorMessage.pincode = error.errors.pincode.message;
        if (error.errors?.openingTime) errorMessage.openingTime = error.errors.openingTime.message;
        if (error.errors?.closingTime) errorMessage.closingTime = error.errors.closingTime.message;
        if (error.errors?.availableDays) errorMessage.availableDays = error.errors.availableDays.message;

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
        let data = await BloodBank.find().sort({ _id: -1 });
        res.send({
            result: "Done",
            count: data.length,
            data: data
        });
    } catch (error) {
        console.log(error);
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error"
        });
    }
}

async function getSingleRecord(req, res) {
    try {
        let data = await BloodBank.findOne({ _id: req.params._id });
        if (data) {
            res.send({
                result: "Done",
                data: data
            });
        } else {
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            });
        }
    } catch (error) {
        console.log(error);
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error"
        });
    }
}

async function updateRecord(req, res) {
    try {
        let data = await BloodBank.findOne({ _id: req.params._id });
        if (data) {
            data.name = req.body.name ?? data.name;
            data.phone = req.body.phone ?? data.phone;
            data.city = req.body.city ?? data.city;
            data.state = req.body.state ?? data.state;
            data.address = req.body.address ?? data.address;
            data.pincode = req.body.pincode ?? data.pincode;
            data.openingTime = req.body.openingTime ?? data.openingTime;
            data.closingTime = req.body.closingTime ?? data.closingTime;
            data.licenseNumber = req.body.licenseNumber ?? data.licenseNumber;
            data.open24x7 = req.body.open24x7 ?? data.open24x7;
            data.active = req.body.active ?? data.active;

            if (req.body.availableDays !== undefined) {
                data.availableDays = [].concat(req.body.availableDays);
            }
            if (req.body.components !== undefined) {
                data.components = [].concat(req.body.components);
            }
            if (req.body.stock !== undefined) {
                data.stock =
                    typeof req.body.stock === "string"
                        ? JSON.parse(req.body.stock)
                        : req.body.stock;
            }

            const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
            if (uploadedFile) {
                let oldPics = data.pic;
                data.pic = [uploadedFile.path];
                await data.save();
                if (oldPics) await deleteFromCloudinary(oldPics);
            } else {
                await data.save();
            }

            res.send({
                result: "Done",
                data: data
            });
        } else {
            const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
            if (uploadedFile?.path) await deleteFromCloudinary(uploadedFile.path);
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            });
        }
    } catch (error) {
        const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
        if (uploadedFile?.path) await deleteFromCloudinary(uploadedFile.path);
        console.log(error);
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error"
        });
    }
}

async function deleteRecord(req, res) {
    try {
        let data = await BloodBank.findOne({ _id: req.params._id });
        if (data) {
            if (data.pic) {
                await deleteFromCloudinary(data.pic);
            }
            await data.deleteOne();
            res.send({
                result: "Done",
                data: data
            });
        } else {
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            });
        }
    } catch (error) {
        console.log(error);
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error"
        });
    }
}

module.exports = {
    createRecord,
    getRecord,
    getSingleRecord,
    updateRecord,
    deleteRecord,
    login: login(BloodBank, { getSecretKey: () => process.env.JWT_SECRET_KEY_ADMIN }),
    forgetPassword1: forgetPassword1(BloodBank),
    forgetPassword2: forgetPassword2(BloodBank),
    forgetPassword3: forgetPassword3(BloodBank),
};
