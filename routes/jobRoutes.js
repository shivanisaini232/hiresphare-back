
const express = require("express");
const router = express.Router();

// Import Job Controller
const {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob
} = require("../Controllers/jobController");

// Import Middleware
const { protect } = require("../middleware/authMiddleware");
const { recruiterOnly } = require("../middleware/roleMiddleware");

// Recruiter: Create Job
router.post("/", protect, recruiterOnly, createJob);

// Candidate: Get All Jobs
router.get("/", getJobs);

// Get Single Job
router.get("/:id", getJobById);

// Recruiter: Update Job
router.put("/:id", protect, recruiterOnly, updateJob);

// Recruiter: Delete Job
router.delete("/:id", protect, recruiterOnly, deleteJob);

module.exports = router;
