import express from "express";

import {
  createJob,
  getAllJobs,
  getSingleJob,
  updateJob,
  deleteJob,
  publishJob,
  closeJob,
  getPendingCompanyJobs,
  approveCompanyJob,
  rejectCompanyJob,
} from "../controllers/adminJobController.js";

import {protect, authorize} from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require an authenticated admin
router.use(protect, authorize("admin"));

// Create and view jobs
router.post("/", createJob);
router.get("/", getAllJobs);

// Company job approval workflow
router.get("/pending", getPendingCompanyJobs);
router.patch("/:id/approve", approveCompanyJob);
router.patch("/:id/reject", rejectCompanyJob);

// Individual job operations
router.get("/:id", getSingleJob);
router.put("/:id", updateJob);
router.delete("/:id", deleteJob);
router.patch("/:id/publish", publishJob);
router.patch("/:id/close", closeJob);

export default router;
