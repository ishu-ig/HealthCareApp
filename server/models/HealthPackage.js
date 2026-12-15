const mongoose = require("mongoose");

const healthPackageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      unique: true,
      trim: true,
      lowercase: true,
    },

    category: {
      type: String,
      enum: [
        "Basic Health Checkup",
        "Full Body Checkup",
        "Executive Health",
        "Men Health",
        "Women Health",
        "Senior Citizen",
        "Diabetes Care",
        "Heart Health",
        "Thyroid Care",
        "Child Health",
        "Other",
      ],
      required: true,
    },

    shortDescription: {
      type: String,
      trim: true,
    },

    description: {
      type: String,
    },

    image: {
      type: String,
    },

    tests: [
      {
        name: {
          type: String,
          required: true,
        },

        description: {
          type: String,
        },

        category: {
          type: String,
        },

        preparationRequired: {
          type: Boolean,
          default: false,
        },

        preparationInstructions: {
          type: String,
        },
      },
    ],

    includedServices: [
      {
        type: String,
        trim: true,
      },
    ],

    excludedServices: [
      {
        type: String,
        trim: true,
      },
    ],

    suitableFor: [
      {
        type: String,
        trim: true,
      },
    ],

    ageGroup: {
      minAge: {
        type: Number,
      },

      maxAge: {
        type: Number,
      },
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "All"],
      default: "All",
    },

    fastingRequired: {
      type: Boolean,
      default: false,
    },

    fastingHours: {
      type: Number,
    },

    reportTime: {
      type: String,
    },

    homeCollection: {
      type: Boolean,
      default: false,
    },

    lab: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lab",
    },

    doctorConsultation: {
      available: {
        type: Boolean,
        default: false,
      },

      doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Doctor",
      },

      consultationType: {
        type: String,
        enum: ["Online", "Offline", "Both"],
      },
    },

    pricing: {
      originalPrice: {
        type: Number,
        required: true,
      },

      sellingPrice: {
        type: Number,
        required: true,
      },

      discountPercentage: {
        type: Number,
        default: 0,
      },
    },

    validity: {
      type: Number,
      default: 30,
    },

    bookingLimit: {
      type: Number,
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    totalBookings: {
      type: Number,
      default: 0,
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    reviewCount: {
      type: Number,
      default: 0,
    },

    tags: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to auto-generate slug if not provided
healthPackageSchema.pre("validate", function (next) {
  if (this.name && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .concat("-", Date.now().toString().slice(-4));
  }
  next();
});

module.exports = mongoose.model(
  "HealthPackage",
  healthPackageSchema
);
