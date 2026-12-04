
// CHECK USER ROLE

exports.adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Access denied. Admin only."
  });
};

// CHECK RECRUITER ROLE

exports.recruiterOnly = (req, res, next) => {
  if (req.user && req.user.role === "recruiter") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Access denied. Recruiter only."
  });
};

// CHECK CANDIDATE ROLE

exports.candidateOnly = (req, res, next) => {
  if (req.user && req.user.role === "candidate") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Access denied. Candidate only."
  });
};
