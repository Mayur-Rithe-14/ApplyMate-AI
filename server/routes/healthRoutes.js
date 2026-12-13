import express from "express";
import mongoose from "mongoose";

const router = express.Router();

router.get("/", (req, res) => {
  const databaseStatus =
    mongoose.connection.readyState === 1 ? "Connected" : "Disconnected";

  res.status(200).json({
    success: true,
    message: "ApplyMate AI server is running",
    database: databaseStatus,
    timestamp: new Date(),
  });
});

export default router;
