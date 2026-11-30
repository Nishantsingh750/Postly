const express = require("express");

const {
  createPost,
  getAllPosts,
  updatePost,
  deletePost,
  likePost,
  unlikePost,
  addComment,
  getComments,
  deleteComment,
} = require("../controllers/postController");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

const router = express.Router();

// Create post
router.post("/", authMiddleware, upload.single("image"), createPost);

// Get all posts
router.get("/", authMiddleware, getAllPosts);

// Update post
router.put("/:id", authMiddleware, upload.single("image"), updatePost);

// Delete post
router.delete("/:id", authMiddleware, deletePost);

// Like a post
router.post("/:id/like", authMiddleware, likePost);

// Unlike a post
router.post("/:id/unlike", authMiddleware, unlikePost);
// Add comment
router.post("/:id/comments", authMiddleware, addComment);

// Get comments
router.get("/:id/comments", getComments);

// Delete comment
router.delete("/:id/comments/:commentId", authMiddleware, deleteComment);

module.exports = router;
