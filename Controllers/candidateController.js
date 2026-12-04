
const User = require("../models/User");
const Application = require("../models/Application");

// GET CANDIDATE PROFILE
exports.getCandidateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Candidate profile fetched successfully",
      user
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// UPDATE CANDIDATE PROFILE
exports.updateCandidateProfile = async (req, res) => {
  try {
    const { name, phone, profilePicture } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found"
      });
    }

    // Update only allowed fields
    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (profilePicture !== undefined) {
      user.profilePicture = profilePicture;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profilePicture: user.profilePicture,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// GET CANDIDATE DASHBOARD
exports.getCandidateDashboard = async (req, res) => {
  try {
    const candidateId = req.user._id;

    const totalApplications = await Application.countDocuments({
      candidate: candidateId
    });

    const shortlisted = await Application.countDocuments({
      candidate: candidateId,
      status: "Shortlisted"
    });

    const interviews = await Application.countDocuments({
      candidate: candidateId,
      status: "Interview"
    });

    const selected = await Application.countDocuments({
      candidate: candidateId,
      status: "Selected"
    });

    const rejected = await Application.countDocuments({
      candidate: candidateId,
      status: "Rejected"
    });

    const recentApplications = await Application.find({
      candidate: candidateId
    })
      .populate("job")
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      dashboard: {
        totalApplications,
        shortlisted,
        interviews,
        selected,
        rejected,
        recentApplications
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
