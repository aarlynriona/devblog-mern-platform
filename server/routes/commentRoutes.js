
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createComment,
  getComments,
  updateComment,
  deleteComment,
} = require("../controllers/commentController");

// Public route: Get comments for a blog
router.get("/:blogId", getComments);

// Protected route: Add a comment
router.post("/:blogId", protect, createComment);

// Protected route: Edit own comment
router.put("/edit/:commentId", protect, updateComment);

// Protected route: Delete own comment
router.delete("/delete/:commentId", protect, deleteComment);

module.exports = router;
