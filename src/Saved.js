
import { Link } from "react-router-dom";
import useFetch from "./usefetch";

const Saved = () => {
  const { data: blogs, isPending, error } = useFetch(
    "http://localhost:8000/blogs"
  );

  let savedIds = [];

  try {
    savedIds = JSON.parse(localStorage.getItem("savedArticles")) || [];
  } catch {
    savedIds = [];
  }

  const savedBlogs = blogs
    ? blogs.filter((blog) => savedIds.includes(String(blog.id)))
    : [];

  return (
    <div className="saved-page">
      <div className="saved-header">
        <span className="article-label">YOUR COLLECTION</span>
        <h1>Saved Articles</h1>
        <p>Your favourite articles, all in one place.</p>
      </div>

      {isPending && <p>Loading saved articles...</p>}

      {error && <p>{error}</p>}

      {!isPending && savedBlogs.length === 0 && (
        <div className="empty-saved">
          <h2>No saved articles yet</h2>
          <p>Explore the blog and save articles you enjoy.</p>
          <Link to="/" className="nav-create">
            Explore Articles
          </Link>
        </div>
      )}

      {savedBlogs.length > 0 && (
        <div className="saved-grid">
          {savedBlogs.map((blog) => (
            <article className="saved-card" key={blog.id}>
              <span>{blog.category || "ARTICLE"}</span>
              <h2>{blog.title}</h2>
              <p>
                {blog.body.length > 120
                  ? blog.body.substring(0, 120) + "..."
                  : blog.body}
              </p>
              <Link to={`/blogs/${blog.id}`}>
                Read Article →
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Saved;
