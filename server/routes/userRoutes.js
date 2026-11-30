const express = require("express");

const {
  getProfile,
  followUser,
  unfollowUser,
  searchUsers,
  getUserById,
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Search users
router.get("/search", authMiddleware, searchUsers);

// Logged-in profile
router.get("/profile", authMiddleware, getProfile);

// Follow
router.post("/:id/follow", authMiddleware, followUser);

// Unfollow
router.delete("/:id/follow", authMiddleware, unfollowUser);

// Public user profile
router.get("/:id", authMiddleware, getUserById);

module.exports = router;
