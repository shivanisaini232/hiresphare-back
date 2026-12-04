
const SavedJob = require("../models/SavedJob");
const Job = require("../models/Job");
const mongoose = require("mongoose");

// SAVE JOB
exports.saveJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID"
      });
    }

    const job = await Job.findById(jobId);

    if (!job || job.status !== "Active") {
      return res.status(404).json({
        success: false,
        message: "Active job not found"
      });
    }

    const existingSavedJob = await SavedJob.findOne({
      user: req.user._id,
      job: jobId
    });

    if (existingSavedJob) {
      return res.status(400).json({
        success: false,
        message: "Job already saved"
      });
    }

    const savedJob = await SavedJob.create({
      user: req.user._id,
      job: jobId
    });

    const populatedSavedJob = await SavedJob.findById(savedJob._id)
      .populate({
        path: "job",
        populate: {
          path: "company"
        }
      });

    return res.status(201).json({
      success: true,
      message: "Job saved successfully",
      savedJob: populatedSavedJob
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Job already saved"
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET MY SAVED JOBS
exports.getSavedJobs = async (req, res) => {
  try {
    const savedJobs = await SavedJob.find({
      user: req.user._id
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
      count: savedJobs.length,
      savedJobs
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// REMOVE SAVED JOB
exports.removeSavedJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID"
      });
    }

    const savedJob = await SavedJob.findOneAndDelete({
      user: req.user._id,
      job: jobId
    });

    if (!savedJob) {
      return res.status(404).json({
        success: false,
        message: "Saved job not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Saved job removed successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
