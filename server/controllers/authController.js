import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Company from "../models/Company.js";

// Generate JWT and store it in HTTP-only cookie
const sendToken = (
  user,
  statusCode,
  res,
  message = "Authentication successful",
) => {
  const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(statusCode).json({
    success: true,
    message,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profile: user.profile,
    },
  });
};

// REGISTER JOB SEEKER
export const registerUser = async (req, res, next) => {
  try {
    const {name, email, password} = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email and password",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    if (name.trim().length < 2 || name.trim().length > 60) {
      return res.status(400).json({
        success: false,
        message: "Name must contain 2 to 60 characters",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const existingUser = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    sendToken(user, 201, res);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    next(error);
  }
};

// REGISTER COMPANY
export const registerCompany = async (req, res, next) => {
  try {
    const {
      companyName,
      email,
      password,
      website,
      industry,
      description,
      phone,
      address,
    } = req.body;

    // Required field validation
    if (
      !companyName?.trim() ||
      !email?.trim() ||
      !password ||
      !industry?.trim() ||
      !phone?.trim() ||
      !address?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required company details",
      });
    }

    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    // Password validation
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    // Create company login account
    const user = await User.create({
      name: companyName.trim(),
      email: normalizedEmail,
      password,
      role: "company",
    });

    try {
      // Create company profile
      await Company.create({
        user: user._id,
        companyName: companyName.trim(),
        website: website?.trim() || "",
        industry: industry.trim(),
        description: description?.trim() || "",
        phone: phone.trim(),
        address: address.trim(),
        verificationStatus: "pending",
      });
    } catch (error) {
      // Roll back account creation if profile creation fails
      await User.findByIdAndDelete(user._id);
      throw error;
    }

    sendToken(
      user,
      201,
      res,
      "Company registered successfully. Your account is awaiting admin verification.",
    );
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    next(error);
  }
};

// LOGIN
export const loginUser = async (req, res, next) => {
  try {
    const {email, password} = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    sendToken(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// LOGOUT
export const logoutUser = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

// GET CURRENT USER
export const getMe = (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      profile: req.user.profile,
      isEmailVerified: req.user.isEmailVerified,
    },
  });
};
