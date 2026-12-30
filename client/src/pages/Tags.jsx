
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

function Tags() {
  const [blogs, setBlogs] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedTag, setSelectedTag] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch all available tags
  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await API.get("/blogs/tags");
        setTags(response.data || []);
      } catch (err) {
        console.error("Failed to fetch tags:", err);
      }
    };

    fetchTags();
  }, []);

  // Fetch blogs whenever the selected tag changes
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/blogs", {
          params: {
            tag: selectedTag,
            page: 1,
            limit: 50,
          },
        });

        setBlogs(response.data.blogs || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load articles."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, [selectedTag]);

  return (
    <div className="tags-page">
      <section className="tags-hero">
        <p className="tags-eyebrow">EXPLORE DEVBLOG</p>
        <h1>Discover Topics</h1>
        <p>
          Explore articles, discover new technologies, and learn
          from ideas shared by the developer community.
        </p>
      </section>

      <section className="tags-content">
        <h2>Explore by Topic</h2>

        <div className="tags-list">
          <button
            className={`topic-chip ${
              selectedTag === "" ? "active" : ""
            }`}
            onClick={() => setSelectedTag("")}
          >
            All Topics
          </button>

          {tags.map((tag) => (
            <button
              key={tag}
              className={`topic-chip ${
                selectedTag === tag ? "active" : ""
              }`}
              onClick={() => setSelectedTag(tag)}
            >
              #{tag}
            </button>
          ))}
        </div>

        <div className="tags-results-heading">
          <h2>
            {selectedTag
              ? `Articles about #${selectedTag}`
              : "Latest Articles"}
          </h2>

          <span>{blogs.length} articles</span>
        </div>

        {loading ? (
          <p className="tags-message">Loading articles...</p>
        ) : error ? (
          <p className="tags-message error-text">{error}</p>
        ) : blogs.length === 0 ? (
          <p className="tags-message">
            No articles found for this topic.
          </p>
        ) : (
          <div className="blog-grid">
            {blogs.map((blog) => (
              <article className="blog-card" key={blog._id}>
                <h3>{blog.title}</h3>

                <p>
                  {blog.content?.slice(0, 150)}
                  {blog.content?.length > 150 ? "..." : ""}
                </p>

                <div className="blog-tags">
                  {blog.tags?.map((tag) => (
                    <button
                      key={tag}
                      className="tag"
                      onClick={() => setSelectedTag(tag)}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>

                <div className="author-blog-footer">
                  <span>
                    {new Date(blog.createdAt).toLocaleDateString()}
                  </span>

                  <Link to={`/blog/${blog._id}`}>
                    Read Article →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Tags;
