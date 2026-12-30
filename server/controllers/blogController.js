
const Blog = require("../models/Blog");

// CREATE BLOG
const createBlog = async (req, res) => {
  try {
    const { title, content, tags, status } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: "Title and content are required",
      });
    }

    const blog = await Blog.create({
      title,
      content,
      tags: tags || [],
      status: status || "published",
      author: req.user._id,
    });

    res.status(201).json({
      message: "Blog created successfully",
      blog,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create blog",
      error: error.message,
    });
  }
};

// GET ALL PUBLISHED BLOGS WITH SEARCH, FILTER, SORTING AND PAGINATION
const getBlogs = async (req, res) => {
  try {
    const { search, tag, sort } = req.query;

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 6)
    );

    const skip = (page - 1) * limit;

    const query = {
      status: "published",
    };

    // SEARCH BY TITLE OR CONTENT
    if (search && search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const searchRegex = new RegExp(escapedSearch, "i");

      query.$or = [
        { title: searchRegex },
        { content: searchRegex },
      ];
    }

    // FILTER BY TAG
    if (tag && tag.trim()) {
      const selectedTags = tag
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      if (selectedTags.length === 1) {
        const escapedTag = selectedTags[0]
          .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        query.tags = {
          $regex: escapedTag,
          $options: "i",
        };
      } else if (selectedTags.length > 1) {
        query.tags = {
          $in: selectedTags.map((item) => {
            const escapedTag = item.replace(
              /[.*+?^${}()|[\]\\]/g,
              "\\$&"
            );

            return new RegExp(`^${escapedTag}$`, "i");
          }),
        };
      }
    }

    // SORTING
    let sortOption = { createdAt: -1 };

    switch (sort) {
      case "oldest":
        sortOption = { createdAt: 1 };
        break;

      case "alphabetical":
        sortOption = { title: 1 };
        break;

      case "newest":
      default:
        sortOption = { createdAt: -1 };
        break;
    }

    const [totalBlogs, blogs] = await Promise.all([
      Blog.countDocuments(query),

      Blog.find(query)
        .populate("author", "name email")
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
    ]);

    res.status(200).json({
      count: totalBlogs,
      blogs,
      currentPage: page,
      totalPages: Math.ceil(totalBlogs / limit),
      limit,
    });
  } catch (error) {
    console.error("Get Blogs Error:", error.message);

    res.status(500).json({
      message: "Failed to fetch blogs",
      error: error.message,
    });
  }
};

// GET SINGLE BLOG AND INCREMENT VIEW COUNT
const getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "published",
      },
      {
        $inc: { views: 1 },
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate("author", "name email");

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    res.status(200).json(blog);
  } catch (error) {
    console.error("Get Blog Error:", error.message);

    res.status(400).json({
      message: "Invalid blog ID",
    });
  }
};

// UPDATE BLOG
const updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You cannot edit this blog",
      });
    }

    const { title, content, tags, status } = req.body;

    if (title !== undefined) blog.title = title;
    if (content !== undefined) blog.content = content;
    if (tags !== undefined) blog.tags = tags;
    if (status !== undefined) blog.status = status;

    await blog.save();

    res.status(200).json({
      message: "Blog updated successfully",
      blog,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update blog",
    });
  }
};

// DELETE BLOG
const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You cannot delete this blog",
      });
    }

    await blog.deleteOne();

    res.status(200).json({
      message: "Blog deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to delete blog",
    });
  }
};

// GET BLOGS CREATED BY LOGGED-IN USER
const getMyBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({
      author: req.user._id,
    })
      .populate("author", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(blogs);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch your blogs",
      error: error.message,
    });
  }
};

// GET SINGLE BLOG BELONGING TO LOGGED-IN USER
const getMyBlogById = async (req, res) => {
  try {
    const blog = await Blog.findOne({
      _id: req.params.id,
      author: req.user._id,
    }).populate("author", "name email");

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found or you do not have permission to access it.",
      });
    }

    res.status(200).json(blog);
  } catch (error) {
    console.error("Get My Blog Error:", error.message);

    res.status(500).json({
      message: "Unable to retrieve blog.",
    });
  }
};

// GET ALL PUBLISHED BLOGS BY A PARTICULAR AUTHOR
const getAuthorBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({
      author: req.params.authorId,
      status: "published",
    })
      .populate("author", "name")
      .sort({ createdAt: -1 });

    res.status(200).json(blogs);
  } catch (error) {
    console.error("Get Author Blogs Error:", error.message);

    res.status(500).json({
      message: "Failed to fetch author's blogs",
    });
  }
};

// GET ALL UNIQUE TAGS FROM PUBLISHED BLOGS
const getAllTags = async (req, res) => {
  try {
    const tags = await Blog.distinct("tags", {
      status: "published",
    });

    const sortedTags = tags
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));

    res.status(200).json(sortedTags);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch tags",
      error: error.message,
    });
  }
};

// LIKE A BLOG
const likeBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const blog = await Blog.findById(id);

    if (!blog || blog.status !== "published") {
      return res.status(404).json({
        message: "Published blog not found",
      });
    }

    if (blog.likes.some((like) => like.toString() === userId)) {
      return res.status(400).json({
        message: "You have already liked this blog",
      });
    }

    blog.likes.push(userId);
    await blog.save();

    res.status(200).json({
      message: "Blog liked successfully",
      likesCount: blog.likes.length,
      isLiked: true,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to like blog",
      error: error.message,
    });
  }
};

// UNLIKE A BLOG
const unlikeBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const blog = await Blog.findById(id);

    if (!blog || blog.status !== "published") {
      return res.status(404).json({
        message: "Published blog not found",
      });
    }

    const alreadyLiked = blog.likes.some(
      (like) => like.toString() === userId
    );

    if (!alreadyLiked) {
      return res.status(400).json({
        message: "You have not liked this blog",
      });
    }

    blog.likes = blog.likes.filter(
      (like) => like.toString() !== userId
    );

    await blog.save();

    res.status(200).json({
      message: "Blog unliked successfully",
      likesCount: blog.likes.length,
      isLiked: false,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to unlike blog",
      error: error.message,
    });
  }
};

// EXPORT CONTROLLERS
module.exports = {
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
};
