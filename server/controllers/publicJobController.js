import mongoose from "mongoose";
import Job from "../models/Job.js";

// @desc    Get all published jobs
// @route   GET /api/jobs
// @access  Public
export const getPublishedJobs = async (req, res, next) => {
  try {
    const {keyword, employmentType, workMode, city, skill, industry} =
      req.query;

    // Pagination
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );

    const filter = {
      status: "Published",
    };

    // Search by title, company, description or skills
    if (keyword?.trim()) {
      const safeKeyword = keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const searchRegex = new RegExp(safeKeyword, "i");

      filter.$or = [
        {title: searchRegex},
        {company: searchRegex},
        {description: searchRegex},
        {skills: searchRegex},
      ];
    }

    // Employment type filter
    if (employmentType) {
      filter.employmentType = employmentType;
    }

    // Work mode filter
    if (workMode) {
      filter.workMode = workMode;
    }

    // City filter
    if (city?.trim()) {
      filter["location.city"] = new RegExp(
        city.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );
    }

    // Skill filter
    if (skill?.trim()) {
      filter.skills = new RegExp(
        skill.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );
    }

    if (industry?.trim()) {
      filter.industry = industry.trim();
    }

    const skip = (page - 1) * limit;

    const [jobs, totalJobs] = await Promise.all([
      Job.find(filter)
        .select("-__v")
        .sort({createdAt: -1})
        .skip(skip)
        .limit(limit),

      Job.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: jobs.length,
      totalJobs,
      currentPage: page,
      totalPages: Math.ceil(totalJobs / limit),
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single published job
// @route   GET /api/jobs/:id
// @access  Public
export const getPublicJobById = async (req, res, next) => {
  try {
    const {id} = req.params;

    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    // Find only published jobs
    const job = await Job.findOne({
      _id: id,
      status: "Published",
    }).select("-__v");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Published job not found",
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
