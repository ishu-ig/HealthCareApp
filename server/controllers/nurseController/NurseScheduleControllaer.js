const NurseSchedule = require("../../models/nurseModel/NurseSchedule")
const Nurse = require("../../models/nurseModel/Nurse")

async function createRecord(req, res) {
    try {
        // make sure the referenced nurse actually exists
        let nurseExists = await Nurse.findOne({ _id: req.body.nurse })
        if (!nurseExists) {
            return res.status(400).send({
                result: "Fail",
                reason: { nurse: "Referenced Nurse does not exist" }
            })
        }

        let data = new NurseSchedule(req.body)
        await data.save()
        let finalData = await NurseSchedule.findOne({ _id: data._id })
            .populate("nurse", ["name", "email"])
            .populate("hospital", ["name"])
        res.send({
            result: "Done",
            data: finalData
        })
    } catch (error) {
        let errorMessage = {}
        error.errors?.nurse ? errorMessage.nurse = error.errors.nurse.message : null;
        error.errors?.hospital ? errorMessage.hospital = error.errors.hospital.message : null;
        error.errors?.weeklySchedule ? errorMessage.weeklySchedule = error.errors.weeklySchedule.message : null;
        error.errors?.maxPatientsPerDay ? errorMessage.maxPatientsPerDay = error.errors.maxPatientsPerDay.message : null;
        error.errors?.homeVisit ? errorMessage.homeVisit = error.errors.homeVisit.message : null;
        error.errors?.onlineConsultation ? errorMessage.onlineConsultation = error.errors.onlineConsultation.message : null;
        error.errors?.leaves ? errorMessage.leaves = error.errors.leaves.message : null;
        error.errors?.active ? errorMessage.active = error.errors.active.message : null;

        if (error.code === 11000) {
            errorMessage.nurse = "Schedule already exists for this nurse"
        }

        console.log(error)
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
        let data = await NurseSchedule.find().sort({ _id: -1 })
            .populate("nurse", ["name", "email"])
            .populate("hospital", ["name"])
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
        let data = await NurseSchedule.findOne({ _id: req.params._id })
            .populate("nurse", ["name", "email"])
            .populate("hospital", ["name"])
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

async function getByNurse(req, res) {
    try {
        let data = await NurseSchedule.findOne({ nurse: req.params.nurseId })
            .populate("nurse", ["name", "email"])
            .populate("hospital", ["name"])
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
        let data = await NurseSchedule.findOne({ _id: req.params._id })
        if (data) {
            data.weeklySchedule = req.body.weeklySchedule ?? data.weeklySchedule,
                data.maxPatientsPerDay = req.body.maxPatientsPerDay ?? data.maxPatientsPerDay,
                data.homeVisit = req.body.homeVisit ?? data.homeVisit,
                data.onlineConsultation = req.body.onlineConsultation ?? data.onlineConsultation,
                data.leaves = req.body.leaves ?? data.leaves,
                data.active = req.body.active ?? data.active,
                data.hospital = req.body.hospital ?? data.hospital
            // "nurse" is intentionally NOT updatable here — it's unique,
            // so swapping it could orphan or collide with another schedule.
            // Delete & recreate the schedule if it must point to a different nurse.

            await data.save()

            let finaldata = await NurseSchedule.findOne({ _id: data._id })
                .populate("nurse", ["name", "email"])
                .populate("hospital", ["name"])
            res.send({
                result: "Done",
                data: finaldata
            })
        }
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

async function deleteRecord(req, res) {
    try {
        let data = await NurseSchedule.findOne({ _id: req.params._id })
        if (data) {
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
    getByNurse: getByNurse,
    updateRecord: updateRecord,
    deleteRecord: deleteRecord
}