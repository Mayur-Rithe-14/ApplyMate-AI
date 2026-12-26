import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    // Job seeker who applied
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Job applied for
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    // Company receiving the application
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },

    // Resume used during application
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
    },

    // Resume snapshot at application time
    resumeSnapshot: {
      originalName: {
        type: String,
        required: true,
      },
      skills: {
        type: [String],
        default: [],
      },
      extractedText: {
        type: String,
        required: true,
      },
    },

    // Application status
    status: {
      type: String,
      enum: [
        "Applied",
        "Under Review",
        "Shortlisted",
        "Interview",
        "Selected",
        "Rejected",
        "Withdrawn",
      ],
      default: "Applied",
    },

    // Optional cover letter
    coverLetter: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    // Company feedback
    feedback: {
      type: String,
      trim: true,
      default: "",
    },

    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate applications for the same job
applicationSchema.index(
  {
    applicant: 1,
    job: 1,
  },
  {
    unique: true,
  },
);

const Application = mongoose.model("Application", applicationSchema);

export default Application;
