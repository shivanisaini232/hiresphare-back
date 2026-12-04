
const mongoose = require("mongoose");
const Interview = require("../models/Interview");
const Application = require("../models/Application");
const Job = require("../models/Job");

// CREATE INTERVIEW
exports.createInterview = async (req, res) => {
  try {
    const {
      application,
      scheduledAt,
      interviewType,
      meetingLink,
      location
    } = req.body;

    if (!application || !scheduledAt || !interviewType) {
      return res.status(400).json({
        success: false,
        message: "Required interview details are missing"
      });
    }

    if (!mongoose.isValidObjectId(application)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID"
      });
    }

    const interviewDate = new Date(scheduledAt);

    if (
      Number.isNaN(interviewDate.getTime()) ||
      interviewDate <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid future interview date"
      });
    }

    if (!["Online", "Offline"].includes(interviewType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview type"
      });
    }

    if (interviewType === "Online" && !meetingLink?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Meeting link is required for online interviews"
      });
    }

    if (interviewType === "Offline" && !location?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Location is required for offline interviews"
      });
    }

    const applicationData = await Application.findById(application);

    if (!applicationData) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    const job = await Job.findById(applicationData.job);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Related job not found"
      });
    }

    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to schedule this interview"
      });
    }

    const interview = await Interview.create({
      application,
      candidate: applicationData.candidate,
      recruiter: req.user._id,
      scheduledAt: interviewDate,
      interviewType,
      meetingLink: meetingLink || "",
      location: location || ""
    });

    const savedInterview = await Interview.findById(interview._id)
      .populate("candidate", "name email")
      .populate("recruiter", "name email")
      .populate("application");

    return res.status(201).json({
      success: true,
      message: "Interview scheduled successfully",
      interview: savedInterview
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET MY INTERVIEWS
exports.getInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({
      $or: [
        { candidate: req.user._id },
        { recruiter: req.user._id }
      ]
    })
      .populate("candidate", "name email")
      .populate("recruiter", "name email")
      .populate("application")
      .sort({ scheduledAt: 1 });

    return res.status(200).json({
      success: true,
      count: interviews.length,
      interviews
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// UPDATE INTERVIEW
exports.updateInterview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID"
      });
    }

    const interview = await Interview.findOne({
      _id: id,
      recruiter: req.user._id
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found or not authorized"
      });
    }

    const allowedFields = [
      "scheduledAt",
      "interviewType",
      "meetingLink",
      "location",
      "status",
      "feedback"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        interview[field] = req.body[field];
      }
    });

    if (
      Number.isNaN(new Date(interview.scheduledAt).getTime()) ||
      new Date(interview.scheduledAt) <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Interview date must be in the future"
      });
    }

    if (!["Online", "Offline"].includes(interview.interviewType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview type"
      });
    }

    const allowedStatuses = [
      "Scheduled",
      "Completed",
      "Cancelled"
    ];

    if (!allowedStatuses.includes(interview.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview status"
      });
    }

    if (
      interview.interviewType === "Online" &&
      !interview.meetingLink?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Meeting link is required for online interviews"
      });
    }

    if (
      interview.interviewType === "Offline" &&
      !interview.location?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Location is required for offline interviews"
      });
    }

    await interview.save();

    const updatedInterview = await Interview.findById(id)
      .populate("candidate", "name email")
      .populate("recruiter", "name email")
      .populate("application");

    return res.status(200).json({
      success: true,
      message: "Interview updated successfully",
      interview: updatedInterview
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// CANCEL INTERVIEW
exports.cancelInterview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID"
      });
    }

    const interview = await Interview.findOne({
      _id: id,
      recruiter: req.user._id
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found or not authorized"
      });
    }

    interview.status = "Cancelled";
    await interview.save();

    return res.status(200).json({
      success: true,
      message: "Interview cancelled successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
