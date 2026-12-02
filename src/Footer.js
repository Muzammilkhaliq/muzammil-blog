
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div>
          <Link to="/" className="footer-brand">
            Muzammil<span>Blog.</span>
          </Link>
          <p>Ideas, stories and thoughts worth sharing.</p>
        </div>

        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/create">Write a Blog</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Muzammil Blog. All rights reserved.</p>
        <p>Built with React ❤️</p>
      </div>
    </footer>
  );
};

export default Footer;
