
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../services/api";

function AuthorProfile() {
  const { id } = useParams();

  const [author, setAuthor] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAuthorData = async () => {
      try {
        setLoading(true);
        setError("");

        const [authorResponse, blogsResponse] = await Promise.all([
          API.get(`/auth/public/${id}`),
          API.get(`/blogs/author/${id}`),
        ]);

        setAuthor(authorResponse.data.user);
        setBlogs(blogsResponse.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load author profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAuthorData();
  }, [id]);

  if (loading) {
    return (
      <div className="author-page-message">
        <div className="author-loader"></div>
        <p>Loading author profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="author-page-message author-error">
        <h2>Unable to load profile</h2>
        <p>{error}</p>
        <Link to="/">Return Home</Link>
      </div>
    );
  }

  if (!author) {
    return (
      <div className="author-page-message">
        <h2>Author not found</h2>
        <Link to="/">Return Home</Link>
      </div>
    );
  }

  const initial = author.name?.charAt(0).toUpperCase() || "D";

  const joinedDate = author.createdAt
    ? new Date(author.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <div className="author-profile-page">

      {/* AUTHOR HERO */}
      <section className="author-hero">

        <div className="author-hero-decoration"></div>

        <div className="author-hero-content">

          <div className="author-profile-avatar">
            {author.profilePicture ? (
              <img
                src={author.profilePicture}
                alt={`${author.name}'s profile`}
              />
            ) : (
              initial
            )}
          </div>

          <div className="author-identity">

            <span className="author-profile-label">
              DEVBLOG COMMUNITY MEMBER
            </span>

            <h1>{author.name}</h1>

            <p className="author-bio">
              {author.bio ||
                "This developer hasn't added a bio yet. Stay tuned for their articles!"}
            </p>

            {joinedDate && (
              <p className="author-joined-date">
                <span>✦</span> Member since {joinedDate}
              </p>
            )}

          </div>

        </div>

        <div className="author-profile-stats">

          <div className="author-stat">
            <strong>{blogs.length}</strong>
            <span>Published Articles</span>
          </div>

          <div className="author-stat">
            <strong>
              {new Set(blogs.flatMap((blog) => blog.tags || [])).size}
            </strong>
            <span>Topics Covered</span>
          </div>

          <div className="author-stat">
            <strong>
              {blogs.reduce(
                (total, blog) =>
                  total + (blog.content?.trim().split(/\s+/).length || 0),
                0
              ).toLocaleString()}
            </strong>
            <span>Words Published</span>
          </div>

        </div>

      </section>

      {/* AUTHOR ARTICLES */}
      <section className="author-blogs-section">

        <div className="author-section-heading">

          <div>
            <span className="author-profile-label">
              EXPLORE THE WRITING
            </span>

            <h2>Published Articles</h2>

            <p>
              Discover articles, ideas and knowledge shared by {author.name}.
            </p>
          </div>

          <span className="author-article-count">
            {blogs.length} {blogs.length === 1 ? "Article" : "Articles"}
          </span>

        </div>

        {blogs.length === 0 ? (
          <div className="author-empty">

            <div className="author-empty-icon">✍️</div>

            <h3>No published articles yet</h3>

            <p>
              {author.name} hasn't shared any articles with the
              community yet.
            </p>

            <Link to="/" className="author-home-link">
              Explore other articles
            </Link>

          </div>
        ) : (

          <div className="blog-grid">

            {blogs.map((blog) => (
              <article className="blog-card author-article-card" key={blog._id}>

                <div className="author-article-top">
                  <span className="author-article-category">
                    DEVBLOG ARTICLE
                  </span>

                  <span className="author-article-date">
                    {new Date(blog.createdAt).toLocaleDateString(
                      "en-US",
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }
                    )}
                  </span>
                </div>

                <h3>{blog.title}</h3>

                <p className="author-article-excerpt">
                  {blog.content?.slice(0, 180)}
                  {blog.content?.length > 180 ? "..." : ""}
                </p>

                <div className="blog-tags">
                  {blog.tags?.map((tag, index) => (
                    <span key={index} className="tag">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="author-blog-footer">

                  <span>By {author.name}</span>

                  <Link to={`/blog/${blog._id}`}>
                    Read Article <span>→</span>
                  </Link>

                </div>

              </article>
            ))}

          </div>
        )}

      </section>

      {/* BACK HOME */}
      <div className="author-back-home">
        <Link to="/">
          ← Back to Developer Feed
        </Link>
      </div>

    </div>
  );
}

export default AuthorProfile;
