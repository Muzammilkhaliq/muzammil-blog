
import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { supabase } from "./supabaseClient";

const Navbar = ({ darkMode, toggleTheme }) => {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Could not log out. Please try again.");
    } else {
      closeMenu();
    }
  };

  return (
    <header className="site-header">
      <nav className="navbar">

        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon">M</span>
          <span className="brand-name">
            Muzammil<span>Blog.</span>
          </span>
        </Link>

        <button
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <div className={`nav-links ${menuOpen ? "mobile-open" : ""}`}>

          <NavLink exact to="/" className="nav-link"
            activeClassName="active" onClick={closeMenu}>
            Home
          </NavLink>

          <NavLink to="/saved" className="nav-link"
            activeClassName="active" onClick={closeMenu}>
            Saved
          </NavLink>

          <NavLink to="/about" className="nav-link"
            activeClassName="active" onClick={closeMenu}>
            About
          </NavLink>

          {/* Public blog submission link */}
          <Link
            to="/submit-blog"
            className="nav-create"
            onClick={closeMenu}
          >
            Submit a Blog <span>+</span>
          </Link>

          {user ? (
            <>
              {user.id === "f95d38f2-dcaa-4066-841d-c8af4916707a" && (
                <Link
                  to="/admin-submissions"
                  className="nav-create"
                  onClick={closeMenu}
                >
                  Approval Dashboard
                </Link>
              )}

              <button className="theme-toggle" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="nav-create" onClick={closeMenu}>
              Owner Login
            </Link>
          )}

          <button
            className="theme-toggle"
            onClick={() => {
              toggleTheme();
              closeMenu();
            }}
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
