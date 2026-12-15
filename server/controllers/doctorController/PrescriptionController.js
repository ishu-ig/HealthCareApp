const Prescription = require("../../models/doctorModel/Prescription")

async function createRecord(req, res) {
    try {
        if (!req.body || !req.body.appointment || !req.body.doctor || !req.body.patient) {
            return res.status(400).send({
                result: "Fail",
                reason: "appointment, doctor, and patient are required"
            });
        }

        if (!req.body.diagnosis) {
            return res.status(400).send({
                result: "Fail",
                reason: "diagnosis is required"
            });
        }

        let data = new Prescription(req.body)
        await data.save()

        let finalData = await Prescription.findOne({ _id: data._id })
            .populate("doctor", ["name", "specialization", "fees"])
            .populate("patient", ["name", "phone", "email"])
            .populate("hospital", ["name", "address"])
            .populate("appointment", ["date", "appointmentTime", "serviceType"])

        res.send({
            result: "Done",
            data: finalData
        })
    } catch (error) {
        console.log(error)

        let errorMessage = {}
        if (error.errors?.appointment) errorMessage.appointment = error.errors.appointment.message
        if (error.errors?.doctor) errorMessage.doctor = error.errors.doctor.message
        if (error.errors?.patient) errorMessage.patient = error.errors.patient.message
        if (error.errors?.diagnosis) errorMessage.diagnosis = error.errors.diagnosis.message
        if (error.errors?.medicines) errorMessage.medicines = error.errors.medicines.message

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
        let data = await Prescription.find().sort({ _id: -1 })
            .populate("doctor", ["name", "specialization", "fees"])
            .populate("patient", ["name", "phone", "email"])
            .populate("hospital", ["name", "address"])
            .populate("appointment", ["date", "appointmentTime", "serviceType"])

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
        let data = await Prescription.findOne({ _id: req.params._id })
            .populate("doctor", ["name", "specialization", "fees"])
            .populate("patient", ["name", "phone", "email"])
            .populate("hospital", ["name", "address"])
            .populate("appointment", ["date", "appointmentTime", "serviceType"])
            .populate("medicines.medicine", ["name"])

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

// Prescriptions for a specific patient — e.g. GET /prescription/patient/:userId
async function getByPatient(req, res) {
    try {
        let data = await Prescription.find({ patient: req.params.userId }).sort({ _id: -1 })
            .populate("doctor", ["name", "specialization", "fees"])
            .populate("hospital", ["name", "address"])
            .populate("appointment", ["date", "appointmentTime", "serviceType"])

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

// Prescriptions written by a specific doctor — e.g. GET /prescription/doctor/:doctorId
async function getByDoctor(req, res) {
    try {
        let data = await Prescription.find({ doctor: req.params.doctorId }).sort({ _id: -1 })
            .populate("patient", ["name", "phone", "email"])
            .populate("hospital", ["name", "address"])
            .populate("appointment", ["date", "appointmentTime", "serviceType"])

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

async function updateRecord(req, res) {
    try {
        let data = await Prescription.findOne({ _id: req.params._id })
        if (data) {
            data.diagnosis = req.body.diagnosis ?? data.diagnosis;
            data.symptoms = req.body.symptoms ?? data.symptoms;
            data.notes = req.body.notes ?? data.notes;
            data.medicines = req.body.medicines ?? data.medicines;
            data.followUpDate = req.body.followUpDate ?? data.followUpDate;
            data.followUpNotes = req.body.followUpNotes ?? data.followUpNotes;
            data.status = req.body.status ?? data.status;

            await data.save()

            let finalData = await Prescription.findOne({ _id: data._id })
                .populate("doctor", ["name", "specialization", "fees"])
                .populate("patient", ["name", "phone", "email"])
                .populate("hospital", ["name", "address"])
                .populate("appointment", ["date", "appointmentTime", "serviceType"])

            res.send({
                result: "Done",
                data: finalData
            })
        } else {
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found"
            })
        }
    } catch (error) {
        console.log(error)

        let errorMessage = {}
        if (error.errors?.diagnosis) errorMessage.diagnosis = error.errors.diagnosis.message
        if (error.errors?.medicines) errorMessage.medicines = error.errors.medicines.message
        if (error.errors?.status) errorMessage.status = error.errors.status.message
        if (error.errors?.followUpDate) errorMessage.followUpDate = error.errors.followUpDate.message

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
        let data = await Prescription.findOne({ _id: req.params._id })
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
    getByPatient: getByPatient,
    getByDoctor: getByDoctor,
    updateRecord: updateRecord,
    deleteRecord: deleteRecord,
}