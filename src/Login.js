
import { useState } from "react";
import { Link, useHistory } from "react-router-dom";
import { supabase } from "./supabaseClient";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  const history = useHistory();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsPending(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setIsPending(false);

    if (error) {
      setError("Invalid email or password. Please try again.");
      return;
    }

    history.push("/");
  };

  return (
    <div className="owner-login-page">
      <div className="owner-login-card">

        <Link to="/" className="login-brand">
          <span className="brand-icon">M</span>
          <span className="brand-name">
            Muzammil<span>Blog.</span>
          </span>
        </Link>

        <div className="login-heading">
          <div className="login-icon">✦</div>
          <h2>Welcome Back</h2>
          <p>Sign in to manage your articles and content.</p>
        </div>

        <form onSubmit={handleSubmit} className="owner-login-form">

          <div className="login-field">
            <label htmlFor="owner-email">Email Address</label>
            <input
              id="owner-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="login-field">
            <label htmlFor="owner-password">Password</label>

            <div className="password-wrapper">
              <input
                id="owner-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <p className="login-error">{error}</p>
          )}

          <button
            type="submit"
            className="owner-login-button"
            disabled={isPending}
          >
            {isPending ? "Signing in..." : "Sign In →"}
          </button>

        </form>

        <div className="login-footer">
          <Link to="/">← Back to Website</Link>
          <p>© {new Date().getFullYear()} MuzammilBlog</p>
        </div>

      </div>
    </div>
  );
};

export default Login;
