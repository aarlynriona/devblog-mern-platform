
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createBlog,
  getBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
  getMyBlogs,
  getMyBlogById,
  getAuthorBlogs,
  getAllTags,
  likeBlog,
  unlikeBlog,
} = require("../controllers/blogController");

// Public routes
router.get("/", getBlogs);
router.get("/tags", getAllTags);
router.get("/author/:authorId", getAuthorBlogs);

// Private routes
router.get("/my-blogs", protect, getMyBlogs);
router.get("/my-blogs/:id", protect, getMyBlogById);

// Like and Unlike routes
router.post("/:id/like", protect, likeBlog);
router.delete("/:id/like", protect, unlikeBlog);

// Public single published blog
router.get("/:id", getBlogById);

// Protected blog operations
router.post("/", protect, createBlog);
router.put("/:id", protect, updateBlog);
router.delete("/:id", protect, deleteBlog);

module.exports = router;
