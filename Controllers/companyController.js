
const Company = require("../models/Company");
const mongoose = require("mongoose");

// CREATE COMPANY
exports.createCompany = async (req, res) => {
  try {
    const { name, description, website, location, logo } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Company name is required"
      });
    }

    const company = await Company.create({
      name,
      description,
      website,
      location,
      logo,
      owner: req.user.id
    });

    res.status(201).json({
      message: "Company created successfully",
      company
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL COMPANIES
exports.getCompanies = async (req, res) => {
  try {
    const companies = await Company.find()
      .populate("owner", "name email");

    res.status(200).json({ companies });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET COMPANY BY ID
exports.getCompanyById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid company ID"
      });
    }

    const company = await Company.findById(id)
      .populate("owner", "name email");

    if (!company) {
      return res.status(404).json({
        message: "Company not found"
      });
    }

    res.status(200).json({ company });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE COMPANY
exports.updateCompany = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid company ID"
      });
    }

    const company = await Company.findById(id);

    if (!company) {
      return res.status(404).json({
        message: "Company not found"
      });
    }

    if (company.owner.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    const allowedFields = [
      "name",
      "description",
      "website",
      "location",
      "logo"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        company[field] = req.body[field];
      }
    });

    await company.save();

    res.status(200).json({
      message: "Company updated successfully",
      company
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE COMPANY
exports.deleteCompany = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid company ID"
      });
    }

    const company = await Company.findById(id);

    if (!company) {
      return res.status(404).json({
        message: "Company not found"
      });
    }

    if (company.owner.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    await company.deleteOne();

    res.status(200).json({
      message: "Company deleted successfully"
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
