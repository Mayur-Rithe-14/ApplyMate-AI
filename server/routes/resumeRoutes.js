import express from "express";

import {
  uploadResume,
  getMyResume,
} from "../controllers/resumeController.js";

import upload from "../middleware/resumeUpload.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, upload.single("resume"), uploadResume);

router.get("/me", protect, getMyResume);

export default router;
