import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/authRoutes.js";
import adminJobRoutes from "./routes/adminJobRoutes.js";
import adminCompanyRoutes from "./routes/adminCompanyRoutes.js";
import publicJobRoutes from "./routes/publicJobRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import matchingRoutes from "./routes/matchingRoutes.js";
import companyJobRoutes from "./routes/companyJobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import coverLetterRoutes from "./routes/coverLetterRoutes.js";
import interviewRoutes from "./routes/interviewRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";

const app = express();

// Security headers
app.use(helmet());

// Allow frontend communication
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);

// Parse incoming JSON
app.use(express.json({limit: "10kb"}));

// Parse URL encoded data
app.use(express.urlencoded({extended: true}));

// Read cookies
app.use(cookieParser());

// API rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

app.use("/api", apiLimiter);

// Health route
app.use("/api/health", healthRoutes);

// Authentication routes
app.use("/api/auth", authRoutes);

// Admin routes
app.use("/api/admin/jobs", adminJobRoutes);
app.use("/api/admin/companies", adminCompanyRoutes);

// Public routes
app.use("/api/jobs", publicJobRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/matching", matchingRoutes);
app.use("/api/company/jobs", companyJobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/cover-letters", coverLetterRoutes);
app.use("/api/interviews", interviewRoutes);

// Default route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to ApplyMate AI API",
  });
});

// Not found handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

export default app;
