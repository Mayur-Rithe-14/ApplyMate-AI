import Resume from "../models/Resume.js";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";

// Basic skills we can identify in resume text.
// We will improve this extraction in a later AI matching step.
const skillKeywords = [
  "javascript",
  "react",
  "react.js",
  "node.js",
  "node",
  "express",
  "express.js",
  "mongodb",
  "mongoose",
  "html",
  "css",
  "bootstrap",
  "tailwind",
  "python",
  "java",
  "php",
  "mysql",
  "postgresql",
  "git",
  "github",
  "rest api",
  "typescript",
  "next.js",
  "redux",
  "docker",
  "aws",
  "machine learning",
  "artificial intelligence",
];

const extractSkills = (text) => {
  const normalizedText = text.toLowerCase();

  return skillKeywords.filter((skill) => normalizedText.includes(skill));
};

// Extract text from PDF or DOCX.
const extractResumeText = async (file) => {
  const extension = file.originalname.split(".").pop().toLowerCase();

  if (extension === "pdf") {
    // Check PDF file signature.
    const signature = file.buffer.subarray(0, 5).toString();

    if (signature !== "%PDF-") {
      throw new Error("Invalid PDF file.");
    }

    const result = await pdfParse(file.buffer);
    return result.text;
  }

  if (extension === "docx") {
    // DOCX files are ZIP containers.
    const signature = file.buffer.subarray(0, 4).toString("hex");

    if (signature !== "504b0304") {
      throw new Error("Invalid DOCX file.");
    }

    const result = await mammoth.extractRawText({
      buffer: file.buffer,
    });

    return result.value;
  }

  throw new Error("Unsupported resume format.");
};

// POST /api/resumes
export const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF or DOCX resume.",
      });
    }

    const extractedText = await extractResumeText(req.file);

    if (!extractedText || !extractedText.trim()) {
      return res.status(400).json({
        success: false,
        message: "Could not extract text. Please upload a readable resume.",
      });
    }

    // Avoid storing excessively large extracted text.
    const cleanText = extractedText.trim().slice(0, 100000);

    const skills = extractSkills(cleanText);

    const resume = await Resume.findOneAndUpdate(
      {user: req.user._id},
      {
        user: req.user._id,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        extractedText: cleanText,
        skills,
        parsedAt: new Date(),
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    return res.status(200).json({
      success: true,
      message: "Resume uploaded and processed successfully.",
      resume: {
        id: resume._id,
        originalName: resume.originalName,
        fileSize: resume.fileSize,
        skills: resume.skills,
        parsedAt: resume.parsedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/resumes/me
export const getMyResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({
      user: req.user._id,
    }).select("-extractedText");

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "No resume uploaded yet.",
      });
    }

    return res.status(200).json({
      success: true,
      resume,
    });
  } catch (error) {
    next(error);
  }
};
