
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function Comments({ blogId }) {
  const { user, isAuthenticated } = useAuth();

  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Fetch comments
  const fetchComments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(`/comments/${blogId}`);
      setComments(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load comments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [blogId]);

  // Check comment ownership
  const isCommentOwner = (comment) => {
    const authorId = comment.author?._id || comment.author;
    const userId = user?._id || user?.id;

    return Boolean(
      userId && authorId?.toString() === userId.toString()
    );
  };

  // Add comment
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim()) {
      setError("Please write a comment first.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      await API.post(`/comments/${blogId}`, {
        content: content.trim(),
      });

      setContent("");
      await fetchComments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to post comment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Start editing
  const handleEditStart = (comment) => {
    setEditingId(comment._id);
    setEditContent(comment.content);
    setError("");
  };

  // Cancel editing
  const handleEditCancel = () => {
    setEditingId(null);
    setEditContent("");
  };

  // Update comment
  const handleUpdate = async (commentId) => {
    if (!editContent.trim()) {
      setError("Comment cannot be empty.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await API.put(
        `/comments/edit/${commentId}`,
        { content: editContent.trim() }
      );

      setComments((previous) =>
        previous.map((comment) =>
          comment._id === commentId
            ? response.data.comment
            : comment
        )
      );

      handleEditCancel();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update comment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Delete comment
  const handleDelete = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await API.delete(`/comments/delete/${commentId}`);

      setComments((previous) =>
        previous.filter((comment) => comment._id !== commentId)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete comment."
      );
    }
  };

  return (
    <section className="comments-section">

      <h2>Comments ({comments.length})</h2>

      {/* Add Comment Form */}
      {isAuthenticated ? (
        <form className="comment-form" onSubmit={handleSubmit}>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your thoughts..."
            maxLength={1000}
            rows={4}
          />

          <div className="comment-form-footer">
            <span>{content.length}/1000</span>

            <button type="submit" disabled={submitting}>
              {submitting ? "Posting..." : "Post Comment"}
            </button>
          </div>

        </form>
      ) : (
        <p className="comment-login-message">
          <Link to="/login">Log in</Link> to join the conversation.
        </p>
      )}

      {error && (
        <p className="comment-error">{error}</p>
      )}

      {/* Comments List */}
      <div className="comments-list">

        {loading ? (
          <p>Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="no-comments">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          comments.map((comment) => (
            <article className="comment-card" key={comment._id}>

              <div className="comment-header">

                <div className="comment-author">

                  <div className="comment-avatar">
                    {comment.author?.name?.charAt(0).toUpperCase() || "U"}
                  </div>

                  <div>
                    <strong>
                      {comment.author?.name || "Unknown User"}
                    </strong>

                    <span>
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                </div>

                {isCommentOwner(comment) && (
                  <div className="comment-actions">

                    <button
                      className="comment-edit-btn"
                      onClick={() => handleEditStart(comment)}
                    >
                      Edit
                    </button>

                    <button
                      className="comment-delete-btn"
                      onClick={() => handleDelete(comment._id)}
                    >
                      Delete
                    </button>

                  </div>
                )}

              </div>

              {/* Edit Form */}
              {editingId === comment._id ? (
                <div className="comment-edit-form">

                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    maxLength={1000}
                    rows={4}
                  />

                  <div className="comment-edit-actions">

                    <button
                      className="comment-save-btn"
                      onClick={() => handleUpdate(comment._id)}
                      disabled={submitting}
                    >
                      {submitting ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      className="comment-cancel-btn"
                      onClick={handleEditCancel}
                    >
                      Cancel
                    </button>

                  </div>

                </div>
              ) : (
                <p className="comment-content">
                  {comment.content}
                </p>
              )}

            </article>
          ))
        )}

      </div>

    </section>
  );
}

export default Comments;
