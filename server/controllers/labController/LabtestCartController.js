const LabtestCart = require("../../models/labModel/LabtestCart");
const Labtest = require("../../models/labModel/Labtest");

const LABTEST_POPULATE = {
    path: "labtest",
    select: "name labtestCategory lab basePrice discount finalPrice description sampleRequired preperation reportTime pic active",
    populate: [
        {
            path: "labtestCategory",
            select: "-_id name",
        },
        {
            path: "lab",
            select: "-_id name",
        },
    ],
};

function populateLabCartQuery(query) {
    return query.populate("user", ["name", "username"]).populate(LABTEST_POPULATE);
}

async function createRecord(req, res) {
    try {
        const { user, labtest: labtestId } = req.body;

        const test = await Labtest.findById(labtestId);
        if (!test || test.active === false) {
            return res.status(404).send({
                result: "Fail",
                reason: "Lab test not found or unavailable",
            });
        }

        const existing = await LabtestCart.findOne({ user, labtest: labtestId });
        if (existing) {
            existing.total = Number(test.finalPrice);
            await existing.save();
            const finalData = await populateLabCartQuery(LabtestCart.findOne({ _id: existing._id }));
            return res.send({
                result: "Done",
                data: finalData,
            });
        }

        const data = new LabtestCart({
            user,
            labtest: labtestId,
            total: Number(test.finalPrice),
        });
        await data.save();

        const finalData = await populateLabCartQuery(LabtestCart.findOne({ _id: data._id }));
        res.send({
            result: "Done",
            data: finalData,
        });
    } catch (error) {
        let errorMessage = {};

        if (error.errors?.user) errorMessage.user = error.errors.user.message;
        if (error.errors?.labtest) errorMessage.labtest = error.errors.labtest.message;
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
        const data = await populateLabCartQuery(
            LabtestCart.find({ user: req.params.userid }).sort({ _id: -1 })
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
        const data = await populateLabCartQuery(LabtestCart.findOne({ _id: req.params._id }));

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
        const data = await LabtestCart.findOne({ _id: req.params._id });
        if (!data) {
            return res.status(404).send({
                result: "Fail",
                reason: "Record Not Found",
            });
        }

        const test = await Labtest.findById(data.labtest);
        data.total = test ? Number(test.finalPrice) : (req.body.total ?? data.total);
        await data.save();

        const finalData = await populateLabCartQuery(LabtestCart.findOne({ _id: data._id }));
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
        const data = await LabtestCart.findOne({ _id: req.params._id });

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
