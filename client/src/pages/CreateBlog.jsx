
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import API from "../services/api";

const DRAFT_KEY = "devblog_unsaved_draft";

function CreateBlog() {
  const navigate = useNavigate();
  const textareaRef = useRef(null);

  // Restore previously saved content
  const [initialDraft] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(DRAFT_KEY)) || {};
    } catch {
      return {};
    }
  });

  const [title, setTitle] = useState(initialDraft.title || "");
  const [content, setContent] = useState(initialDraft.content || "");
  const [tags, setTags] = useState(initialDraft.tags || "");
  const [status, setStatus] = useState(initialDraft.status || "published");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastSaved, setLastSaved] = useState("");

  // Automatically save editor content locally
  useEffect(() => {
    const hasContent =
      title.trim() || content.trim() || tags.trim();

    if (!hasContent) return;

    const timeout = setTimeout(() => {
      const draft = {
        title,
        content,
        tags,
        status,
        savedAt: new Date().toISOString(),
      };

      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));

      setLastSaved(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    }, 1000);

    return () => clearTimeout(timeout);
  }, [title, content, tags, status]);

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

  // Submit blog
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!localStorage.getItem("token")) {
      setError("Please login before creating a blog.");
      return;
    }

    if (!title.trim() || !content.trim()) {
      setError("Title and content are required.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/blogs", {
        title: title.trim(),
        content,
        tags: tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        status,
      });

      // Remove temporary browser draft after successful save
      localStorage.removeItem(DRAFT_KEY);

      if (status === "draft") {
        alert("Blog saved as draft successfully!");
        navigate("/profile");
      } else {
        alert("Blog published successfully!");
        navigate(`/blog/${response.data._id}`);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create blog."
      );
    } finally {
      setLoading(false);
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

  return (
    <div className="create-blog-page">

      {/* PAGE HEADER */}
      <div className="create-blog-header">
        <div>
          <span className="editor-eyebrow">DEV BLOG EDITOR</span>
          <h1>Write Your Blog</h1>
          <p>
            Share your knowledge, ideas and experiences
            with the developer community.
          </p>

          <div className="autosave-indicator">
            <span className="autosave-dot"></span>
            {lastSaved
              ? `Draft saved locally at ${lastSaved}`
              : "Automatic saving enabled"}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>

        {/* BLOG DETAILS */}
        <div className="editor-details">
          <div className="editor-field">
            <label htmlFor="blog-title">Blog Title</label>

            <input
              id="blog-title"
              type="text"
              placeholder="Give your blog an interesting title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="editor-field">
            <label htmlFor="blog-tags">
              Tags <span>(comma separated)</span>
            </label>

            <input
              id="blog-tags"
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

        {/* MARKDOWN EDITOR AND PREVIEW */}
        <div className="markdown-workspace">

          {/* WRITING AREA */}
          <div className="markdown-panel">
            <div className="markdown-panel-header">
              <div>
                <h3>Write</h3>
                <p>Markdown editor</p>
              </div>
              <span className="editor-label">EDITOR</span>
            </div>

            {/* FORMATTING TOOLBAR */}
            <div className="markdown-toolbar">
              <button type="button" title="Heading"
                onClick={() => insertMarkdown("## ", "", "Heading")}>
                H
              </button>

              <button type="button" title="Bold"
                onClick={() => insertMarkdown("**", "**", "Bold text")}>
                <strong>B</strong>
              </button>

              <button type="button" title="Italic"
                onClick={() => insertMarkdown("*", "*", "Italic text")}>
                <em>I</em>
              </button>

              <button type="button" title="Strikethrough"
                onClick={() => insertMarkdown("~~", "~~", "Text")}>
                <s>S</s>
              </button>

              <button type="button" title="Bullet list"
                onClick={() => insertMarkdown("- ", "", "List item")}>
                • List
              </button>

              <button type="button" title="Numbered list"
                onClick={() => insertMarkdown("1. ", "", "List item")}>
                1. List
              </button>

              <button type="button" title="Inline code"
                onClick={() => insertMarkdown("`", "`", "code")}>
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
              placeholder="Start writing your blog..."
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
                    Start writing in the editor to see
                    your formatted blog.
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
            <label htmlFor="blog-status">
              Publication Status
            </label>

            <select
              id="blog-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="draft">Save as Draft</option>
              <option value="published">Publish Blog</option>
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
              disabled={loading}
              className="editor-publish-btn"
            >
              {loading
                ? "Saving..."
                : status === "draft"
                ? "Save Draft"
                : "Publish Blog"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default CreateBlog;
