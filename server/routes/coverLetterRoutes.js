import express from "express";
import {generateCoverLetter} from "../controllers/coverLetterController.js";
import {protect} from "../middleware/authMiddleware.js";

const router = express.Router();

// Generate AI cover letter for a selected job
router.post("/:jobId/generate", protect, generateCoverLetter);

export default router;
