
import { useState, useEffect } from "react";
import { Link, useHistory, useParams } from "react-router-dom";
import useFetch from "./usefetch";

const BlogDetails = () => {
  const { id } = useParams();
  const history = useHistory();

  // Fetch current article
  const { data: blog, error, isPending } = useFetch(
    "http://localhost:8000/blogs/" + id
  );

  // Fetch all articles
  const { data: allBlogs } = useFetch(
    "http://localhost:8000/blogs"
  );

  const [isDeleting, setIsDeleting] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const [shareStatus, setShareStatus] = useState("");

  // Bookmark State
  const [savedArticles, setSavedArticles] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("savedArticles")) || [];
    } catch {
      return [];
    }
  });

  const isSaved = savedArticles.includes(String(id));

  // Save or Remove Bookmark
  const toggleBookmark = () => {
    const updatedArticles = isSaved
      ? savedArticles.filter((savedId) => savedId !== String(id))
      : [...savedArticles, String(id)];

    setSavedArticles(updatedArticles);

    localStorage.setItem(
      "savedArticles",
      JSON.stringify(updatedArticles)
    );
  };

  // Share Article
  const handleShare = async () => {
    const articleUrl = window.location.href;

    const shareData = {
      title: blog.title,
      text: `Check out this article: ${blog.title}`,
      url: articleUrl
    };

    // Try native sharing first
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        // Do not show an error if the user cancels sharing
        if (error.name === "AbortError") {
          return;
        }
      }
    }

    // Copy link if native sharing is unavailable
    try {
      await navigator.clipboard.writeText(articleUrl);
      setShareStatus("Link Copied!");

      setTimeout(() => {
        setShareStatus("");
      }, 2500);
    } catch {
      window.prompt("Copy your article link:", articleUrl);
    }
  };

  // Reading Progress Logic
  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY;

      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;

      const progress =
        scrollableHeight > 0
          ? (scrollTop / scrollableHeight) * 100
          : 0;

      setReadingProgress(Math.min(100, Math.max(0, progress)));
    };

    window.addEventListener("scroll", updateProgress);
    window.addEventListener("resize", updateProgress);

    updateProgress();

    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [id, blog]);

  // Find Related Articles
  const relatedBlogs = allBlogs && blog
    ? allBlogs
        .filter(
          (item) =>
            String(item.id) !== id &&
            item.category === blog.category
        )
        .slice(0, 3)
    : [];

  // Delete Article Logic
  const handleDelete = () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this article?"
    );

    if (!confirmDelete) return;

    setIsDeleting(true);

    fetch("http://localhost:8000/blogs/" + id, {
      method: "DELETE"
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not delete the article.");
        }

        history.push("/");
      })
      .catch(() => {
        setIsDeleting(false);
        alert("Something went wrong. Please try again.");
      });
  };

  return (
    <div className="blog-details">

      {isPending && (
        <p className="status-message">Loading article...</p>
      )}

      {error && (
        <p className="status-message">{error}</p>
      )}

      {blog && (
        <>
          {/* Reading Progress Bar */}
          <div className="reading-progress-track">
            <div
              className="reading-progress-bar"
              style={{ width: `${readingProgress}%` }}
            ></div>
          </div>

          <article className="article-container">

            <Link to="/" className="back-link">
              ← Back to articles
            </Link>

            {/* Article Header */}
            <div className="article-header">
              <span className="article-label">
                BLOG ARTICLE
              </span>

              <h1>{blog.title}</h1>

              <p className="article-author">
                Written by <strong>{blog.author}</strong>
              </p>

              {/* Estimated Reading Time */}
              <p className="reading-time">
                {Math.max(
                  1,
                  Math.ceil(
                    blog.body.trim().split(/\s+/).length / 200
                  )
                )} min read
              </p>

              {/* Bookmark and Share Buttons */}
              <div className="article-extra-actions">

                <button
                  className={`bookmark-button ${isSaved ? "saved" : ""}`}
                  onClick={toggleBookmark}
                >
                  {isSaved ? "♥ Saved Article" : "♡ Save Article"}
                </button>

                <button
                  className="share-button"
                  onClick={handleShare}
                >
                  ↗ {shareStatus || "Share Article"}
                </button>

              </div>
            </div>

            <div className="article-divider"></div>

            {/* Article Content */}
            <div className="article-body">
              {blog.body.split("\n").map((paragraph, index) => (
                paragraph.trim() && (
                  <p key={index}>{paragraph}</p>
                )
              ))}
            </div>

            {/* Related Articles */}
            {relatedBlogs.length > 0 && (
              <section className="related-articles">
                <h2>Related Articles</h2>

                <p className="related-description">
                  You might also enjoy these articles.
                </p>

                <div className="related-grid">
                  {relatedBlogs.map((item) => (
                    <Link
                      to={`/blogs/${item.id}`}
                      className="related-card"
                      key={item.id}
                    >
                      <span>
                        {item.category || "ARTICLE"}
                      </span>

                      <h3>{item.title}</h3>

                      <p>
                        {item.body.length > 100
                          ? item.body.substring(0, 100) + "..."
                          : item.body}
                      </p>

                      <strong>Read Article →</strong>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Edit and Delete Actions */}
            <div className="article-actions">
              <Link
                to={`/edit/${blog.id}`}
                className="edit-button"
              >
                Edit Article
              </Link>

              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="delete-button"
              >
                {isDeleting ? "Deleting..." : "Delete Article"}
              </button>
            </div>

          </article>
        </>
      )}

    </div>
  );
};

export default BlogDetails;