import mongoose from "mongoose";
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

// @desc    Get all jobs submitted by the logged-in company
// @route   GET /api/company/jobs
// @access  Company

export const getMyCompanyJobs = async (req, res, next) => {
  try {
    // Find the logged-in company's profile
    const company = await Company.findOne({
      user: req.user._id,
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found",
      });
    }

    // Find only jobs belonging to this company
    const jobs = await Job.find({
      companyId: company._id,
      source: "Company",
    }).sort({createdAt: -1});

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single job belonging to the logged-in company
// @route   GET /api/company/jobs/:id
// @access  Company

export const getMyCompanyJobById = async (req, res, next) => {
  try {
    const {id} = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const company = await Company.findOne({
      user: req.user._id,
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found",
      });
    }

    // Only find jobs belonging to this company
    const job = await Job.findOne({
      _id: id,
      companyId: company._id,
      source: "Company",
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you are not authorized to access it",
      });
    }

    return res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a job belonging to the logged-in company
// @route   PUT /api/company/jobs/:id
// @access  Company

export const updateMyCompanyJob = async (req, res, next) => {
  try {
    const {id} = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const company = await Company.findOne({
      user: req.user._id,
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found",
      });
    }

    // Find only this company's job
    const job = await Job.findOne({
      _id: id,
      companyId: company._id,
      source: "Company",
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you are not authorized to update it",
      });
    }

    // Only allow these fields to be updated
    const allowedFields = [
      "title",
      "description",
      "responsibilities",
      "requirements",
      "skills",
      "industry",
      "employmentType",
      "workMode",
      "location",
      "salary",
      "experience",
      "applicationUrl",
      "applicationDeadline",
    ];

    const updates = Object.keys(req.body).filter((field) =>
      allowedFields.includes(field),
    );

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    // Apply allowed changes only
    updates.forEach((field) => {
      job[field] = req.body[field];
    });

    if (!job.title || !job.description) {
      return res.status(400).json({
        success: false,
        message: "Job title and description are required",
      });
    }

    // Send the edited job back for admin approval
    job.approvalStatus = "pending";
    job.rejectionReason = "";
    job.status = "Draft";

    await job.save();

    return res.status(200).json({
      success: true,
      message: "Job updated successfully and sent for admin approval",
      job,
    });
  } catch (error) {
    next(error);
  }
};


 // @desc    Delete a job belonging to the logged-in company
// @route   DELETE /api/company/jobs/:id
// @access  Company

export const deleteMyCompanyJob = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const company = await Company.findOne({
      user: req.user._id,
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found",
      });
    }

    // Find only a job owned by this company
    const job = await Job.findOne({
      _id: id,
      companyId: company._id,
      source: "Company",
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you are not authorized to delete it",
      });
    }

    await job.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Company job deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
