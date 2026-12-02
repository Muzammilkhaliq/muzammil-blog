
import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { supabase } from "./supabaseClient";

const Navbar = ({ darkMode, toggleTheme }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check whether owner is already logged in
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });

    // Listen for login and logout changes
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Logout
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Could not log out. Please try again.");
    }
  };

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

          {user ? (
            <>
              <Link to="/create" className="nav-create">
                Write a Blog <span>+</span>
              </Link>

              <button
                className="theme-toggle"
                onClick={handleLogout}
                title="Log out"
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="nav-create">
              Owner Login
            </Link>
          )}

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
