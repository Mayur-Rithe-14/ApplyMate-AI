import express from "express";

import {getJobMatches} from "../controllers/matchingController.js";
import {protect} from "../middleware/authMiddleware.js";

const router = express.Router();

// Get personalized job matches for the logged-in user.
router.get("/", protect, getJobMatches);

export default router;
