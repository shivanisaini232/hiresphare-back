
const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true
    },

    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    scheduledAt: {
      type: Date,
      required: true
    },

    interviewType: {
      type: String,
      enum: ["Online", "Offline"],
      required: true
    },

    meetingLink: {
      type: String
    },

    location: {
      type: String
    },

    status: {
      type: String,
      enum: ["Scheduled", "Completed", "Cancelled"],
      default: "Scheduled"
    },

    feedback: {
      type: String
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Interview", interviewSchema);
