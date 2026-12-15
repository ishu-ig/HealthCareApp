const Department = require("../models/Department")
const HospitalDepartment = require("../models/HospitalDepartment");
const Hospital = require("../models/Hospital");

// Creates a link between a hospital and a department. If the department
// name doesn't already exist in the global catalog, it's created (case
// insensitive match, so "cardiology" and "Cardiology" resolve to the same
// entry). Then a HospitalDepartment link is created for this hospital —
// the compound unique index on {hospital, department} guarantees a given
// hospital can't link the same department twice, while a different
// hospital can freely link to that same Department document.
async function createRecord(req, res) {
    try {
        const { hospital, name, icon, image, description, headOfDepartment } = req.body;

        if (!hospital || !name) {
            return res.status(400).send({
                result: "Fail",
                reason: "hospital and name are required"
            });
        }

        const hospitalDoc = await Hospital.findOne({ _id: hospital });
        if (!hospitalDoc) {
            return res.status(404).send({
                result: "Fail",
                reason: "Hospital Not Found"
            });
        }

        let department = await Department.findOne({
            name: { $regex: `^${name.trim()}$`, $options: "i" }
        });

        if (!department) {
            department = await Department.create({
                name: name.trim(),
                icon: icon || ""
            });
        }

        let hospitalDepartment;
        try {
            hospitalDepartment = await HospitalDepartment.create({
                hospital,
                department: department._id,
                image: image || "",
                description: description || "",
                headOfDepartment: headOfDepartment || null
            });
        } catch (error) {
            // Duplicate {hospital, department} pair hit the unique index
            if (error.code === 11000) {
                return res.status(400).send({
                    result: "Fail",
                    reason: "This hospital already has this department"
                });
            }
            throw error;
        }

        await Hospital.findByIdAndUpdate(hospital, {
            $push: { departments: hospitalDepartment._id }
        });

        const populated = await HospitalDepartment.findById(hospitalDepartment._id)
            .populate("department")
            .populate("headOfDepartment");

        res.send({
            result: "Done",
            data: populated
        });
    } catch (error) {
        console.log(error);

        let errorMessage = {};
        if (error.errors?.hospital) errorMessage.hospital = error.errors.hospital.message;
        if (error.errors?.department) errorMessage.department = error.errors.department.message;
        if (error.errors?.description) errorMessage.description = error.errors.description.message;

        if (Object.values(errorMessage).length === 0) {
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

// All department links for one hospital (e.g. to render that hospital's
// department list/tabs).
async function getByHospital(req, res) {
    try {
        const data = await HospitalDepartment.find({ hospital: req.params.hospitalId })
            .sort({ _id: -1 })
            .populate("department")
            .populate("headOfDepartment");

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
        const data = await HospitalDepartment.findOne({ _id: req.params._id })
            .populate("department")
            .populate("hospital")
            .populate("headOfDepartment");

        if (data)
            res.send({
                result: "Done",
                data: data
            });
        else
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            });
    } catch (error) {
        console.log(error);
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error"
        });
    }
}

// Updates the hospital-specific fields only (image, description, head,
// active). Does NOT allow changing which department this points to or
// which hospital owns it — that would defeat the uniqueness guarantee.
// To move a department link, delete and recreate it instead.
async function updateRecord(req, res) {
    try {
        const data = await HospitalDepartment.findOne({ _id: req.params._id });
        if (data) {
            data.image = req.body.image ?? data.image;
            data.description = req.body.description ?? data.description;
            data.headOfDepartment = req.body.headOfDepartment ?? data.headOfDepartment;
            data.active = req.body.active ?? data.active;

            await data.save();

            const populated = await HospitalDepartment.findById(data._id)
                .populate("department")
                .populate("headOfDepartment");

            res.send({
                result: "Done",
                data: populated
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

async function deleteRecord(req, res) {
    try {
        const data = await HospitalDepartment.findOne({ _id: req.params._id });
        if (data) {
            await data.deleteOne();

            await Hospital.findByIdAndUpdate(data.hospital, {
                $pull: { departments: data._id }
            });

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
    createRecord: createRecord,
    getByHospital: getByHospital,
    getSingleRecord: getSingleRecord,
    updateRecord: updateRecord,
    deleteRecord: deleteRecord,
};