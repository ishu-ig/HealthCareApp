const MedicineCategory = require("../../models/medicineModel/MedicineCategory")
const { deleteFromCloudinary } = require("../../cloudinaryMethods")

async function createRecord(req, res) {
    try {
        let data = new MedicineCategory(req.body);
        const uploadedFile = req.file || req.files?.image?.[0] || req.files?.pic?.[0];
        if (uploadedFile) {
            data.image = uploadedFile.path;
            data.pic = uploadedFile.path;
        }
        await data.save();
        res.send({
            result: "Done",
            data: data
        });
    } catch (error) {
        const uploadedFile = req.file || req.files?.image?.[0] || req.files?.pic?.[0];
        if (uploadedFile?.path) {
            await deleteFromCloudinary(uploadedFile.path);
        }
        let errorMessage = {}
        error.keyValue ? errorMessage.name = "MedicineCategory Already Exist" : null;
        error.errors?.name ? errorMessage.name = error.errors.name.message : null;
        error.errors?.pic ? errorMessage.pic = error.errors.pic.message : null;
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
        let data = await MedicineCategory.find().sort({ _id: -1 })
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
        let data = await MedicineCategory.findOne({ _id: req.params._id })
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
        let data = await MedicineCategory.findOne({ _id: req.params._id })
        if (data) {
            data.name = req.body.name ?? data.name;
            data.description = req.body.description ?? data.description;
            data.active = req.body.active ?? data.active;

            const uploadedFile = req.file || req.files?.image?.[0] || req.files?.pic?.[0];
            if (uploadedFile) {
                let oldPic = data.image || data.pic;
                data.image = uploadedFile.path;
                data.pic = uploadedFile.path;
                await data.save();
                if (oldPic) await deleteFromCloudinary(oldPic);
            } else {
                await data.save();
            }

            res.send({
                result: "Done",
                data: data
            });
        }
        else {
            const uploadedFile = req.file || req.files?.image?.[0] || req.files?.pic?.[0];
            if (uploadedFile?.path) await deleteFromCloudinary(uploadedFile.path);
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            });
        }
    } catch (error) {
        const uploadedFile = req.file || req.files?.image?.[0] || req.files?.pic?.[0];
        if (uploadedFile?.path) await deleteFromCloudinary(uploadedFile.path);
        let errorMessage = {}
        error.keyValue ? errorMessage.name = "MedicineCategory Already Exist" : null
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

async function deleteRecord(req, res) {
    try {
        let data = await MedicineCategory.findOne({ _id: req.params._id })
        if (data) {
            if (data.pic) await deleteFromCloudinary(data.pic)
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
    createRecord,
    getRecord,
    getSingleRecord,
    updaterecord,
    deleteRecord
}