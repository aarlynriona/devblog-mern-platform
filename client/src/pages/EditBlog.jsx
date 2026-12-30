
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

import API from "../services/api";

function EditBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const textareaRef = useRef(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [status, setStatus] = useState("published");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [lastSaved, setLastSaved] = useState("");
  const [recoveryDraft, setRecoveryDraft] = useState(null);

  const draftKey = `devblog_edit_${id}`;

  // Fetch existing blog and check for recovery data
  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/blogs/my-blogs/${id}`);
        const blog = response.data;

        const originalTitle = blog.title || "";
        const originalContent = blog.content || "";
        const originalTags = blog.tags?.join(", ") || "";
        const originalStatus = blog.status || "published";

        setTitle(originalTitle);
        setContent(originalContent);
        setTags(originalTags);
        setStatus(originalStatus);

        // Check for unfinished local edits
        const savedDraft = localStorage.getItem(draftKey);

        if (savedDraft) {
          try {
            const parsedDraft = JSON.parse(savedDraft);

            const hasChanges =
              parsedDraft.title !== originalTitle ||
              parsedDraft.content !== originalContent ||
              parsedDraft.tags !== originalTags ||
              parsedDraft.status !== originalStatus;

            if (hasChanges) {
              setRecoveryDraft(parsedDraft);
            } else {
              localStorage.removeItem(draftKey);
            }
          } catch {
            localStorage.removeItem(draftKey);
          }
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load blog for editing."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  // Automatically save unfinished edits locally
  useEffect(() => {
    if (loading || recoveryDraft) return;

    const timeout = setTimeout(() => {
      const draft = {
        title,
        content,
        tags,
        status,
        savedAt: new Date().toISOString(),
      };

      localStorage.setItem(draftKey, JSON.stringify(draft));

      setLastSaved(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    }, 1000);

    return () => clearTimeout(timeout);
  }, [title, content, tags, status, loading, recoveryDraft, draftKey]);

  // Restore unfinished edits
  const restoreDraft = () => {
    if (!recoveryDraft) return;

    setTitle(recoveryDraft.title || "");
    setContent(recoveryDraft.content || "");
    setTags(recoveryDraft.tags || "");
    setStatus(recoveryDraft.status || "published");

    setLastSaved(
      recoveryDraft.savedAt
        ? new Date(recoveryDraft.savedAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        : ""
    );

    setRecoveryDraft(null);
  };

  // Discard unfinished edits
  const discardRecoveryDraft = () => {
    localStorage.removeItem(draftKey);
    setRecoveryDraft(null);
    setLastSaved("");
  };

  // Insert Markdown formatting
  const insertMarkdown = (before, after = "", placeholder = "Text") => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const selectedText =
      content.substring(start, end) || placeholder;

    const updatedContent =
      content.substring(0, start) +
      before +
      selectedText +
      after +
      content.substring(end);

    setContent(updatedContent);

    requestAnimationFrame(() => {
      textarea.focus();

      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selectedText.length;

      textarea.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  // Update blog
  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !content.trim()) {
      setError("Title and content are required.");
      return;
    }

    try {
      setSaving(true);

      await API.put(`/blogs/${id}`, {
        title: title.trim(),
        content,
        tags: tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        status,
      });

      localStorage.removeItem(draftKey);

      alert(
        status === "draft"
          ? "Blog saved as draft successfully!"
          : "Blog updated successfully!"
      );

      if (status === "published") {
        navigate(`/blog/${id}`);
      } else {
        navigate("/profile");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update blog."
      );
    } finally {
      setSaving(false);
    }
  };

  // Markdown preview renderer
  const markdownComponents = {
    code({ className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || "");
      const codeText = String(children).replace(/\n$/, "");

      if (match) {
        return (
          <SyntaxHighlighter
            style={oneDark}
            language={match[1]}
            PreTag="div"
            customStyle={{
              borderRadius: "10px",
              padding: "18px",
              fontSize: "13px",
              margin: "15px 0",
            }}
          >
            {codeText}
          </SyntaxHighlighter>
        );
      }

      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    },
  };

  if (loading) {
    return <p className="loading-message">Loading blog...</p>;
  }

  if (error && !title && !content) {
    return (
      <div className="blog-error">
        <h2>Unable to edit blog</h2>
        <p>{error}</p>
        <button onClick={() => navigate("/profile")}>
          Back to Profile
        </button>
      </div>
    );
  }

  return (
    <div className="create-blog-page">

      {/* PAGE HEADER */}
      <div className="create-blog-header">
        <div>
          <span className="editor-eyebrow">DEV BLOG EDITOR</span>
          <h1>Edit Your Blog</h1>
          <p>
            Refine your ideas, update your content and
            share your improvements.
          </p>

          <div className="autosave-indicator">
            <span className="autosave-dot"></span>
            {lastSaved
              ? `Changes saved locally at ${lastSaved}`
              : "Automatic saving enabled"}
          </div>
        </div>
      </div>

      {/* DRAFT RECOVERY */}
      {recoveryDraft && (
        <div className="draft-recovery-box">
          <div>
            <h3>Unfinished Changes Found!</h3>
            <p>
              We found a previously saved version of this blog.
              Would you like to restore your changes?
            </p>
          </div>

          <div className="draft-recovery-actions">
            <button
              type="button"
              onClick={restoreDraft}
              className="restore-draft-btn"
            >
              Restore Changes
            </button>

            <button
              type="button"
              onClick={discardRecoveryDraft}
              className="discard-draft-btn"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleUpdate}>

        {/* BLOG DETAILS */}
        <div className="editor-details">

          <div className="editor-field">
            <label htmlFor="edit-blog-title">Blog Title</label>

            <input
              id="edit-blog-title"
              type="text"
              placeholder="Enter your blog title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="editor-field">
            <label htmlFor="edit-blog-tags">
              Tags <span>(comma separated)</span>
            </label>

            <input
              id="edit-blog-tags"
              type="text"
              placeholder="React, JavaScript, MERN"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />

            {tags.trim() && (
              <div className="editor-tags-preview">
                {tags
                  .split(",")
                  .map((tag) => tag.trim())
                  .filter(Boolean)
                  .map((tag, index) => (
                    <span key={index}>{tag}</span>
                  ))}
              </div>
            )}
          </div>

        </div>

        {/* MARKDOWN WORKSPACE */}
        <div className="markdown-workspace">

          {/* EDITOR */}
          <div className="markdown-panel">

            <div className="markdown-panel-header">
              <div>
                <h3>Write</h3>
                <p>Markdown editor</p>
              </div>

              <span className="editor-label">EDITOR</span>
            </div>

            {/* TOOLBAR */}
            <div className="markdown-toolbar">

              <button
                type="button"
                title="Heading"
                onClick={() => insertMarkdown("## ", "", "Heading")}
              >
                H
              </button>

              <button
                type="button"
                title="Bold"
                onClick={() => insertMarkdown("**", "**", "Bold text")}
              >
                <strong>B</strong>
              </button>

              <button
                type="button"
                title="Italic"
                onClick={() => insertMarkdown("*", "*", "Italic text")}
              >
                <em>I</em>
              </button>

              <button
                type="button"
                title="Strikethrough"
                onClick={() => insertMarkdown("~~", "~~", "Text")}
              >
                <s>S</s>
              </button>

              <button
                type="button"
                title="Bullet list"
                onClick={() => insertMarkdown("- ", "", "List item")}
              >
                • List
              </button>

              <button
                type="button"
                title="Numbered list"
                onClick={() => insertMarkdown("1. ", "", "List item")}
              >
                1. List
              </button>

              <button
                type="button"
                title="Inline code"
                onClick={() => insertMarkdown("`", "`", "code")}
              >
                {"</>"}
              </button>

              <button
                type="button"
                title="Code block"
                onClick={() =>
                  insertMarkdown(
                    "```javascript\n",
                    "\n```",
                    "console.log('Hello!');"
                  )
                }
              >
                Code
              </button>

              <button
                type="button"
                title="Insert link"
                onClick={() =>
                  insertMarkdown(
                    "[",
                    "](https://example.com)",
                    "Link text"
                  )
                }
              >
                Link
              </button>

            </div>

            <textarea
              ref={textareaRef}
              className="markdown-textarea"
              placeholder="Edit your blog content..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />

            <div className="editor-footer">
              <span>Markdown supported</span>
              <span>{content.length} characters</span>
            </div>

          </div>

          {/* LIVE PREVIEW */}
          <div className="markdown-panel">

            <div className="markdown-panel-header">
              <div>
                <h3>Preview</h3>
                <p>Live rendered output</p>
              </div>

              <span className="preview-label">LIVE</span>
            </div>

            <div className="markdown-preview">
              {content.trim() ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={markdownComponents}
                >
                  {content}
                </ReactMarkdown>
              ) : (
                <div className="preview-placeholder">
                  <span>✍️</span>
                  <h3>Your preview will appear here</h3>
                  <p>
                    Start editing to see your formatted blog.
                  </p>
                </div>
              )}
            </div>

            <div className="editor-footer">
              <span>Automatically updates as you type</span>
            </div>

          </div>

        </div>

        {/* PUBLICATION SETTINGS */}
        <div className="publication-settings">

          <div className="editor-field">
            <label htmlFor="edit-blog-status">
              Publication Status
            </label>

            <select
              id="edit-blog-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="published">Publish Blog</option>
              <option value="draft">Save as Draft</option>
            </select>
          </div>

          {error && <p className="error-message">{error}</p>}

          <div className="editor-submit-actions">

            <button
              type="button"
              className="editor-cancel-btn"
              onClick={() => navigate("/profile")}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="editor-publish-btn"
            >
              {saving
                ? "Updating..."
                : status === "draft"
                ? "Save as Draft"
                : "Update Blog"}
            </button>

          </div>

        </div>

      </form>
    </div>
  );
}

export default EditBlog;
