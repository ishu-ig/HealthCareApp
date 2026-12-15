const Blog = require("../models/Blog");
const { deleteFromCloudinary } = require("../cloudinaryMethods");

async function createRecord(req, res) {
  try {
    let data = new Blog(req.body);
    const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
    if (uploadedFile) {
      data.pic = uploadedFile.path;
    }
    await data.save();
    res.send({
      result: "Done",
      data: data,
    });
  } catch (error) {
    const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
    if (uploadedFile?.path) {
      await deleteFromCloudinary(uploadedFile.path);
    }

    let errorMessage = {};
    if (error.errors?.title) errorMessage.title = error.errors.title.message;
    if (error.errors?.pic) errorMessage.pic = error.errors.pic.message;
    if (error.errors?.shortDescription) errorMessage.shortDescription = error.errors.shortDescription.message;
    if (error.errors?.longDescription) errorMessage.longDescription = error.errors.longDescription.message;
    if (error.errors?.category) errorMessage.category = error.errors.category.message;

    if (Object.values(errorMessage).length === 0) {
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
    let data = await Blog.find().sort({ _id: -1 });
    res.send({
      result: "Done",
      count: data.length,
      data: data,
    });
  } catch (error) {
    res.status(500).send({
      result: "Fail",
      reason: "Internal Server Error",
    });
  }
}

async function getSingleRecord(req, res) {
  try {
    let data = await Blog.findOne({ _id: req.params._id });
    if (data) {
      res.send({
        result: "Done",
        data: data,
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
    let data = await Blog.findOne({ _id: req.params._id });
    if (data) {
      data.title = req.body.title ?? data.title;
      data.shortDescription = req.body.shortDescription ?? data.shortDescription;
      data.longDescription = req.body.longDescription ?? data.longDescription;
      data.category = req.body.category ?? data.category;
      data.tags = req.body.tags ?? data.tags;
      data.author = req.body.author ?? data.author;
      if (req.body.active !== undefined) data.active = req.body.active;

      const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
      if (uploadedFile) {
        let oldPic = data.pic;
        data.pic = uploadedFile.path;
        await data.save();
        if (oldPic) await deleteFromCloudinary(oldPic);
      } else {
        await data.save();
      }

      res.send({
        result: "Done",
        data: data,
      });
    } else {
      const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
      if (uploadedFile?.path) await deleteFromCloudinary(uploadedFile.path);
      res.status(404).send({
        result: "Fail",
        reason: "Record Not Found",
      });
    }
  } catch (error) {
    const uploadedFile = req.file || req.files?.pic?.[0] || req.files?.image?.[0];
    if (uploadedFile?.path) await deleteFromCloudinary(uploadedFile.path);

    res.status(500).send({
      result: "Fail",
      reason: "Internal Server Error",
    });
  }
}

async function deleteRecord(req, res) {
  try {
    let data = await Blog.findOne({ _id: req.params._id });
    if (data) {
      if (data.pic) {
        await deleteFromCloudinary(data.pic);
      }
      await data.deleteOne();
      res.send({
        result: "Done",
        data: data,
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
