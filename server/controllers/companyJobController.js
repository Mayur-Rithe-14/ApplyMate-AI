import Company from "../models/Company.js";
import Job from "../models/Job.js";

// @desc    Submit a job for admin approval
// @route   POST /api/company/jobs
// @access  Company

export const submitCompanyJob = async (req, res, next) => {
  try {
    // Find the company profile linked to the logged-in user
    const company = await Company.findOne({
      user: req.user._id,
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found",
      });
    }

    // Check company account status
    if (!company.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your company account is inactive",
      });
    }

    // Only approved companies can submit jobs
    if (company.verificationStatus !== "approved") {
      return res.status(403).json({
        success: false,
        message: "Your company must be approved before submitting jobs",
      });
    }

    const {
      title,
      description,
      responsibilities,
      requirements,
      skills,
      industry,
      employmentType,
      workMode,
      location,
      salary,
      experience,
      applicationUrl,
      applicationDeadline,
    } = req.body;

    // Basic validation
    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Job title and description are required",
      });
    }

    // Create job with trusted company and approval details
    const job = await Job.create({
      title,
      company: company.companyName,
      companyId: company._id,

      description,
      responsibilities,
      requirements,
      skills,
      industry,
      employmentType,
      workMode,
      location,
      salary,
      experience,
      applicationUrl,
      applicationDeadline,

      createdBy: req.user._id,
      source: "Company",
      status: "Draft",
      approvalStatus: "pending",
      rejectionReason: "",
    });

    return res.status(201).json({
      success: true,
      message: "Job submitted successfully. It is awaiting admin approval.",
      job,
    });
  } catch (error) {
    next(error);
  }
};
