
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

import API from "../services/api";
import { getReadingTime } from "../utils/readingTime";
import Comments from "../components/Comments";
import { useAuth } from "../context/AuthContext";

function BlogDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user, isAuthenticated } = useAuth();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [likeLoading, setLikeLoading] = useState(false);

  // Fetch individual blog
  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/blogs/${id}`);
        setBlog(response.data);
      } catch (err) {
        console.error("Error fetching blog:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load this blog."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  // Identify current user
  const userId = user?._id || user?.id;

  // Check whether current user liked the blog
  const isLiked = Boolean(
    blog?.likes?.some((like) => {
      const likedUserId = like?._id || like;

      return userId &&
        likedUserId?.toString() === userId.toString();
    })
  );

  const likesCount = blog?.likes?.length || 0;

  // Like / Unlike blog
  const handleLike = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (likeLoading) return;

    try {
      setLikeLoading(true);
      setError("");

      if (isLiked) {
        await API.delete(`/blogs/${id}/like`);

        setBlog((previous) => ({
          ...previous,
          likes: (previous.likes || []).filter((like) => {
            const likedUserId = like?._id || like;
            return likedUserId?.toString() !== userId.toString();
          }),
        }));
      } else {
        await API.post(`/blogs/${id}/like`);

        setBlog((previous) => ({
          ...previous,
          likes: [...(previous.likes || []), userId],
        }));
      }
    } catch (err) {
      console.error("Error updating like:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update like."
      );
    } finally {
      setLikeLoading(false);
    }
  };

  // Delete blog
  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this blog?"
    );

    if (!confirmed) return;

    try {
      await API.delete(`/blogs/${id}`);

      alert("Blog deleted successfully!");
      navigate("/");
    } catch (err) {
      console.error("Error deleting blog:", err);

      alert(
        err.response?.data?.message ||
        "Unable to delete blog."
      );
    }
  };

  // Loading state
  if (loading) {
    return <p className="loading-message">Loading blog...</p>;
  }

  // Error state
  if (error && !blog) {
    return (
      <div className="blog-error">
        <h2>Unable to load blog</h2>
        <p>{error}</p>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  // Blog not found
  if (!blog) {
    return (
      <div className="blog-error">
        <h2>Blog Not Found</h2>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  const readingInfo = getReadingTime(blog.content || "");

  return (
    <article className="blog-details">

      <Link to="/" className="back-link">
        ← Back to Home
      </Link>

      {/* Blog Header */}
      <header className="details-header">

        <span className="details-category">
          Developer Article
        </span>

        <h1>{blog.title}</h1>

        <p className="details-subtitle">
          Explore insights, ideas and knowledge shared by the DevBlog community.
        </p>

        {/* Author Information */}
        <div className="details-author-section">

          {blog.author?._id ? (
            <Link
              to={`/author/${blog.author._id}`}
              className="details-author-link"
            >
              <div className="details-author-avatar">
                {blog.author?.name?.charAt(0).toUpperCase() || "D"}
              </div>

              <div className="details-author-info">
                <strong>
                  {blog.author?.name || "Unknown Author"}
                </strong>

                <span>View Author Profile ↗</span>
              </div>
            </Link>
          ) : (
            <div className="details-author-info">
              <strong>Unknown Author</strong>
            </div>
          )}

          <span className="details-date">
            {new Date(blog.createdAt).toLocaleDateString()}
          </span>

        </div>

        {/* Reading Information */}
        <div className="details-reading-info">

          <div className="reading-info-item">
            <span className="reading-info-icon">◷</span>

            <div>
              <strong>{readingInfo.minutes} min</strong>
              <span>Reading time</span>
            </div>
          </div>

          <div className="reading-info-item">
            <span className="reading-info-icon">Aa</span>

            <div>
              <strong>
                {readingInfo.words.toLocaleString()}
              </strong>
              <span>Total words</span>
            </div>
          </div>

          {/* NEW: ARTICLE VIEW COUNT */}
          <div className="reading-info-item">
            <span className="reading-info-icon">◉</span>

            <div>
              <strong>
                {(blog.views || 0).toLocaleString()}
              </strong>
              <span>
                {blog.views === 1 ? "View" : "Views"}
              </span>
            </div>
          </div>

        </div>

      </header>

      {/* Blog Tags */}
      <div className="details-tags">
        {blog.tags?.map((tag, index) => (
          <span key={index}>#{tag}</span>
        ))}
      </div>

      {/* Like Button */}
      <div className="blog-like-section">

        <button
          className={`blog-like-btn ${isLiked ? "liked" : ""}`}
          onClick={handleLike}
          disabled={likeLoading}
        >
          {likeLoading
            ? "Please wait..."
            : isLiked
              ? "❤️ Liked"
              : "🤍 Like"}
        </button>

        <span className="blog-like-count">
          {likesCount} {likesCount === 1 ? "Like" : "Likes"}
        </span>

      </div>

      {!isAuthenticated && (
        <p className="like-login-message">
          <Link to="/login">Log in</Link> to like this article.
        </p>
      )}

      {error && (
        <p className="comment-error">{error}</p>
      )}

      {/* Blog Actions */}
      <div className="blog-actions">

        <button
          onClick={() => navigate(`/edit/${id}`)}
          className="edit-btn"
        >
          Edit Blog
        </button>

        <button
          onClick={handleDelete}
          className="delete-btn"
        >
          Delete Blog
        </button>

      </div>

      {/* Markdown Content */}
      <div className="markdown-content">

        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            code({ inline, className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || "");

              if (!inline && match) {
                return (
                  <SyntaxHighlighter
                    style={oneDark}
                    language={match[1]}
                    PreTag="div"
                  >
                    {String(children).replace(/\n$/, "")}
                  </SyntaxHighlighter>
                );
              }

              return (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            },
          }}
        >
          {blog.content}
        </ReactMarkdown>

      </div>

      {/* Blog Footer */}
      <footer className="details-footer">
        <p>Thanks for reading!</p>

        <Link to="/">
          Explore more articles →
        </Link>
      </footer>

      {/* Comments */}
      <Comments blogId={id} />

    </article>
  );
}

export default BlogDetails;
