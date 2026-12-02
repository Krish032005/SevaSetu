const express = require("express");
const router = express.Router();

const { createUser, Login, Logout } = require("../controllers/auth.controller");
const { authMiddleware, allowRoles } = require("../middleware/auth.middleware");

router.post("/login", Login);
router.post("/logout", Logout);

// only logged-in superadmin or admin; the controller then applies the hierarchy rule
router.post("/create-user", authMiddleware, allowRoles("superadmin", "admin"), createUser);

module.exports = router;