import express from "express";

import {analyzeResumeWithAI} from "../controllers/aiMatchingController.js";
import {getJobMatches} from "../controllers/matchingController.js";
import {protect} from "../middleware/authMiddleware.js";

const router = express.Router();

// Get personalized job matches for the logged-in user.
router.get("/", protect, getJobMatches);

// New Groq AI resume analysis
router.post("/ai/:jobId", protect, analyzeResumeWithAI);

export default router;
