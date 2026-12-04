
const mongoose = require("mongoose");
const Application = require("../models/Application");
const Job = require("../models/Job");

// APPLY FOR JOB
exports.applyJob = async (req, res) => {
  try {
    const { job, resume, coverLetter } = req.body;

    if (!job || !resume || !resume.trim()) {
      return res.status(400).json({
        success: false,
        message: "Job and resume are required"
      });
    }

    if (!mongoose.isValidObjectId(job)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID"
      });
    }

    const jobExists = await Job.findById(job);

    if (!jobExists || jobExists.status !== "Active") {
      return res.status(404).json({
        success: false,
        message: "Active job not found"
      });
    }

    const existingApplication = await Application.findOne({
      candidate: req.user._id,
      job
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: "You have already applied for this job"
      });
    }

    const application = await Application.create({
      candidate: req.user._id,
      job,
      resume: resume.trim(),
      coverLetter: coverLetter || ""
    });

    const savedApplication = await Application.findById(application._id)
      .populate("job");

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application: savedApplication
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "You have already applied for this job"
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET MY APPLICATIONS
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      candidate: req.user._id
    })
      .populate({
        path: "job",
        populate: {
          path: "company"
        }
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET APPLICATIONS FOR A JOB
exports.getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID"
      });
    }

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view these applications"
      });
    }

    const applications = await Application.find({
      job: jobId
    })
      .populate("candidate", "name email phone")
      .populate("job")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// UPDATE APPLICATION STATUS
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID"
      });
    }

    const allowedStatuses = [
      "Applied",
      "Shortlisted",
      "Interview",
      "Selected",
      "Rejected"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status"
      });
    }

    const application = await Application.findById(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    const job = await Job.findById(application.job);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Related job not found"
      });
    }

    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this application"
      });
    }

    application.status = status;
    await application.save();

    const updatedApplication = await Application.findById(id)
      .populate("candidate", "name email")
      .populate("job");

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      application: updatedApplication
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
