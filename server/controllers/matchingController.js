import Resume from "../models/Resume.js";
import Job from "../models/Job.js";

// Normalize skill names before comparing them.
const normalizeSkill = (skill) => {
  const value = skill.toLowerCase().trim();

  const aliases = {
    "react.js": "react",
    "reactjs": "react",
    "node.js": "node",
    "nodejs": "node",
    "express.js": "express",
    "expressjs": "express",
    "rest api": "rest apis",
  };

  return aliases[value] || value;
};

// Calculate matching information for one job.
const calculateMatch = (resumeSkills, jobSkills) => {
  const normalizedResumeSkills = [
    ...new Set(resumeSkills.map(normalizeSkill)),
  ];

  const normalizedJobSkills = [
    ...new Set(jobSkills.map(normalizeSkill)),
  ];

  const matchedSkills = normalizedJobSkills.filter((skill) =>
    normalizedResumeSkills.includes(skill)
  );

  const missingSkills = normalizedJobSkills.filter(
    (skill) => !normalizedResumeSkills.includes(skill)
  );

  const totalRequiredSkills = normalizedJobSkills.length;

  const matchPercentage =
    totalRequiredSkills === 0
      ? 0
      : Math.round(
          (matchedSkills.length / totalRequiredSkills) * 100
        );

  return {
    matchPercentage,
    matchedSkills,
    missingSkills,
    totalRequiredSkills,
    totalMatchedSkills: matchedSkills.length,
  };
};

// GET /api/matching
export const getJobMatches = async (req, res, next) => {
  try {
    // Find the logged-in user's resume.
    const resume = await Resume.findOne({
      user: req.user._id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Please upload your resume first.",
      });
    }

    // Find all published jobs.
    const jobs = await Job.find({
      status: "Published",
    })
      .select(
        "title company companyLogo description skills industry employmentType workMode location salary experience applicationUrl applicationDeadline createdAt"
      )
      .sort({ createdAt: -1 });

    // Calculate matching scores.
    const matches = jobs.map((job) => {
      const matchingResult = calculateMatch(
        resume.skills,
        job.skills || []
      );

      return {
        job,
        matching: matchingResult,
      };
    });

    // Show jobs with the highest matching score first.
    matches.sort(
      (a, b) =>
        b.matching.matchPercentage - a.matching.matchPercentage
    );

    return res.status(200).json({
      success: true,
      totalJobs: matches.length,
      matches,
    });
  } catch (error) {
    next(error);
  }
};
