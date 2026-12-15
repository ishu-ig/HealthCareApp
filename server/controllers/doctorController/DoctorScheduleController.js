const DoctorSchedule = require("../../models/doctorModel/DoctorSchedule")
const Doctor = require("../../models/doctorModel/Doctor")

const DOCTOR_POPULATE = [
    {
        path: "doctor",
        select: "name email phone pic specialization",
        populate: { path: "specialization", select: "name" }
    },
    {
        path: "hospital",
        select: "name"
    }
]

async function createRecord(req, res) {
    try {
        // if hospital wasn't sent, pull it from the doctor record
        let hospital = req.body.hospital
        if (!hospital && req.body.doctor) {
            let doctorDoc = await Doctor.findOne({ _id: req.body.doctor })
            hospital = doctorDoc?.hospital
        }

        let data = new DoctorSchedule({
            doctor: req.body.doctor,
            hospital: hospital,
            weeklySchedule: req.body.weeklySchedule ?? [],
            onlineWeeklySchedule: req.body.onlineWeeklySchedule ?? [],
            slotDuration: req.body.slotDuration,
            maxPatientsPerDay: req.body.maxPatientsPerDay,
            consultationMode: req.body.consultationMode,
            leaves: req.body.leaves ?? []
        })
        await data.save()

        let finalData = await DoctorSchedule.findOne({ _id: data._id })
            .populate(DOCTOR_POPULATE)

        res.send({
            result: "Done",
            data: finalData
        })
    } catch (error) {
        let errorMessage = {}
        error.keyValue?.doctor ? errorMessage.doctor = "A schedule already exists for this doctor" : null;
        error.errors?.doctor ? errorMessage.doctor = error.errors.doctor.message : null;
        error.errors?.weeklySchedule ? errorMessage.weeklySchedule = error.errors.weeklySchedule.message : null;
        error.errors?.onlineWeeklySchedule ? errorMessage.onlineWeeklySchedule = error.errors.onlineWeeklySchedule.message : null;

        console.log(error)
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
        let data = await DoctorSchedule.find().sort({ _id: -1 })
            .populate(DOCTOR_POPULATE)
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
        let data = await DoctorSchedule.findOne({ _id: req.params._id })
            .populate(DOCTOR_POPULATE)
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

// fetch by doctor id instead of schedule id — common lookup pattern
async function getByDoctor(req, res) {
    try {
        let data = await DoctorSchedule.findOne({ doctor: req.params.doctorId })
            .populate(DOCTOR_POPULATE)
        if (data) {
            res.send({
                result: "Done",
                data: data
            })
        } else {
            res.status(404).send({
                result: "Fail",
                reason: "Schedule Not Found For This Doctor"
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

async function updaterecord(req, res) {
    try {
        let data = await DoctorSchedule.findOne({ _id: req.params._id })
        if (data) {
            data.weeklySchedule = req.body.weeklySchedule ?? data.weeklySchedule
            data.onlineWeeklySchedule = req.body.onlineWeeklySchedule ?? data.onlineWeeklySchedule
            data.slotDuration = req.body.slotDuration ?? data.slotDuration
            data.maxPatientsPerDay = req.body.maxPatientsPerDay ?? data.maxPatientsPerDay
            data.consultationMode = req.body.consultationMode ?? data.consultationMode
            data.leaves = req.body.leaves ?? data.leaves
            data.hospital = req.body.hospital ?? data.hospital
            data.active = req.body.active ?? data.active

            await data.save()

            let finaldata = await DoctorSchedule.findOne({ _id: data._id })
                .populate(DOCTOR_POPULATE)
            res.send({
                result: "Done",
                data: finaldata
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
            reason: "Internal Server error"
        })
    }
}

// add a single leave without overwriting the whole array
async function addLeave(req, res) {
    try {
        let data = await DoctorSchedule.findOne({ _id: req.params._id })
        if (data) {
            data.leaves.push({
                fromDate: req.body.fromDate,
                toDate: req.body.toDate,
                reason: req.body.reason
            })
            await data.save()

            let finaldata = await DoctorSchedule.findOne({ _id: data._id })
                .populate(DOCTOR_POPULATE)
            res.send({
                result: "Done",
                data: finaldata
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
            reason: "Internal Server error"
        })
    }
}

async function deleteRecord(req, res) {
    try {
        let data = await DoctorSchedule.findOne({ _id: req.params._id })
        if (data) {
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
    getByDoctor,
    updaterecord,
    addLeave,
    deleteRecord
}