
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

function Profile() {
  const [user, setUser] = useState(null);
  const [blogs, setBlogs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  // Dashboard tab
  const [activeTab, setActiveTab] = useState("all");

  // Fetch profile and blogs
  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const [profileResponse, blogsResponse] = await Promise.all([
        API.get("/auth/profile"),
        API.get("/blogs/my-blogs"),
      ]);

      const profileData = profileResponse.data;
      const profile = profileData.user || profileData;

      setUser(profile);
      setName(profile.name || "");
      setBio(profile.bio || "");
      setBlogs(blogsResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load profile. Please log in again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Update profile
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await API.put("/auth/profile", {
        name: name.trim(),
        bio: bio.trim(),
      });

      const updatedUser = response.data.user || response.data;

      setUser(updatedUser);
      setEditing(false);

      alert("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // Publish or move blog to drafts
  const handleStatusChange = async (blog) => {
    try {
      const newStatus =
        blog.status === "published" ? "draft" : "published";

      await API.put(`/blogs/${blog._id}`, {
        status: newStatus,
      });

      setBlogs((previousBlogs) =>
        previousBlogs.map((item) =>
          item._id === blog._id
            ? { ...item, status: newStatus }
            : item
        )
      );

      alert(
        newStatus === "published"
          ? "Blog published successfully!"
          : "Blog moved to drafts successfully!"
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update blog status."
      );
    }
  };

  // Delete blog
  const handleDelete = async (blogId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this blog?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/blogs/${blogId}`);

      setBlogs((previousBlogs) =>
        previousBlogs.filter((blog) => blog._id !== blogId)
      );

      alert("Blog deleted successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to delete blog."
      );
    }
  };

  if (loading) {
    return <p className="loading-message">Loading profile...</p>;
  }

  if (error && !user) {
    return <p className="profile-error">{error}</p>;
  }

  const publishedBlogs = blogs.filter(
    (blog) => blog.status === "published"
  );

  const draftBlogs = blogs.filter(
    (blog) => blog.status === "draft"
  );

  const publishedCount = publishedBlogs.length;
  const draftCount = draftBlogs.length;

  const filteredBlogs =
    activeTab === "published"
      ? publishedBlogs
      : activeTab === "drafts"
      ? draftBlogs
      : blogs;

  const tabs = [
    { id: "all", label: "All Blogs", count: blogs.length },
    { id: "published", label: "Published", count: publishedCount },
    { id: "drafts", label: "Drafts", count: draftCount },
  ];

  return (
    <div className="profile-container">

      {/* PROFILE HEADER */}
      <section className="profile-header">

        <div className="profile-heading">
          <div>
            <span className="profile-eyebrow">
              YOUR DEVELOPER SPACE
            </span>

            <h1>My Profile</h1>

            <p>
              Manage your account and your writing journey.
            </p>
          </div>

          {!editing && (
            <button
              className="profile-edit-btn"
              onClick={() => {
                setName(user?.name || "");
                setBio(user?.bio || "");
                setEditing(true);
              }}
            >
              Edit Profile
            </button>
          )}
        </div>

        {!editing ? (
          <div className="profile-user-info">
            <div className="profile-user-avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div>
              <h2>{user?.name}</h2>
              <p>{user?.email}</p>
              <p>{user?.bio || "No bio added yet."}</p>
            </div>
          </div>
        ) : (
          <form className="profile-form" onSubmit={handleUpdate}>

            <div className="profile-form-group">
              <label>Name</label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="profile-form-group">
              <label>Email</label>

              <input
                type="email"
                value={user?.email || ""}
                disabled
              />
            </div>

            <div className="profile-form-group">
              <label>Bio</label>

              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write something about yourself..."
                rows="4"
              />
            </div>

            {error && (
              <p className="profile-error">{error}</p>
            )}

            <div className="profile-form-actions">
              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  setName(user?.name || "");
                  setBio(user?.bio || "");
                  setEditing(false);
                  setError("");
                }}
              >
                Cancel
              </button>
            </div>

          </form>
        )}
      </section>

      {/* DASHBOARD STATISTICS */}
      <section className="profile-stats">

        <div className="stat-card">
          <p>Total Blogs</p>
          <h3>{blogs.length}</h3>
          <span>Your complete collection</span>
        </div>

        <div className="stat-card">
          <p>Published Articles</p>
          <h3>{publishedCount}</h3>
          <span>Visible to everyone</span>
        </div>

        <div className="stat-card">
          <p>Saved Drafts</p>
          <h3>{draftCount}</h3>
          <span>Work in progress</span>
        </div>

      </section>

      {/* MY BLOGS */}
      <section className="my-blogs-section">

        <div className="my-blogs-heading">
          <div>
            <span className="profile-eyebrow">
              YOUR CONTENT
            </span>

            <h2>My Writing Dashboard</h2>

            <p>
              Organize your published articles and unfinished drafts.
            </p>
          </div>

          <Link to="/create" className="write-btn">
            + Create Blog
          </Link>
        </div>

        {/* BLOG FILTER TABS */}
        <div className="profile-blog-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={
                activeTab === tab.id
                  ? "profile-tab active"
                  : "profile-tab"
              }
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              <span>{tab.count}</span>
            </button>
          ))}
        </div>

        {/* BLOG LIST */}
        {filteredBlogs.length === 0 ? (
          <div className="empty-state">

            {blogs.length === 0 ? (
              <>
                <div className="empty-state-icon">✍️</div>
                <h3>No blogs yet!</h3>
                <p>
                  Start sharing your ideas with the developer community.
                </p>

                <Link to="/create" className="write-btn">
                  Write Your First Blog
                </Link>
              </>
            ) : (
              <>
                <div className="empty-state-icon">
                  {activeTab === "drafts" ? "📝" : "📚"}
                </div>

                <h3>
                  {activeTab === "drafts"
                    ? "No saved drafts"
                    : "No published articles"}
                </h3>

                <p>
                  {activeTab === "drafts"
                    ? "Your unfinished articles will appear here."
                    : "Your published articles will appear here."}
                </p>

                <Link to="/create" className="write-btn">
                  Create a Blog
                </Link>
              </>
            )}

          </div>
        ) : (
          <div className="blog-grid">

            {filteredBlogs.map((blog) => (
              <article className="blog-card" key={blog._id}>

                <div className="blog-card-content">

                  <h3>{blog.title}</h3>

                  <p className="blog-excerpt">
                    {blog.content?.slice(0, 150)}
                    {blog.content?.length > 150 ? "..." : ""}
                  </p>

                  <div className="tags">
                    {blog.tags?.map((tag, index) => (
                      <span key={index}>{tag}</span>
                    ))}
                  </div>

                  <div className="blog-metadata">

                    <span
                      className={`status-badge ${
                        blog.status === "draft" ? "draft" : ""
                      }`}
                    >
                      {blog.status === "published"
                        ? "Published"
                        : "Draft"}
                    </span>

                    <p className="blog-date">
                      Created:{" "}
                      {new Date(blog.createdAt).toLocaleDateString()}
                    </p>

                  </div>
                </div>

                {/* BLOG ACTIONS */}
                <div className="profile-blog-actions">

                  {blog.status === "published" ? (
                    <Link
                      to={`/blog/${blog._id}`}
                      className="read-action"
                    >
                      Read Blog
                    </Link>
                  ) : (
                    <span className="action-placeholder">
                      Private Draft
                    </span>
                  )}

                  <Link
                    to={`/edit/${blog._id}`}
                    className="edit-action"
                  >
                    Edit Blog
                  </Link>

                  <button
                    type="button"
                    className="status-action"
                    onClick={() => handleStatusChange(blog)}
                  >
                    {blog.status === "published"
                      ? "Move to Draft"
                      : "Publish Blog"}
                  </button>

                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => handleDelete(blog._id)}
                  >
                    Delete
                  </button>

                </div>

              </article>
            ))}

          </div>
        )}

      </section>
    </div>
  );
}

export default Profile;
