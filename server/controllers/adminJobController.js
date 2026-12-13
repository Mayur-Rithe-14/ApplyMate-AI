import mongoose from "mongoose";
import Job from "../models/Job.js";

// @desc    Create a new job
// @route   POST /api/admin/jobs
// @access  Admin

export const createJob = async (req, res, next) => {
  try {
    const {
      title,
      company,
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
    if (!title || !company || !description) {
      return res.status(400).json({
        success: false,
        message: "Title, company and description are required",
      });
    }

    const job = await Job.create({
      title,
      company,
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
      source: "Admin",
      status: "Draft",
    });

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all jobs
// @route   GET /api/admin/jobs
// @access  Admin

export const getAllJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find()
      .populate("createdBy", "name email")
      .sort({createdAt: -1});

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job by ID
// @route   GET /api/admin/jobs/:id
// @access  Admin

export const getSingleJob = async (req, res, next) => {
  try {
    const {id} = req.params;

    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const job = await Job.findById(id).populate("createdBy", "name email");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing job
// @route   PUT /api/admin/jobs/:id
// @access  Admin

export const updateJob = async (req, res, next) => {
  try {
    const {id} = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const allowedFields = [
      "title",
      "company",
      "companyLogo",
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

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    await job.save();

    res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    next(error);
  }
};


 // @desc    Delete a job
// @route   DELETE /api/admin/jobs/:id
// @access  Admin
export const deleteJob = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID"
      });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    await job.deleteOne();

    res.status(200).json({
      success: true,
      message: "Job deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};


 // @desc    Publish a job
// @route   PATCH /api/admin/jobs/:id/publish
// @access  Admin
export const publishJob = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID"
      });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    if (job.status === "Published") {
      return res.status(400).json({
        success: false,
        message: "Job is already published"
      });
    }

    job.status = "Published";
    await job.save();

    res.status(200).json({
      success: true,
      message: "Job published successfully",
      job
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Close a job
// @route   PATCH /api/admin/jobs/:id/close
// @access  Admin
export const closeJob = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID"
      });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    if (job.status === "Closed") {
      return res.status(400).json({
        success: false,
        message: "Job is already closed"
      });
    }

    job.status = "Closed";
    await job.save();

    res.status(200).json({
      success: true,
      message: "Job closed successfully",
      job
    });
  } catch (error) {
    next(error);
  }
};
