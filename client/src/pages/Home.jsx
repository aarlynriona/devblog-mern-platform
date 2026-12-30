
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { getReadingTime } from "../utils/readingTime";

function Home() {
  const [blogs, setBlogs] = useState([]);
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState("newest");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBlogs, setTotalBlogs] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  // FETCH BLOGS
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/blogs", {
          params: {
            search,
            tag,
            sort,
            page,
            limit: 6,
          },
        });

        setBlogs(response.data.blogs || []);
        setTotalBlogs(response.data.count || 0);
        setTotalPages(response.data.totalPages || 1);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load blogs. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    const delaySearch = setTimeout(fetchBlogs, 350);

    return () => clearTimeout(delaySearch);
  }, [search, tag, sort, page, retryKey]);

  // RESET PAGE WHEN FILTERS CHANGE
  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleTagChange = (value) => {
    setTag(value);
    setPage(1);
  };

  const handleSortChange = (value) => {
    setSort(value);
    setPage(1);
  };

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearch("");
    setTag("");
    setSort("newest");
    setPage(1);
  };

  const hasFilters = search || tag || sort !== "newest";

  // UNIQUE TAGS FROM CURRENT RESULTS
  const availableTags = [
    ...new Set(blogs.flatMap((blog) => blog.tags || [])),
  ].sort();

  // GENERATE PAGE NUMBERS
  const getPageNumbers = () => {
    const pages = [];

    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }

    return pages;
  };

  return (
    <div className="home-page">

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">

          <span className="hero-eyebrow">
            YOUR DEVELOPER COMMUNITY
          </span>

          <h1>
            Ideas worth sharing.
            <br />
            <span>Knowledge worth exploring.</span>
          </h1>

          <p>
            Discover tutorials, share your experiences and
            connect with developers through meaningful stories.
          </p>

          <div className="hero-actions">
            <Link to="/create" className="hero-primary-btn">
              Start Writing →
            </Link>

            <a href="#explore-blogs" className="hero-secondary-btn">
              Explore Blogs
            </a>
          </div>

        </div>

        <div className="hero-decoration">
          <div className="hero-code-card">
            <span>01 / SHARE YOUR KNOWLEDGE</span>

            <pre>{`function developer() {
  learn();
  build();
  share();
}`}</pre>

            <span className="code-success">
              const growth = "continuous";
            </span>
          </div>
        </div>
      </section>

      {/* SEARCH AND FILTER SECTION */}
      <section className="home-search-section">

        <div className="section-intro">
          <span className="section-eyebrow">
            DISCOVER SOMETHING NEW
          </span>

          <h2>Find your next read</h2>

          <p>
            Explore ideas and insights from the developer community.
          </p>
        </div>

        <div className="home-search-box">

          <div className="search-input-wrapper">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search by title or content..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
            />

            {search && (
              <button
                type="button"
                className="search-clear-icon"
                onClick={() => handleSearchChange("")}
              >
                ×
              </button>
            )}
          </div>

          <div className="search-input-wrapper tag-search-wrapper">
            <span>#</span>

            <input
              type="text"
              placeholder="Filter by tag..."
              value={tag}
              onChange={(e) => handleTagChange(e.target.value)}
            />

            {tag && (
              <button
                type="button"
                className="search-clear-icon"
                onClick={() => handleTagChange("")}
              >
                ×
              </button>
            )}
          </div>

          <div className="sort-wrapper">
            <label htmlFor="blog-sort">Sort by</label>

            <select
              id="blog-sort"
              value={sort}
              onChange={(e) => handleSortChange(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="alphabetical">A – Z</option>
            </select>
          </div>

          <button
            type="button"
            className="clear-filter-btn"
            onClick={clearFilters}
            disabled={!hasFilters}
          >
            Clear All
          </button>

        </div>

        {availableTags.length > 0 && (
          <div className="popular-tags">

            <span>Popular topics:</span>

            <button
              type="button"
              className={!tag ? "topic-active" : ""}
              onClick={() => handleTagChange("")}
            >
              All
            </button>

            {availableTags.map((item) => (
              <button
                type="button"
                key={item}
                className={
                  tag.toLowerCase() === item.toLowerCase()
                    ? "topic-active"
                    : ""
                }
                onClick={() => handleTagChange(item)}
              >
                {item}
              </button>
            ))}

          </div>
        )}

      </section>

      {/* BLOG FEED */}
      <section
        className="home-blogs-section"
        id="explore-blogs"
      >

        <div className="home-blogs-heading">

          <div>
            <span className="section-eyebrow">
              THE COMMUNITY FEED
            </span>

            <h2>Explore Blogs</h2>

            <p>
              Fresh perspectives, tutorials and developer stories.
            </p>
          </div>

          <span className="blog-count">
            {totalBlogs} {totalBlogs === 1 ? "Article" : "Articles"}
          </span>

        </div>

        {/* ACTIVE FILTERS */}
        {hasFilters && (
          <div className="active-filters">

            <span>Active filters:</span>

            {search && (
              <span className="active-filter-chip">
                Search: {search}
              </span>
            )}

            {tag && (
              <span className="active-filter-chip">
                Tag: {tag}
              </span>
            )}

            {sort !== "newest" && (
              <span className="active-filter-chip">
                Sort: {sort === "oldest" ? "Oldest" : "A–Z"}
              </span>
            )}

            <button type="button" onClick={clearFilters}>
              Reset
            </button>

          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="home-state">
            <div className="loading-spinner"></div>
            <p>Discovering articles...</p>
          </div>
        )}

        {/* ERROR */}
        {error && !loading && (
          <div className="home-state home-error">
            <h3>Something went wrong</h3>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setRetryKey((current) => current + 1)}
            >
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && blogs.length === 0 && (
          <div className="home-state empty-blog-state">

            <div className="empty-blog-icon">✍️</div>

            <h3>No articles found</h3>

            <p>
              Try another search or clear your filters to explore
              all published articles.
            </p>

            <button type="button" onClick={clearFilters}>
              Clear Filters
            </button>

          </div>
        )}

        {/* BLOG CARDS */}
        {!loading && !error && blogs.length > 0 && (
          <>
            <div className="blog-grid">

              {blogs.map((blog) => {
                const readingInfo = getReadingTime(blog.content || "");

                return (
                  <article
                    className="blog-card home-blog-card"
                    key={blog._id}
                  >

                    <div className="home-blog-content">

                      <div className="home-blog-top">
                        <span className="article-label">
                          DEVELOPER ARTICLE
                        </span>

                        <span className="article-dot">●</span>
                      </div>

                      <h3>
                        <Link to={`/blog/${blog._id}`}>
                          {blog.title}
                        </Link>
                      </h3>

                      <p className="home-blog-excerpt">
                        {blog.content?.slice(0, 170)}
                        {blog.content?.length > 170 ? "..." : ""}
                      </p>

                      {/* READING TIME, WORD COUNT AND VIEWS */}
                      <div className="blog-reading-info">

                        <span>
                          ◷ {readingInfo.minutes} min read
                        </span>

                        <span>
                          Aa {readingInfo.words.toLocaleString()} words
                        </span>

                        <span>
                          ◉ {(blog.views || 0).toLocaleString()} views
                        </span>

                      </div>

                      <div className="tags">
                        {blog.tags?.map((item, index) => (
                          <button
                            type="button"
                            key={index}
                            onClick={() => handleTagChange(item)}
                          >
                            {item}
                          </button>
                        ))}
                      </div>

                    </div>

                    {/* AUTHOR PROFILE */}
                    <div className="home-blog-footer">

                      {blog.author?._id ? (
                        <Link
                          to={`/author/${blog.author._id}`}
                          className="author-info author-profile-link"
                          aria-label={`View ${blog.author.name || "Developer"}'s profile`}
                        >
                          <div className="author-avatar">
                            {blog.author?.name?.charAt(0).toUpperCase() || "D"}
                          </div>

                          <div>
                            <strong>
                              {blog.author?.name || "Developer"}
                            </strong>

                            <span>View Author Profile ↗</span>
                          </div>
                        </Link>
                      ) : (
                        <div className="author-info">
                          <div className="author-avatar">D</div>

                          <div>
                            <strong>Developer</strong>
                            <span>Author</span>
                          </div>
                        </div>
                      )}

                      <Link
                        to={`/blog/${blog._id}`}
                        className="read-more-link"
                      >
                        Read Article →
                      </Link>

                    </div>

                  </article>
                );
              })}

            </div>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="blog-pagination">

                <button
                  type="button"
                  className="pagination-arrow"
                  disabled={page === 1 || loading}
                  onClick={() => {
                    setPage((current) => current - 1);
                    document.getElementById("explore-blogs")?.scrollIntoView({
                      behavior: "smooth",
                    });
                  }}
                >
                  ← Previous
                </button>

                <div className="pagination-numbers">
                  {getPageNumbers().map((pageNumber) => (
                    <button
                      type="button"
                      key={pageNumber}
                      className={
                        page === pageNumber ? "pagination-active" : ""
                      }
                      disabled={loading}
                      onClick={() => {
                        setPage(pageNumber);
                        document.getElementById("explore-blogs")?.scrollIntoView({
                          behavior: "smooth",
                        });
                      }}
                    >
                      {pageNumber}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="pagination-arrow"
                  disabled={page === totalPages || loading}
                  onClick={() => {
                    setPage((current) => current + 1);
                    document.getElementById("explore-blogs")?.scrollIntoView({
                      behavior: "smooth",
                    });
                  }}
                >
                  Next →
                </button>

              </div>
            )}

            <p className="pagination-info">
              Showing {((page - 1) * 6) + 1}–
              {Math.min(page * 6, totalBlogs)} of {totalBlogs} articles
            </p>
          </>
        )}

      </section>

      {/* BOTTOM CTA */}
      <section className="home-cta">

        <span>HAVE SOMETHING TO SHARE?</span>

        <h2>Your ideas deserve to be read.</h2>

        <p>
          Start writing and become part of the developer community.
        </p>

        <Link to="/create" className="hero-primary-btn">
          Create Your First Blog →
        </Link>

      </section>

    </div>
  );
}

export default Home;
