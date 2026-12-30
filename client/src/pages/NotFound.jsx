
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="not-found-page">
      <div className="not-found-content">
        <span className="not-found-code">404</span>

        <h1>Oops! Page not found</h1>

        <p>
          The page you're looking for doesn't exist or may have been moved.
          Let's get you back to discovering great stories.
        </p>

        <div className="not-found-actions">
          <Link to="/" className="not-found-home">
            Back to Home
          </Link>

          <Link to="/tags" className="not-found-explore">
            Explore Topics
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
