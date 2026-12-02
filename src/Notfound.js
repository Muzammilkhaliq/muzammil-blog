
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="not-found">
      <span className="error-code">404</span>

      <h1>Oops! Page not found.</h1>

      <p>
        The page you are looking for doesn't exist,
        may have been moved, or is temporarily unavailable.
      </p>

      <Link to="/" className="hero-primary">
        ← Back to Homepage
      </Link>
    </div>
  );
};

export default NotFound;
