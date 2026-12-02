const jwt = require("jsonwebtoken");
const userModel = require("../models/User");

// 1. Is the user logged in? Reads the token from the cookie.
async function authMiddleware(req, res, next) {
  try {
    const token = req.cookies.token; // needs cookie-parser in app.js

    if (!token) {
      return res.status(401).json({ message: "Please login first" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    // load the user from DB, so a suspended or deleted user is blocked immediately
    const user = await userModel.findById(decoded.id);

    if (!user || user.status !== "approved") {
      return res.status(401).json({ message: "Account not allowed" });
    }

    req.user = user; // now every controller after this knows who is calling
    next();
  } catch (error) {
    // jwt.verify throws if the token is wrong or expired
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

// 2. Is the user allowed to use this route? Usage: allowRoles("superadmin", "admin")
function allowRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You are not allowed to do this" });
    }
    next();
  };
}

module.exports = { authMiddleware, allowRoles };