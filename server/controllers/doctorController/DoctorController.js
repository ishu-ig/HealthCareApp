const Doctor = require("../../models/doctorModel/Doctor");
const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");

const {
    login, forgetPassword1, forgetPassword2, forgetPassword3, checkEmail,
} = require("../../Login_ForgetPassword");

const schema = require("../../Password");
const { deleteFromCloudinary } = require("../../cloudinaryMethods");

/* ---------------- Constants ---------------- */

// Required documents come from the model; two optional ones are added here
const DOC_KEYS = [...Doctor.REQUIRED_DOCS, "additionalQualification", "experienceCertificate"];
const VALID_MODES = ["Offline", "Online Video", "Chat And Audio call"];

/* ---------------- Nodemailer ---------------- */

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

async function sendDoctorCredentialsEmail(doctor, plainPassword) {
    await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: doctor.email,
        subject: "Your Profile Account As Doctor Has Been Created",
        html: `
            <p>Dear Dr. ${doctor.name || ""},</p>
            <p>Your account has been created successfully. Here are your login credentials:</p>
            <ul>
                <li><strong>Email:</strong> ${doctor.email}</li>
                <li><strong>Password:</strong> ${plainPassword}</li>
            </ul>
            <p>Please log in and change your password as soon as possible for security reasons.</p>
        `,
    });
}

/* ---------------- Helpers ---------------- */

// Deletes files without ever throwing, so cleanup never hides the real error
async function safeDelete(paths) {
    for (const p of [].concat(paths || []).filter(Boolean)) {
        try {
            await deleteFromCloudinary(p);
        } catch (err) {
            console.log("Cloudinary cleanup error:", err);
        }
    }
}

// Every file uploaded in this request (for cleanup if it fails)
const uploadedPaths = (files) =>
    Object.values(files || {}).flat().map((f) => f.path).filter(Boolean);

const isBlankRef = (v) =>
    v === undefined || v === null || v === "" || v === "undefined" || v === "null";

const numOrNull = (v) => (v === "" || v == null ? null : Number(v));

// Parses, validates and casts consultation types: returns { value } or { error }
function parseConsultation(raw) {
    let list = raw;
    if (typeof list === "string") {
        try { list = JSON.parse(list); } catch { return { error: "Invalid consultation data." }; }
    }
    if (!Array.isArray(list)) return { error: "Invalid consultation data." };

    const seen = new Set();
    const value = [];
    for (const c of list) {
        const fees = Number(c.fees);
        const avgDuration = Number(c.avgDuration);

        if (!VALID_MODES.includes(c.mode) || seen.has(c.mode))
            return { error: "Invalid or duplicate consultation type." };
        if (c.fees === "" || c.fees == null || !(fees >= 0))
            return { error: `Enter a valid fee for ${c.mode}.` };
        if (!(avgDuration >= 5 && avgDuration <= 180))
            return { error: `Average time for ${c.mode} must be between 5 and 180 minutes.` };

        seen.add(c.mode);
        value.push({ mode: c.mode, fees, avgDuration });
    }
    return { value };
}

// Puts each uploaded file into its document slot (status resets to Pending).
// Returns the old file URLs that were replaced, to delete after a successful save.
function applyDocs(data, files = {}) {
    const docs = data.verification.documents;
    const replaced = [];

    DOC_KEYS.forEach((key) => {
        const file = files[key]?.[0];
        if (!file) return;
        if (docs[key]?.url) replaced.push(docs[key].url);
        docs[key] = { url: file.path, status: "Pending", remarks: "" };
    });

    return replaced;
}

// Registration number / council: if they change, the registration certificate
// goes back to review, because the admin approved it against the old numbers.
function applyRegistration(data, body) {
    const v = data.verification;
    const reg = body.registrationNumber?.trim();
    const council = body.medicalCouncil?.trim();

    const changed =
        (reg !== undefined && reg !== v.registrationNumber) ||
        (council !== undefined && council !== v.medicalCouncil);

    if (reg !== undefined) v.registrationNumber = reg;
    if (council !== undefined) v.medicalCouncil = council;

    const cert = v.documents.registrationCertificate;
    if (changed && cert?.url) {
        v.documents.registrationCertificate = { url: cert.url, status: "Pending", remarks: "" };
    }
}

function sendError(res, error) {
    const reason = {};
    if (error.keyValue?.email) reason.email = "A Doctor with this Email Address Already Exists.";
    [
        "pic", "email", "phone", "password", "specialization", "hospital", "bio",
        "consultationType", "qualification", "address", "state", "city", "pincode", "experience",
    ].forEach((k) => {
        if (error.errors?.[k]) reason[k] = error.errors[k].message;
    });

    if (Object.keys(reason).length === 0)
        return res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
    return res.status(400).send({ result: "Fail", reason });
}

// Final read used by create and update: no password, with verification
const readFull = (id) =>
    Doctor.findById(id)
        .select("-password +verification")
        .populate("specialization", ["name"])
        .populate("hospital", ["name"]);

/* ---------------- Create ---------------- */

async function createRecord(req, res) {
    const newPaths = uploadedPaths(req.files);

    try {
        if (!req.body || typeof req.body.password !== "string") {
            await safeDelete(newPaths);
            return res.status(400).send({ result: "Fail", reason: "Password is required" });
        }

        const validationErrors = schema.validate(req.body.password, { list: true });
        if (validationErrors.length > 0) {
            await safeDelete(newPaths);
            const errorMessages = validationErrors.map((error) => {
                switch (error) {
                    case "min": return "Password must be at least 8 characters long.";
                    case "max": return "Password must not exceed 100 characters.";
                    case "uppercase": return "Password must contain at least one uppercase letter.";
                    case "lowercase": return "Password must contain at least one lowercase letter.";
                    case "digits": return "Password must contain at least one digit.";
                    case "symbols": return "Password must contain at least one special character.";
                    case "spaces": return "Password should not contain spaces.";
                    case "oneOf": return "This password is too common. Please choose another one.";
                    default: return "Invalid password.";
                }
            });
            return res.status(400).send({ result: "Fail", reason: errorMessages });
        }

        const plainPassword = req.body.password;
        const hash = await bcrypt.hash(plainPassword, 12);

        // Never trust client-supplied verification state (stops self-approval)
        const body = { ...req.body };
        delete body.verification;
        delete body.verified;
        delete body.consultationType;

        const data = new Doctor(body);
        data.password = hash;

        if (req.body.consultationType !== undefined) {
            const parsed = parseConsultation(req.body.consultationType);
            if (parsed.error) {
                await safeDelete(newPaths);
                return res.status(400).send({ result: "Fail", reason: { consultationType: parsed.error } });
            }
            data.consultationType = parsed.value;
        }

        const pic = req.files?.pic?.[0];
        if (pic) data.pic = pic.path;

        applyDocs(data, req.files);
        applyRegistration(data, req.body);

        await data.save(); // the model's pre-save hook sets `verified`

        const finalData = await readFull(data._id);

        let emailSent = true;
        try {
            await sendDoctorCredentialsEmail(finalData, plainPassword);
        } catch (mailError) {
            console.log("Failed to send doctor credentials email:", mailError);
            emailSent = false;
        }

        res.send({ result: "Done", data: finalData, emailSent });
    } catch (error) {
        console.log("Create Doctor Error:", error);
        await safeDelete(newPaths);
        sendError(res, error);
    }
}

/* ---------------- Read ---------------- */

// List: never includes the password or verification.
// ?verified=true  -> only verified, active doctors (patient app)
// ?verified=false -> doctors still waiting or incomplete (admin queue)
async function getRecord(req, res) {
    try {
        const filter = {};
        if (req.query.verified === "true") {
            filter.verified = true;
            filter.active = true;
        } else if (req.query.verified === "false") {
            filter.verified = false;
        }

        const data = await Doctor.find(filter)
            .select("-password")
            .sort({ _id: -1 })
            .populate("specialization", ["name"])
            .populate("hospital", ["name"]);

        res.send({ result: "Done", count: data.length, data });
    } catch (error) {
        console.log("Get Doctors Error:", error);
        res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
    }
}

// Single record: includes verification, so allow only the owner or an admin
// on this route in your auth middleware.
async function getSingleRecord(req, res) {
    try {
        const data = await readFull(req.params._id);

        if (!data) {
            return res.status(404).send({ result: "Fail", reason: "Record Not Found" });
        }
        res.send({ result: "Done", data });
    } catch (error) {
        console.log("Get Single Doctor Error:", error);
        res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
    }
}

/* ---------------- Update ---------------- */

async function updateRecord(req, res) {
    const newPaths = uploadedPaths(req.files);

    try {
        const data = await Doctor.findById(req.params._id).select("+verification");

        if (!data) {
            await safeDelete(newPaths);
            return res.status(404).send({ result: "Fail", reason: "Record Not Found" });
        }

        const oldPic = data.pic;

        // Basic details
        data.name = req.body.name ?? data.name;
        data.email = req.body.email ?? data.email;
        data.phone = req.body.phone ?? data.phone;
        data.dob = req.body.dob ?? data.dob;

        data.specialization = isBlankRef(req.body.specialization) ? data.specialization : req.body.specialization;
        data.hospital = isBlankRef(req.body.hospital) ? data.hospital : req.body.hospital;

        data.bio = req.body.bio ?? data.bio;
        data.qualification = req.body.qualification ?? data.qualification;
        data.address = req.body.address ?? data.address;
        data.city = req.body.city ?? data.city;
        data.state = req.body.state ?? data.state;
        data.active = req.body.active ?? data.active;

        if (req.body.experience !== undefined) data.experience = numOrNull(req.body.experience);
        if (req.body.pincode !== undefined) data.pincode = numOrNull(req.body.pincode);

        // Consultation types (fees + average duration)
        if (req.body.consultationType !== undefined) {
            const parsed = parseConsultation(req.body.consultationType);
            if (parsed.error) {
                await safeDelete(newPaths);
                return res.status(400).send({ result: "Fail", reason: { consultationType: parsed.error } });
            }
            data.consultationType = parsed.value;
        }

        // Profile picture
        const pic = req.files?.pic?.[0];
        if (pic) data.pic = pic.path;

        // Verification documents and registration details
        const replaced = applyDocs(data, req.files);
        applyRegistration(data, req.body);

        await data.save({ validateModifiedOnly: true }); // hook updates `verified`

        // Saved: now remove the files that were replaced
        if (pic && oldPic && oldPic !== data.pic) await safeDelete(oldPic);
        await safeDelete(replaced);

        res.send({ result: "Done", data: await readFull(data._id) });
    } catch (error) {
        console.log("Update Doctor Error:", error);
        // Update failed: delete only the files uploaded in this request
        await safeDelete(newPaths);
        sendError(res, error);
    }
}

/* ---------------- Admin: approve / reject one document ---------------- */

// PUT /:_id/verification/:key
// body: { status: "Approved" | "Rejected", remarks }
// Protect this route with admin-only middleware.
async function verifyDocument(req, res) {
    try {
        const { key } = req.params;
        const { status, remarks } = req.body;

        if (!DOC_KEYS.includes(key))
            return res.status(400).send({ result: "Fail", reason: "Unknown document" });
        if (!["Approved", "Rejected"].includes(status))
            return res.status(400).send({ result: "Fail", reason: "Invalid status" });
        if (status === "Rejected" && !String(remarks || "").trim())
            return res.status(400).send({ result: "Fail", reason: "A reason is required when rejecting." });

        const data = await Doctor.findById(req.params._id).select("+verification");
        if (!data)
            return res.status(404).send({ result: "Fail", reason: "Record Not Found" });

        const slot = data.verification.documents[key];
        if (!slot?.url)
            return res.status(404).send({ result: "Fail", reason: "Document not uploaded" });

        slot.status = status;
        slot.remarks = status === "Rejected" ? String(remarks).trim() : "";

        await data.save({ validateModifiedOnly: true }); // hook updates `verified`

        res.send({
            result: "Done",
            verificationStatus: data.verificationStatus,
            verified: data.verified,
            document: { key, status: slot.status, remarks: slot.remarks },
        });
    } catch (error) {
        console.log("Verify Document Error:", error);
        res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
    }
}

/* ---------------- Delete ---------------- */

async function deleteRecord(req, res) {
    try {
        const data = await Doctor.findById(req.params._id).select("+verification");
        if (!data) {
            return res.status(404).send({ result: "Fail", reason: "Record Not Found" });
        }

        const docs = data.verification?.documents || {};
        await safeDelete([data.pic, ...DOC_KEYS.map((k) => docs[k]?.url)]);
        await data.deleteOne();

        res.send({ result: "Done", data: { _id: data._id, name: data.name } });
    } catch (error) {
        console.log("Delete Doctor Error:", error);
        res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
    }
}

/* ---------------- Exports ---------------- */

module.exports = {
    createRecord,
    getRecord,
    getSingleRecord,
    updateRecord,
    verifyDocument,
    deleteRecord,
    checkEmail: checkEmail(Doctor),
    login: login(Doctor, { getSecretKey: () => process.env.JWT_SECRET_KEY_ADMIN }),
    forgetPassword1: forgetPassword1(Doctor),
    forgetPassword2: forgetPassword2(Doctor),
    forgetPassword3: forgetPassword3(Doctor),
};