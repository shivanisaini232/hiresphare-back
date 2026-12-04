
const mongoose = require("mongoose");
const Job = require("../models/Job");
const Company = require("../models/Company");
const Application = require("../models/Application");

// CREATE JOB
exports.createJob = async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      jobType,
      salary,
      experience,
      description,
      requirements
    } = req.body;

    if (
      !title?.trim() ||
      !company?.trim() ||
      !location?.trim() ||
      !jobType ||
      !description?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields"
      });
    }

    let companyData = await Company.findOne({
      name: company.trim(),
      owner: req.user._id
    });

    if (!companyData) {
      companyData = await Company.create({
        name: company.trim(),
        owner: req.user._id
      });
    }

    const requirementsArray = Array.isArray(requirements)
      ? requirements.map((item) => String(item).trim()).filter(Boolean)
      : (requirements || "")
          .split(/\n|,/)
          .map((item) => item.trim())
          .filter(Boolean);

    const job = await Job.create({
      title: title.trim(),
      company: companyData._id,
      location: location.trim(),
      jobType,
      salary: salary || "",
      experience: experience || "",
      description: description.trim(),
      requirements: requirementsArray,
      postedBy: req.user._id
    });

    const savedJob = await Job.findById(job._id)
      .populate("company")
      .populate("postedBy", "name email");

    return res.status(201).json({
      success: true,
      message: "Job published successfully",
      job: savedJob
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET ALL JOBS
exports.getJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate("company")
      .populate("postedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET SINGLE JOB
exports.getJobById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID"
      });
    }

    const job = await Job.findById(req.params.id)
      .populate("company")
      .populate("postedBy", "name email");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    return res.status(200).json({
      success: true,
      job
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// UPDATE JOB
exports.updateJob = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID"
      });
    }

    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this job"
      });
    }

    const allowedFields = [
      "title",
      "location",
      "jobType",
      "salary",
      "experience",
      "description",
      "requirements",
      "status"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === "requirements") {
          job[field] = Array.isArray(req.body[field])
            ? req.body[field]
                .map((item) => String(item).trim())
                .filter(Boolean)
            : String(req.body[field])
                .split(/\n|,/)
                .map((item) => item.trim())
                .filter(Boolean);
        } else {
          job[field] = req.body[field];
        }
      }
    });

    await job.save();

    const updatedJob = await Job.findById(job._id)
      .populate("company")
      .populate("postedBy", "name email");

    return res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job: updatedJob
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// DELETE JOB
exports.deleteJob = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID"
      });
    }

    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this job"
      });
    }

    await Application.deleteMany({ job: job._id });

    await job.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Job and related applications deleted successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
