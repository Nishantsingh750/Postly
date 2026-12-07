const express = require("express");
const upload = require("../middleware/upload");

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

const {
  getProfile,
  updateProfilePicture,
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Protected profile route
router.get("/profile", authMiddleware, getProfile);

router.put(
  "/profile-picture",
  authMiddleware,
  upload.single("profilePicture"),
  updateProfilePicture
);

module.exports = router;
