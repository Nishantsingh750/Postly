const express = require("express");

const {
  createPost,
  getAllPosts,
  updatePost,
  deletePost,
} = require("../controllers/postController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Create post
router.post("/", createPost);

// Get all posts
router.get("/", authMiddleware, getAllPosts);

// Update post
router.put("/:id", authMiddleware, updatePost);

// Delete post
router.delete("/:id", authMiddleware, deletePost);

module.exports = router;
