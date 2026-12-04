// GET /api/admin/stats
router.get("/stats", auth, async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalCandidates = await User.countDocuments({ role: "Candidate" });
  const totalRecruiters = await User.countDocuments({ role: "Recruiter" });
  const totalCompanies = await Company.countDocuments();
  const activeJobs = await Job.countDocuments({ status: "Active" });
  const totalApplications = await Application.countDocuments();
  res.json({ totalUsers, totalCandidates, totalRecruiters, totalCompanies, activeJobs, totalApplications });
});