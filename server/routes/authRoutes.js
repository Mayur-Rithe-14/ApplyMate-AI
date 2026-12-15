import express from "express";

import {
  registerUser,
  registerCompany,
  loginUser,
  logoutUser,
  getMe,
} from "../controllers/authController.js";

import {protect} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/register-company", registerCompany);
router.post("/login", loginUser);

// Protected routes
router.post("/logout", logoutUser);
router.get("/me", protect, getMe);

export default router;
