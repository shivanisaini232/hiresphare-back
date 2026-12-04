
const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    requirements: [
      {
        type: String,
        trim: true
      }
    ],

    location: {
      type: String,
      required: true,
      trim: true
    },

    jobType: {
      type: String,
      enum: ["Full-time", "Part-time", "Internship", "Contract"],
      required: true
    },

    salary: {
      type: String,
      default: ""
    },

    experience: {
      type: String,
      default: ""
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true
    },

    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    status: {
      type: String,
      enum: ["Active", "Closed"],
      default: "Active"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
