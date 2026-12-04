
const express = require("express");
const router = express.Router();

// Import Controller Functions
const {
  getCandidateProfile,
  updateCandidateProfile,
  getCandidateDashboard
} = require("../Controllers/candidateController");

// Import Middleware
const { protect } = require("../middleware/authMiddleware");
const { candidateOnly } = require("../middleware/roleMiddleware");

// Candidate Profile
router.get(
  "/profile",
  protect,
  candidateOnly,
  getCandidateProfile
);

// Update Candidate Profile
router.put(
  "/profile",
  protect,
  candidateOnly,
  updateCandidateProfile
);

// Candidate Dashboard
router.get(
  "/dashboard",
  protect,
  candidateOnly,
  getCandidateDashboard
);

module.exports = router;
