const MedicineCart = require("../../models/medicineModel/MedicineCart");
const Medicine = require("../../models/medicineModel/Medicine");

const MEDICINE_POPULATE = {
    path: "medicine",
    select: "name medicineCategory manufacturer basePrice discount finalPrice description pic stock stockQuantity expireDate active",
    populate: [
        {
            path: "medicineCategory",
            select: "-_id name",
        },
        {
            path: "manufacturer",
            select: "-_id name",
        },
    ],
    options: {
        slice: {
            pic: 1,
        },
    },
};

function populateCartQuery(query) {
    return query.populate("user", ["name", "username"]).populate(MEDICINE_POPULATE);
}

async function createRecord(req, res) {
    try {
        const { user, medicine: medicineId } = req.body;
        const requestedQty = Math.max(1, Number(req.body.qty) || 1);

        const med = await Medicine.findById(medicineId);
        if (!med || med.active === false) {
            return res.status(404).send({
                result: "Fail",
                reason: "Medicine not found or unavailable",
            });
        }

        if (!med.stock || Number(med.stockQuantity) <= 0) {
            return res.status(400).send({
                result: "Fail",
                reason: `${med.name} is currently out of stock`,
            });
        }

        const existing = await MedicineCart.findOne({ user, medicine: medicineId });
        if (existing) {
            const newQty = existing.qty + requestedQty;
            if (newQty > med.stockQuantity) {
                return res.status(400).send({
                    result: "Fail",
                    reason: `Only ${med.stockQuantity} unit(s) of ${med.name} available in stock`,
                });
            }
            existing.qty = newQty;
            existing.total = Number(med.finalPrice) * newQty;
            await existing.save();

            const finalData = await populateCartQuery(MedicineCart.findOne({ _id: existing._id }));
            return res.send({
                result: "Done",
                data: finalData,
            });
        }

        if (requestedQty > med.stockQuantity) {
            return res.status(400).send({
                result: "Fail",
                reason: `Only ${med.stockQuantity} unit(s) of ${med.name} available in stock`,
            });
        }

        const data = new MedicineCart({
            user,
            medicine: medicineId,
            qty: requestedQty,
            total: Number(med.finalPrice) * requestedQty,
        });
        await data.save();

        const finalData = await populateCartQuery(MedicineCart.findOne({ _id: data._id }));
        res.send({
            result: "Done",
            data: finalData,
        });
    } catch (error) {
        let errorMessage = {};

        if (error.errors?.user) errorMessage.user = error.errors.user.message;
        if (error.errors?.medicine) errorMessage.medicine = error.errors.medicine.message;
        if (error.errors?.qty) errorMessage.qty = error.errors.qty.message;
        if (error.errors?.total) errorMessage.total = error.errors.total.message;

        if (Object.keys(errorMessage).length === 0) {
            res.status(500).send({
                result: "Fail",
                reason: "Internal Server Error",
            });
        } else {
            res.status(400).send({
                result: "Fail",
                reason: errorMessage,
            });
        }
    }
}

async function getRecord(req, res) {
    try {
        const data = await populateCartQuery(
            MedicineCart.find({ user: req.params.userid }).sort({ _id: -1 })
        );

        res.send({
            result: "Done",
            count: data.length,
            data: data || [],
        });
    } catch (error) {
        console.log(error);
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error",
        });
    }
}

async function getSingleRecord(req, res) {
    try {
        const data = await populateCartQuery(MedicineCart.findOne({ _id: req.params._id }));

        if (data) {
            res.send({
                result: "Done",
                data,
            });
        } else {
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found",
            });
        }
    } catch (error) {
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error",
        });
    }
}

async function updateRecord(req, res) {
    try {
        const data = await MedicineCart.findOne({ _id: req.params._id });
        if (!data) {
            return res.status(404).send({
                result: "Fail",
                reason: "Record Not Found",
            });
        }

        const nextQty = Math.max(1, Number(req.body.qty ?? data.qty) || 1);
        const med = await Medicine.findById(data.medicine);

        if (med) {
            if (!med.stock || Number(med.stockQuantity) <= 0) {
                return res.status(400).send({
                    result: "Fail",
                    reason: `${med.name} is currently out of stock`,
                });
            }
            if (nextQty > med.stockQuantity) {
                return res.status(400).send({
                    result: "Fail",
                    reason: `Only ${med.stockQuantity} unit(s) available in stock`,
                });
            }
            data.qty = nextQty;
            data.total = Number(med.finalPrice) * nextQty;
        } else {
            data.qty = nextQty;
            data.total = req.body.total ?? data.total;
        }

        await data.save();

        const finalData = await populateCartQuery(MedicineCart.findOne({ _id: data._id }));
        res.send({
            result: "Done",
            data: finalData,
        });
    } catch (error) {
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error",
        });
    }
}

async function deleteRecord(req, res) {
    try {
        const data = await MedicineCart.findOne({ _id: req.params._id });

        if (data) {
            await data.deleteOne();
            res.send({
                result: "Done",
                data,
            });
        } else {
            res.status(404).send({
                result: "Fail",
                reason: "Record Not Found",
            });
        }
    } catch (error) {
        res.status(500).send({
            result: "Fail",
            reason: "Internal Server Error",
        });
    }
}

module.exports = {
    createRecord,
    getRecord,
    getSingleRecord,
    updateRecord,
    deleteRecord,
};
