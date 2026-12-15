const mongoose = require("mongoose");

const BannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Banner Title is Mandatory"],
    },
    link: {
      type: String,
      default: "",
    },
    pic: {
      type: String,
      required: [true, "Banner Image is Mandatory"],
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Banner = mongoose.model("Banner", BannerSchema);

module.exports = Banner;
