
const express = require("express");
const router = express.Router();

// Import Controller
const {
  getRecruiterProfile,
  updateRecruiterProfile,
  getRecruiterJobs,
  getRecruiterApplications,
  getRecruiterDashboard
} = require("../Controllers/recruiterController");

// Import Middleware
const { protect } = require("../middleware/authMiddleware");
const { recruiterOnly } = require("../middleware/roleMiddleware");

// Recruiter Dashboard
router.get("/dashboard", protect, recruiterOnly, getRecruiterDashboard);

// Recruiter Profile
router.get("/profile", protect, recruiterOnly, getRecruiterProfile);

// Update Profile
router.put("/profile", protect, recruiterOnly, updateRecruiterProfile);

// Recruiter's Jobs
router.get("/jobs", protect, recruiterOnly, getRecruiterJobs);

// Recruiter's Applications
router.get("/applications", protect, recruiterOnly, getRecruiterApplications);

module.exports = router;
