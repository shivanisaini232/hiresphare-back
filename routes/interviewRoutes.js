
const express = require("express");
const router = express.Router();

const {
  createInterview,
  getInterviews,
  updateInterview,
  cancelInterview
} = require("../Controllers/interviewController");

const { protect } = require("../middleware/authMiddleware");

const {
  recruiterOnly
} = require("../middleware/roleMiddleware");

// Recruiter schedules an interview
router.post("/", protect, recruiterOnly, createInterview);

// Candidate / Recruiter gets their interviews
router.get("/my-interviews", protect, getInterviews);

// Recruiter updates interview
router.put("/:id", protect, recruiterOnly, updateInterview);

// Recruiter cancels interview
router.delete("/:id", protect, recruiterOnly, cancelInterview);

module.exports = router;
