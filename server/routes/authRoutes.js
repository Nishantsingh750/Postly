const express = require("express");

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

const { getProfile } = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Protected profile route
router.get("/profile", authMiddleware, getProfile);

module.exports = router;
