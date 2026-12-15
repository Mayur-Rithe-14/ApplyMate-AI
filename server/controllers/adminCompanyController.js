import Company from "../models/Company.js";
import User from "../models/User.js";

// GET ALL COMPANIES
export const getAllCompanies = async (req, res, next) => {
  try {
    const companies = await Company.find()
      .populate("user", "name email isActive")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalCompanies: companies.length,
      companies
    });

  } catch (error) {
    next(error);
  }
};

// GET SINGLE COMPANY
export const getSingleCompany = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id)
      .populate("user", "name email isActive");

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found"
      });
    }

    res.status(200).json({
      success: true,
      company
    });

  } catch (error) {
    next(error);
  }
};

// APPROVE COMPANY
export const approveCompany = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found"
      });
    }

    const user = await User.findById(company.user);

    if (!user || !user.isActive) {
      return res.status(400).json({
        success: false,
        message: "Company user account is missing or inactive"
      });
    }

    company.verificationStatus = "approved";
    company.rejectionReason = "";

    await company.save();

    res.status(200).json({
      success: true,
      message: "Company approved successfully",
      company
    });

  } catch (error) {
    next(error);
  }
};

// REJECT COMPANY
export const rejectCompany = async (req, res, next) => {
  try {
    const { rejectionReason } = req.body;

    if (!rejectionReason?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a rejection reason"
      });
    }

    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found"
      });
    }

    company.verificationStatus = "rejected";
    company.rejectionReason = rejectionReason.trim();

    await company.save();

    res.status(200).json({
      success: true,
      message: "Company rejected successfully",
      company
    });

  } catch (error) {
    next(error);
  }
};
