import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
    },

    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
    },

    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      default: null,
    },

    approvalStatus: {
      type: String,
      enum: ["not_required", "pending", "approved", "rejected"],
      default: "not_required",
    },

    rejectionReason: {
      type: String,
      default: "",
    },

    companyLogo: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      required: [true, "Job description is required"],
    },

    responsibilities: [
      {
        type: String,
        trim: true,
      },
    ],

    requirements: [
      {
        type: String,
        trim: true,
      },
    ],

    skills: [
      {
        type: String,
        trim: true,
      },
    ],

    industry: {
      type: String,
      default: "Other",
      trim: true,
    },

    employmentType: {
      type: String,
      enum: ["Full-time", "Part-time", "Internship", "Contract"],
      default: "Full-time",
    },

    workMode: {
      type: String,
      enum: ["Remote", "Hybrid", "Onsite"],
      default: "Onsite",
    },

    location: {
      city: {
        type: String,
        default: "",
      },

      state: {
        type: String,
        default: "",
      },

      country: {
        type: String,
        default: "India",
      },
    },

    salary: {
      min: {
        type: Number,
        default: 0,
      },

      max: {
        type: Number,
        default: 0,
      },

      currency: {
        type: String,
        default: "INR",
      },

      period: {
        type: String,
        enum: ["Monthly", "Yearly", "Hourly"],
        default: "Monthly",
      },
    },

    experience: {
      min: {
        type: Number,
        default: 0,
      },

      max: {
        type: Number,
        default: 0,
      },
    },

    applicationUrl: {
      type: String,
      default: "",
    },

    applicationDeadline: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["Draft", "Published", "Closed"],
      default: "Draft",
    },

    source: {
      type: String,
      enum: ["Admin", "Company", "External API"],
      default: "Admin",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Search indexes
jobSchema.index({
  title: "text",
  company: "text",
  description: "text",
  skills: "text",
});

jobSchema.index({
  status: 1,
  employmentType: 1,
  workMode: 1,
});

jobSchema.index({
  createdAt: -1,
});

const Job = mongoose.model("Job", jobSchema);

export default Job;
