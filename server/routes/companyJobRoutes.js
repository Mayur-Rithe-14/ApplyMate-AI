import express from "express";

import {
  submitCompanyJob
} from "../controllers/companyJobController.js";

import {
  protect,
  authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All company job routes require company authentication
router.use(protect, authorize("company"));

// Submit a new job for admin approval
router.post("/", submitCompanyJob);

export default router;
