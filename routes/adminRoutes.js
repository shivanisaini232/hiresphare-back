
const express = require("express");
const router = express.Router();

// Import Controller
const {
  getDashboardStats,
  getAllUsers,
  getUserById,
  deleteUser,
  getAllJobs,
  getAllApplications
} = require("../Controllers/adminController");

// Import Middleware
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");

// Admin Dashboard
router.get("/dashboard", protect, adminOnly, getDashboardStats);

// Get All Users
router.get("/users", protect, adminOnly, getAllUsers);

// Get Single User
router.get("/users/:id", protect, adminOnly, getUserById);

// Delete User
router.delete("/users/:id", protect, adminOnly, deleteUser);

// Get All Jobs
router.get("/jobs", protect, adminOnly, getAllJobs);

// Get All Applications
router.get("/applications", protect, adminOnly, getAllApplications);

module.exports = router;
