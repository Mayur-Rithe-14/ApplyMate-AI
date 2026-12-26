import Application from "../models/Application.js";
import Job from "../models/Job.js";
import Company from "../models/Company.js";
import Resume from "../models/Resume.js";

// ========================================
// APPLY FOR A JOB
// ========================================

export const applyForJob = async (req, res) => {
  try {
    const {jobId, coverLetter = ""} = req.body;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        message: "Job ID is required",
      });
    }

    if (coverLetter.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Cover letter cannot exceed 5000 characters",
      });
    }

    const job = await Job.findOne({
      _id: jobId,
      status: "Published",
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Published job not found",
      });
    }

    // Check application deadline
    if (
      job.applicationDeadline &&
      new Date(job.applicationDeadline) < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Application deadline has passed",
      });
    }

    // Internal applications require a company
    if (!job.companyId) {
      return res.status(400).json({
        success: false,
        message: "This job does not support internal applications",
      });
    }

    // Verify company
    const company = await Company.findOne({
      _id: job.companyId,
      verificationStatus: "approved",
      isActive: true,
    });

    if (!company) {
      return res.status(400).json({
        success: false,
        message: "Company is not currently available",
      });
    }

    // Check user's resume
    const resume = await Resume.findOne({
      user: req.user._id,
    });

    if (!resume) {
      return res.status(400).json({
        success: false,
        message: "Please upload your resume before applying",
      });
    }

    // Prevent duplicate applications
    const existingApplication = await Application.findOne({
      applicant: req.user._id,
      job: jobId,
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    const application = await Application.create({
      applicant: req.user._id,
      job: job._id,
      company: company._id,
      resume: resume._id,

      resumeSnapshot: {
        originalName: resume.originalName,
        skills: resume.skills,
        extractedText: resume.extractedText,
      },

      coverLetter: coverLetter.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Job application submitted successfully",
      application,
    });
  } catch (error) {
    // Handle duplicate application index
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    console.error("Apply For Job Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit job application",
    });
  }
};

// ========================================
// GET JOB SEEKER APPLICATIONS
// ========================================

export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      applicant: req.user._id,
    })
      .populate(
        "job",
        "title company location employmentType workMode salary status",
      )
      .populate("company", "companyName website")
      .sort({appliedAt: -1});

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get My Applications Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your applications",
    });
  }
};

// ========================================
// GET COMPANY APPLICATIONS
// ========================================

export const getCompanyApplications = async (req, res) => {
  try {
    const company = await Company.findOne({
      user: req.user._id,
      verificationStatus: "approved",
      isActive: true,
    });

    if (!company) {
      return res.status(403).json({
        success: false,
        message: "Approved company account not found",
      });
    }

    const applications = await Application.find({
      company: company._id,
    })
      .populate("applicant", "name email")
      .populate("job", "title location employmentType")
      .populate("resume", "originalName skills")
      .sort({appliedAt: -1});

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get Company Applications Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch company applications",
    });
  }
};

// ========================================
// UPDATE APPLICATION STATUS
// ========================================

export const updateApplicationStatus = async (req, res) => {
  try {
    const {status, feedback = ""} = req.body;
    const {applicationId} = req.params;

    const allowedStatuses = [
      "Under Review",
      "Shortlisted",
      "Interview",
      "Selected",
      "Rejected",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
      });
    }

    const company = await Company.findOne({
      user: req.user._id,
      verificationStatus: "approved",
      isActive: true,
    });

    if (!company) {
      return res.status(403).json({
        success: false,
        message: "Approved company account not found",
      });
    }

    const application = await Application.findOne({
      _id: applicationId,
      company: company._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    if (application.status === "Withdrawn") {
      return res.status(400).json({
        success: false,
        message: "Withdrawn applications cannot be updated",
      });
    }

    if (feedback.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Feedback cannot exceed 2000 characters",
      });
    }

    application.status = status;
    application.feedback = feedback.trim();

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      application,
    });
  } catch (error) {
    console.error("Update Application Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update application status",
    });
  }
};

// ========================================
// WITHDRAW APPLICATION
// ========================================

export const withdrawApplication = async (req, res) => {
  try {
    const {applicationId} = req.params;

    const application = await Application.findOne({
      _id: applicationId,
      applicant: req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    if (["Selected", "Rejected", "Withdrawn"].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: "This application cannot be withdrawn",
      });
    }

    application.status = "Withdrawn";

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Application withdrawn successfully",
      application,
    });
  } catch (error) {
    console.error("Withdraw Application Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to withdraw application",
    });
  }
};
