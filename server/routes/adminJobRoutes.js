import express from "express";

import {
  createJob,
  getAllJobs,
  getSingleJob,
  updateJob,
  deleteJob,
  publishJob,
  closeJob,
} from "../controllers/adminJobController.js";

import {protect, authorize} from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes below require an authenticated admin
router.use(protect, authorize("admin"));

// Create a new job
router.post("/", createJob);
router.get("/", getAllJobs);
router.get("/:id", getSingleJob);
router.put("/:id", updateJob);
router.delete("/:id", deleteJob);
router.patch("/:id/publish", publishJob);
router.patch("/:id/close", closeJob);

export default router;
