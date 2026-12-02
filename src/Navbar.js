
import { Link, NavLink } from "react-router-dom";

const Navbar = ({ darkMode, toggleTheme }) => {
  return (
    <header className="site-header">
      <nav className="navbar">

        <Link to="/" className="brand">
          <span className="brand-icon">M</span>
          <span className="brand-name">
            Muzammil<span>Blog.</span>
          </span>
        </Link>

        <div className="nav-links">
          <NavLink
            exact
            to="/"
            className="nav-link"
            activeClassName="active"
          >
            Home
          </NavLink>
<NavLink
  to="/saved"
  className="nav-link"
  activeClassName="active"
>
  Saved
</NavLink>
          <NavLink
            to="/about"
            className="nav-link"
            activeClassName="active"
          >
            About
          </NavLink>

          <Link to="/create" className="nav-create">
            Write a Blog <span>+</span>
          </Link>

          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle dark and light mode"
            title="Change theme"
          >
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>

        </div>
      </nav>
    </header>
  );
};

export default Navbar;