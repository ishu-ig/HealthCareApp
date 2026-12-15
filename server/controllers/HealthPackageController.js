const HealthPackage = require("../models/HealthPackage");
const { deleteFromCloudinary } = require("../cloudinaryMethods");

// Helper to safely parse stringified JSON or return object
function parseJsonField(val) {
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch (e) {
      return val;
    }
  }
  return val;
}

// Helper to clean body payload
function sanitizePayload(body) {
  const payload = { ...body };

  if (payload.tests) payload.tests = parseJsonField(payload.tests);
  if (payload.includedServices) payload.includedServices = parseJsonField(payload.includedServices);
  if (payload.excludedServices) payload.excludedServices = parseJsonField(payload.excludedServices);
  if (payload.suitableFor) payload.suitableFor = parseJsonField(payload.suitableFor);
  if (payload.ageGroup) payload.ageGroup = parseJsonField(payload.ageGroup);
  if (payload.doctorConsultation) payload.doctorConsultation = parseJsonField(payload.doctorConsultation);
  if (payload.pricing) payload.pricing = parseJsonField(payload.pricing);
  if (payload.tags) payload.tags = parseJsonField(payload.tags);

  // String boolean / number conversions if coming from FormData
  if (typeof payload.fastingRequired === "string") {
    payload.fastingRequired = payload.fastingRequired === "true";
  }
  if (typeof payload.homeCollection === "string") {
    payload.homeCollection = payload.homeCollection === "true";
  }
  if (typeof payload.isFeatured === "string") {
    payload.isFeatured = payload.isFeatured === "true";
  }
  if (typeof payload.isActive === "string") {
    payload.isActive = payload.isActive === "true";
  }

  // Calculate discount percentage if pricing provided
  if (payload.pricing) {
    const orig = Number(payload.pricing.originalPrice) || 0;
    const sell = Number(payload.pricing.sellingPrice) || 0;
    if (orig > 0 && sell >= 0) {
      payload.pricing.originalPrice = orig;
      payload.pricing.sellingPrice = sell;
      payload.pricing.discountPercentage = Math.max(0, Math.round(((orig - sell) / orig) * 100));
    }
  }

  return payload;
}

async function createRecord(req, res) {
  try {
    const sanitized = sanitizePayload(req.body);
    const data = new HealthPackage(sanitized);

    const uploadedFile = req.file || req.files?.image?.[0] || req.files?.pic?.[0];
    if (uploadedFile) {
      data.image = uploadedFile.path;
    }

    await data.save();

    const finalData = await HealthPackage.findById(data._id)
      .populate("lab", ["name", "address", "city", "phone", "pic"])
      .populate("doctorConsultation.doctor", ["name", "specialization", "profilePic", "experience"]);

    res.status(201).send({ result: "Done", data: finalData });
  } catch (error) {
    const uploadedFile = req.file || req.files?.image?.[0] || req.files?.pic?.[0];
    if (uploadedFile?.path) {
      await deleteFromCloudinary(uploadedFile.path);
    }

    let errorMessage = {};
    if (error.code === 11000) {
      errorMessage.slug = "Health package with this name or slug already exists";
    }
    if (error.errors) {
      for (const key in error.errors) {
        errorMessage[key] = error.errors[key].message;
      }
    }

    if (Object.keys(errorMessage).length === 0) {
      res.status(500).send({ result: "Fail", reason: error.message || "Internal Server Error" });
    } else {
      res.status(400).send({ result: "Fail", reason: errorMessage });
    }
  }
}

async function getRecord(req, res) {
  try {
    const filter = {};

    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.isFeatured !== undefined) {
      filter.isFeatured = req.query.isFeatured === "true";
    }
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === "true";
    }
    if (req.query.gender && req.query.gender !== "All") {
      filter.gender = { $in: [req.query.gender, "All"] };
    }
    if (req.query.lab) {
      filter.lab = req.query.lab;
    }
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, "i");
      filter.$or = [
        { name: searchRegex },
        { shortDescription: searchRegex },
        { category: searchRegex },
        { tags: searchRegex }
      ];
    }

    const data = await HealthPackage.find(filter)
      .sort({ isFeatured: -1, _id: -1 })
      .populate("lab", ["name", "address", "city", "phone", "pic"])
      .populate("doctorConsultation.doctor", ["name", "specialization", "profilePic", "experience"]);

    res.send({ result: "Done", count: data.length, data: data });
  } catch (error) {
    console.error("Error in HealthPackage getRecord:", error);
    res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
  }
}

async function getSingleRecord(req, res) {
  try {
    const idOrSlug = req.params._id;
    let query = {};

    if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
      query = { _id: idOrSlug };
    } else {
      query = { slug: idOrSlug.toLowerCase() };
    }

    const data = await HealthPackage.findOne(query)
      .populate("lab", ["name", "address", "city", "phone", "pic"])
      .populate("doctorConsultation.doctor", ["name", "specialization", "profilePic", "experience"]);

    if (data) {
      res.send({ result: "Done", data: data });
    } else {
      res.status(404).send({ result: "Fail", reason: "Health Package Not Found" });
    }
  } catch (error) {
    console.error("Error in HealthPackage getSingleRecord:", error);
    res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
  }
}

async function updaterecord(req, res) {
  try {
    const data = await HealthPackage.findById(req.params._id);
    if (!data) {
      if (req.file?.path) await deleteFromCloudinary(req.file.path);
      return res.status(404).send({ result: "Fail", reason: "Health Package Not Found" });
    }

    const sanitized = sanitizePayload(req.body);

    // Update fields
    if (sanitized.name !== undefined) data.name = sanitized.name;
    if (sanitized.slug !== undefined) data.slug = sanitized.slug;
    if (sanitized.category !== undefined) data.category = sanitized.category;
    if (sanitized.shortDescription !== undefined) data.shortDescription = sanitized.shortDescription;
    if (sanitized.description !== undefined) data.description = sanitized.description;
    if (sanitized.tests !== undefined) data.tests = sanitized.tests;
    if (sanitized.includedServices !== undefined) data.includedServices = sanitized.includedServices;
    if (sanitized.excludedServices !== undefined) data.excludedServices = sanitized.excludedServices;
    if (sanitized.suitableFor !== undefined) data.suitableFor = sanitized.suitableFor;
    if (sanitized.ageGroup !== undefined) data.ageGroup = sanitized.ageGroup;
    if (sanitized.gender !== undefined) data.gender = sanitized.gender;
    if (sanitized.fastingRequired !== undefined) data.fastingRequired = sanitized.fastingRequired;
    if (sanitized.fastingHours !== undefined) data.fastingHours = sanitized.fastingHours;
    if (sanitized.reportTime !== undefined) data.reportTime = sanitized.reportTime;
    if (sanitized.homeCollection !== undefined) data.homeCollection = sanitized.homeCollection;
    if (sanitized.lab !== undefined) data.lab = sanitized.lab || null;
    if (sanitized.doctorConsultation !== undefined) data.doctorConsultation = sanitized.doctorConsultation;
    if (sanitized.pricing !== undefined) data.pricing = sanitized.pricing;
    if (sanitized.validity !== undefined) data.validity = sanitized.validity;
    if (sanitized.bookingLimit !== undefined) data.bookingLimit = sanitized.bookingLimit;
    if (sanitized.isFeatured !== undefined) data.isFeatured = sanitized.isFeatured;
    if (sanitized.isActive !== undefined) data.isActive = sanitized.isActive;
    if (sanitized.tags !== undefined) data.tags = sanitized.tags;

    // Handle new image upload
    const uploadedFile = req.file || req.files?.image?.[0] || req.files?.pic?.[0];
    if (uploadedFile) {
      const oldImage = data.image;
      data.image = uploadedFile.path;
      await data.save();
      if (oldImage) {
        await deleteFromCloudinary(oldImage);
      }
    } else {
      await data.save();
    }

    const finalData = await HealthPackage.findById(data._id)
      .populate("lab", ["name", "address", "city", "phone", "pic"])
      .populate("doctorConsultation.doctor", ["name", "specialization", "profilePic", "experience"]);

    res.send({ result: "Done", data: finalData });
  } catch (error) {
    const uploadedFile = req.file || req.files?.image?.[0] || req.files?.pic?.[0];
    if (uploadedFile?.path) {
      await deleteFromCloudinary(uploadedFile.path);
    }
    console.error("Error in HealthPackage updateRecord:", error);

    let errorMessage = {};
    if (error.code === 11000) {
      errorMessage.slug = "Health package with this name or slug already exists";
    }
    if (error.errors) {
      for (const key in error.errors) {
        errorMessage[key] = error.errors[key].message;
      }
    }

    if (Object.keys(errorMessage).length === 0) {
      res.status(500).send({ result: "Fail", reason: error.message || "Internal Server Error" });
    } else {
      res.status(400).send({ result: "Fail", reason: errorMessage });
    }
  }
}

async function deleteRecord(req, res) {
  try {
    const data = await HealthPackage.findById(req.params._id);
    if (!data) {
      return res.status(404).send({ result: "Fail", reason: "Health Package Not Found" });
    }

    if (data.image) {
      await deleteFromCloudinary(data.image);
    }

    await HealthPackage.findByIdAndDelete(req.params._id);
    res.send({ result: "Done", reason: "Health Package Deleted Successfully" });
  } catch (error) {
    console.error("Error in HealthPackage deleteRecord:", error);
    res.status(500).send({ result: "Fail", reason: "Internal Server Error" });
  }
}

module.exports = {
  createRecord,
  getRecord,
  getSingleRecord,
  updaterecord,
  deleteRecord,
};
