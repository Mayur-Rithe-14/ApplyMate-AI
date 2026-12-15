import express from "express";

import {
  submitCompanyJob,
  getMyCompanyJobs,
  getMyCompanyJobById,
  updateMyCompanyJob,
  deleteMyCompanyJob,
} from "../controllers/companyJobController.js";

import {protect, authorize} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("company"));

router.post("/", submitCompanyJob);
router.get("/", getMyCompanyJobs);
router.get("/:id", getMyCompanyJobById);
router.put("/:id", updateMyCompanyJob);
router.delete("/:id", deleteMyCompanyJob);

export default router;
