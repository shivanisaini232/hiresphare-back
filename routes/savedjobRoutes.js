
const express = require("express");
const router = express.Router();

// Import Saved Job Controller
const {
  saveJob,
  getSavedJobs,
  removeSavedJob
} = require("../Controllers/savedjobController");

// Import Middleware
const { protect } = require("../middleware/authMiddleware");
const { candidateOnly } = require("../middleware/roleMiddleware");

// Save a job
router.post("/:jobId", protect, candidateOnly, saveJob);

// Get saved jobs
router.get("/", protect, candidateOnly, getSavedJobs);

// Remove saved job
router.delete("/:jobId", protect, candidateOnly, removeSavedJob);

module.exports = router;
