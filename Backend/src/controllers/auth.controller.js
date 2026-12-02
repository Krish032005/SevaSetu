const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userModel = require("../models/User");

// who can create which role
const canCreate = {
  superadmin: ["admin", "volunteer"],
  admin: ["volunteer"],
};

// Protected: only superadmin and admin reach this (see routes)
async function createUser(req, res) {
  try {
    const { name, email, password, phone, role, helpCenter } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // the creator comes from the token (req.user), NEVER from req.body
    const creator = req.user;
    const newRole = role || "volunteer";

    // hierarchy rule
    const allowed = canCreate[creator.role] || [];
    if (!allowed.includes(newRole)) {
      return res.status(403).json({
        message: `A ${creator.role} cannot create a ${newRole}`,
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const userExist = await userModel.findOne({ email: normalizedEmail });
    if (userExist) {
      return res.status(409).json({ message: "User already exists" });
    }

    const hash = await bcrypt.hash(password, 10);

    // admin: new volunteer always joins the admin's OWN help center
    // superadmin: may pass a helpCenter id in the body
    const centerId = creator.role === "admin" ? creator.helpCenter : helpCenter;

    const user = await userModel.create({
      name,
      email: normalizedEmail,
      password: hash,
      phone,
      role: newRole,
      helpCenter: centerId,
      createdBy: creator._id,
    });

    return res.status(201).json({
      message: `${newRole} created successfully`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        helpCenter: user.helpCenter,
      },
    });
  } catch (error) {
    console.error("Create user error:", error);
    return res.status(500).json({
      message: "Something went wrong, please try again",
    });
  }
}

async function Login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const user = await userModel
      .findOne({ email: email.toLowerCase().trim() })
      .select("+password");

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.status === "pending") {
      return res.status(403).json({ message: "Your account is waiting for approval" });
    }

    if (user.status === "suspended") {
      return res.status(403).json({ message: "Your account has been suspended" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "7d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      message: "Something went wrong, please try again",
    });
  }
}

function Logout(req, res) {
  res.clearCookie("token");
  return res.status(200).json({ message: "Logged out successfully" });
}

module.exports = { createUser, Login, Logout };