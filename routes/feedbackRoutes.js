
const express = require("express");
const router = express.Router();

// Import Feedback Controller
const {
  createFeedback,
  getFeedback,
  getApplicationFeedback
} = require("../Controllers/feedbackController");

// Import Middleware
const { protect } = require("../middleware/authMiddleware");

const {
  recruiterOnly
} = require("../middleware/roleMiddleware");

// Recruiter creates feedback
router.post("/", protect, recruiterOnly, createFeedback);

// Candidate gets their feedback
// Admin can also access this route
router.get("/candidate/:candidateId", protect, getFeedback);

// Candidate / Recruiter / Admin gets application feedback
router.get(
  "/application/:applicationId",
  protect,
  getApplicationFeedback
);

module.exports = router;
