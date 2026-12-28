import Resume from "../models/Resume.js";
import Job from "../models/Job.js";

// ========================================
// NORMALIZE SKILL NAMES
// ========================================

const normalizeSkill = (skill) => {
  if (typeof skill !== "string") return "";

  const value = skill.toLowerCase().trim();

  const aliases = {
    "react.js": "react",
    reactjs: "react",
    "node.js": "node",
    nodejs: "node",
    "express.js": "express",
    expressjs: "express",
    "rest api": "rest apis",
  };

  return aliases[value] || value;
};

// ========================================
// CALCULATE JOB MATCH
// ========================================

const calculateMatch = (resumeSkills = [], jobSkills = []) => {
  const normalizedResumeSkills = [
    ...new Set(resumeSkills.map(normalizeSkill).filter(Boolean)),
  ];

  const normalizedJobSkills = [
    ...new Set(jobSkills.map(normalizeSkill).filter(Boolean)),
  ];

  const matchedSkills = normalizedJobSkills.filter((skill) =>
    normalizedResumeSkills.includes(skill),
  );

  const missingSkills = normalizedJobSkills.filter(
    (skill) => !normalizedResumeSkills.includes(skill),
  );

  const totalRequiredSkills = normalizedJobSkills.length;
  const totalMatchedSkills = matchedSkills.length;

  const matchPercentage =
    totalRequiredSkills === 0
      ? 0
      : Math.round((totalMatchedSkills / totalRequiredSkills) * 100);

  // Categorize the match.
  let matchLevel = "Low";
  let recommendation = "Low Match";

  if (matchPercentage >= 75) {
    matchLevel = "Strong";
    recommendation = "Highly Recommended";
  } else if (matchPercentage >= 50) {
    matchLevel = "Good";
    recommendation = "Recommended";
  } else if (matchPercentage >= 25) {
    matchLevel = "Moderate";
    recommendation = "Consider Improving Skills";
  }

  return {
    matchPercentage,
    matchLevel,
    recommendation,
    matchedSkills,
    missingSkills,
    totalRequiredSkills,
    totalMatchedSkills,
  };
};

// ========================================
// GET PERSONALIZED JOB MATCHES
// GET /api/matching
// ========================================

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

    const resumeSkills = resume.skills || [];

    // Find all published jobs.
    const jobs = await Job.find({
      status: "Published",
    })
      .select(
        "title company companyLogo description skills industry employmentType workMode location salary experience applicationUrl applicationDeadline createdAt",
      )
      .sort({createdAt: -1});

    // Calculate personalized matches.
    const matches = jobs.map((job) => {
      const matching = calculateMatch(resumeSkills, job.skills || []);

      return {
        job,
        matching,
      };
    });

    // Sort jobs from highest to lowest match percentage.
    matches.sort(
      (a, b) => b.matching.matchPercentage - a.matching.matchPercentage,
    );

    // Generate overall candidate strengths.
    const candidateStrengths = [
      ...new Set(resumeSkills.map(normalizeSkill).filter(Boolean)),
    ];

    return res.status(200).json({
      success: true,
      totalJobs: matches.length,

      candidateProfile: {
        totalSkills: candidateStrengths.length,
        strengths: candidateStrengths,
      },

      recommendedJobs: matches.filter(
        (item) => item.matching.matchPercentage >= 50,
      ).length,

      matches,
    });
  } catch (error) {
    next(error);
  }
};
