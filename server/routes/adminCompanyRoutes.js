import express from "express";

import {
  getAllCompanies,
  getSingleCompany,
  approveCompany,
  rejectCompany,
} from "../controllers/adminCompanyController.js";

import {protect, authorize} from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require admin authentication
router.use(protect, authorize("admin"));

// Get all registered companies
router.get("/", getAllCompanies);

// Get single company details
router.get("/:id", getSingleCompany);

// Approve company
router.patch("/:id/approve", approveCompany);

// Reject company
router.patch("/:id/reject", rejectCompany);

export default router;
