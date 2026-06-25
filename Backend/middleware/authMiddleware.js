const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.id).select("-passwordHash");
      if (!req.user) {
        return res
          .status(401)
          .json({ error: "Not authorized, user not found" });
      }
      if (!req.user.isActive) {
        return res
          .status(401)
          .json({ error: "Not authorized, account disabled" });
      }
      next();
    } catch (error) {
      return res.status(401).json({ error: "Not authorized, token failed" });
    }
  } else {
    return res.status(401).json({ error: "Not authorized, no token" });
  }
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ error: `User role ${req.user ? req.user.role : 'Unknown'} is not authorized to access this route` });
    }
    next();
  };
};

const adminSecret = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    const secretKey = req.headers["x-secret-key"];
    if (secretKey === process.env.ADMIN_SECRET_KEY) {
      next();
    } else {
      return res.status(403).json({ error: "Invalid Admin Secret Key" });
    }
  } else {
    return res.status(403).json({ error: "Access denied: Admins only" });
  }
};

module.exports = { protect, authorizeRoles, adminSecret };
