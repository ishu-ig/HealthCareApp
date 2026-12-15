const Department = require("../models/Department");
const { deleteFromCloudinary } = require("../cloudinaryMethods");

async function createRecord(req, res) {
    try {
        let data = new Department(req.body);
        const uploadedFile = req.file || req.files?.icon?.[0] || req.files?.pic?.[0];
        if (uploadedFile) {
            data.icon = uploadedFile.path;
        }

        await data.save();

        res.send({
            result: "Done",
            data
        });
    } catch (error) {
        const uploadedFile = req.file || req.files?.icon?.[0] || req.files?.pic?.[0];
        if (uploadedFile) await deleteFromCloudinary(uploadedFile.path);

        let errorMessage = {};

        if (error.keyValue)
            errorMessage.name = "Department Already Exists";

        if (error.errors?.name)
            errorMessage.name = error.errors.name.message;

        if (error.errors?.icon)
            errorMessage.icon = error.errors.icon.message;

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
        const data = await Department.find().sort({ _id: -1 });

        res.send({
            result: "Done",
            count: data.length,
            data
        });
    } catch (error) {
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error"
        });
    }
}

async function getSingleRecord(req, res) {
    try {
        const data = await Department.findById(req.params._id);

        if (!data) {
            return res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            });
        }

        res.send({
            result: "Done",
            data
        });
    } catch (error) {
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error"
        });
    }
}

async function updateRecord(req, res) {
    try {
        let data = await Department.findById(req.params._id);

        if (!data) {
            return res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            });
        }

        // capture old icon before overwriting, so we know what to clean up
        let oldPic = data.icon;

        data.name = req.body.name ?? data.name;
        data.active = req.body.active ?? data.active;
        const uploadedFile = req.file || req.files?.icon?.[0] || req.files?.pic?.[0];
        if (uploadedFile) {
            data.icon = uploadedFile.path;
        }

        await data.save();

        if (uploadedFile && oldPic) {
            await deleteFromCloudinary(oldPic);
        }

        res.send({
            result: "Done",
            data
        });
    } catch (error) {
        const uploadedFile = req.file || req.files?.icon?.[0] || req.files?.pic?.[0];
        if (uploadedFile) {
            await deleteFromCloudinary(uploadedFile.path);
        }

        let errorMessage = {};

        if (error.keyValue)
            errorMessage.name = "Department Already Exists";

        if (error.errors?.name)
            errorMessage.name = error.errors.name.message;

        if (error.errors?.icon)
            errorMessage.icon = error.errors.icon.message;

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

async function deleteRecord(req, res) {
    try {
        const data = await Department.findById(req.params._id);

        if (!data) {
            return res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            });
        }

        // delete the department's own icon from cloudinary, not an incoming upload
        if (data.icon) await deleteFromCloudinary(data.icon);

        await data.deleteOne();

        res.send({
            result: "Done",
            data
        });
    } catch (error) {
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
    deleteRecord
};