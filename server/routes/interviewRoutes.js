import express from "express";
import {
  generateInterviewQuestions,
  evaluateInterviewAnswer,
} from "../controllers/interviewController.js";
import {protect} from "../middleware/authMiddleware.js";

const router = express.Router();

// Generate AI interview questions for a selected job
router.post("/:jobId/questions", protect, generateInterviewQuestions);

// Evaluate user's interview answer
router.post("/evaluate", protect, evaluateInterviewAnswer);

export default router;
