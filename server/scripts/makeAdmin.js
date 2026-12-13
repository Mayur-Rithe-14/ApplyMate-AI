import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";

const makeAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();

    if (!email) {
      throw new Error("ADMIN_EMAIL is missing in .env");
    }

    const user = await User.findOne({ email });

    if (!user) {
      throw new Error("User not found. Register this account first.");
    }

    user.role = "admin";
    await user.save();

    console.log(`Admin role assigned to ${user.email}`);
  } catch (error) {
    console.error("Admin setup failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

makeAdmin();
