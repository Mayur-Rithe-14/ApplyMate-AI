import express from "express";

import {
  getPublishedJobs,
  getPublicJobById,
} from "../controllers/publicJobController.js";

const router = express.Router();

// Public route: Get published jobs
router.get("/", getPublishedJobs);
router.get("/:id", getPublicJobById);

export default router;
