
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/");
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const initial = user?.name?.charAt(0).toUpperCase() || "U";

  return (
    <nav className="navbar">
      <Link to="/" className="logo" onClick={closeMenu}>
        DevBlog<span>.</span>
      </Link>

      <button
        type="button"
        className={`menu-toggle ${menuOpen ? "active" : ""}`}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <div className={`nav-links ${menuOpen ? "mobile-menu-open" : ""}`}>
        <Link to="/" onClick={closeMenu}>
          Home
        </Link>

        {isAuthenticated ? (
          <>
            <Link
              to="/create"
              className="write-btn"
              onClick={closeMenu}
            >
              + Write a Blog
            </Link>

            <Link to="/tags" onClick={closeMenu}>
              Explore Topics
            </Link>

            <Link
              to="/profile"
              className="nav-user"
              onClick={closeMenu}
            >
              <div className="nav-avatar">{initial}</div>
              <span>{user?.name || "My Profile"}</span>
            </Link>

            <button
              type="button"
              className="logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" onClick={closeMenu}>
              Login
            </Link>

            <Link
              to="/register"
              className="register-btn"
              onClick={closeMenu}
            >
              Get Started
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
