const Post = require("../models/Post");

// Create a new post
const createPost = async (req, res) => {
  try {
    const { content, image } = req.body || {};

    // Check content
    if (!content) {
      return res.status(400).json({
        message: "Post content is required",
      });
    }

    // Create post
    const post = await Post.create({
      user: req.userId,
      content,
      image: image || "",
    });

    res.status(201).json({
      message: "Post created successfully",
      post,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
// Get all posts
const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("user", "name email profilePicture")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Posts fetched successfully",
      posts,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Update a post
const updatePost = async (req, res) => {
  try {
    const { content, image } = req.body || {};

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    // Check if the logged-in user owns the post
    if (post.user.toString() !== req.userId) {
      return res.status(403).json({
        message: "You are not allowed to edit this post",
      });
    }

    post.content = content || post.content;
    post.image = image || post.image;

    await post.save();

    res.status(200).json({
      message: "Post updated successfully",
      post,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// Delete a post
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    // Check if the logged-in user owns the post
    if (post.user.toString() !== req.userId) {
      return res.status(403).json({
        message: "You are not allowed to delete this post",
      });
    }

    await Post.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


module.exports = {
  createPost,
  getAllPosts,
  updatePost,
  deletePost
};

