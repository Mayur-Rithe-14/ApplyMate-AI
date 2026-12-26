import express from "express";

import {
  applyForJob,
  getMyApplications,
  getCompanyApplications,
  updateApplicationStatus,
  withdrawApplication,
} from "../controllers/applicationController.js";

import {protect, authorize} from "../middleware/authMiddleware.js";

const router = express.Router();

// Job seeker: Apply for a job
router.post("/", protect, authorize("user"), applyForJob);

// Job seeker: Get own applications
router.get("/my", protect, authorize("user"), getMyApplications);

// Company: Get received applications
router.get("/company", protect, authorize("company"), getCompanyApplications);

// Company: Update application status
router.patch(
  "/:applicationId/status",
  protect,
  authorize("company"),
  updateApplicationStatus,
);

// Job seeker: Withdraw application
router.patch(
  "/:applicationId/withdraw",
  protect,
  authorize("user"),
  withdrawApplication,
);

export default router;
