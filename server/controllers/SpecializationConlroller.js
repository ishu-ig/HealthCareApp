const Specialization = require("../models/Specialization")
const { deleteFromCloudinary } = require("../cloudinaryMethods");

async function createRecord(req, res) {
    try {
        let data = new Specialization(req.body)

        const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.icon?.[0];
        // mediaType tells us which field the user actually intends to use.
        // Falls back to inferring from what was sent, for backward compatibility.
        const mediaType = req.body.mediaType || (uploadedFile ? "pic" : "icon");

        if (mediaType === "pic" && uploadedFile) {
            data.pic = uploadedFile.path;
            data.icon = "";
        } else {
            data.icon = req.body.icon ?? "";
            data.pic = "";
        }

        await data.save()
        res.send({
            result: "Done",
            data: data
        })
    } catch (error) {
        const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.icon?.[0];
        if (uploadedFile) await deleteFromCloudinary(uploadedFile.path);
        let errorMessage = {}
        error.keyValue ? errorMessage.name = "Specialization Already Exist" : null,
            error.errors?.name ? errorMessage.name = error.errors.name.message : null,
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
        let data = await Specialization.find().sort({ _id: -1 })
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
        let data = await Specialization.findOne({ _id: req.params._id })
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
        let data = await Specialization.findOne({ _id: req.params._id })
        if (data) {
            // capture old pic before any changes, so we know what to clean up
            let oldPic = data.pic;

            data.name = req.body.name ?? data.name;
            data.description = req.body.description ?? data.description;
            data.active = req.body.active ?? data.active;

            const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.icon?.[0];
            // mediaType is the source of truth for which field is active.
            // Falls back to inferring from what was sent, for backward compatibility.
            const mediaType = req.body.mediaType || (uploadedFile ? "pic" : (req.body.icon ? "icon" : null));

            if (mediaType === "pic") {
                data.icon = "";
                if (uploadedFile) {
                    // a new image was uploaded — swap it in
                    data.pic = uploadedFile.path;
                }
                // else: no new file means "keep current image" — leave data.pic untouched
            } else if (mediaType === "icon") {
                data.pic = "";
                data.icon = req.body.icon ?? data.icon;
            }
            // if mediaType is missing/unrecognized, leave icon/pic exactly as they were

            await data.save();

            // clean up the old cloudinary asset whenever it's no longer referenced
            if (oldPic && oldPic !== data.pic) {
                await deleteFromCloudinary(oldPic);
            }
            // if a file was uploaded but we ended up not using it (shouldn't normally happen,
            // but guards against wasted uploads), clean it up too
            if (uploadedFile && uploadedFile.path !== data.pic) {
                await deleteFromCloudinary(uploadedFile.path);
            }

            res.send({
                result: "Done",
                data: data
            })
        }
        else
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            })
    } catch (error) {
        const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.icon?.[0];
        if (uploadedFile) await deleteFromCloudinary(uploadedFile.path);
        let errorMessage = {}
        error.keyValue ? errorMessage.name = "Specialization Already Exist" : null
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
        let data = await Specialization.findOne({ _id: req.params._id })
        if (data) {
            // delete the specialization's own pic from cloudinary, not an incoming upload
            if (data.pic) await deleteFromCloudinary(data.pic);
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
    deleteRecord: deleteRecord
}