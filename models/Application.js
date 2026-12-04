
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true
    },

    resume: {
      type: String,
      required: true
    },

    coverLetter: {
      type: String
    },

    status: {
      type: String,
      enum: [
        "Applied",
        "Shortlisted",
        "Interview",
        "Selected",
        "Rejected"
      ],
      default: "Applied"
    }
  },
  { timestamps: true }
);

// One candidate can apply only once for the same job
applicationSchema.index(
  { candidate: 1, job: 1 },
  { unique: true }
);

module.exports = mongoose.model("Application", applicationSchema);
