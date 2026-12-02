
import { useState, useEffect } from "react";
import { Link, useHistory, useParams } from "react-router-dom";
import { supabase } from "./supabaseClient";

const OWNER_ID = "f95d38f2-dcaa-4066-841d-c8af4916707a";

const BlogDetails = () => {
  const { id } = useParams();
  const history = useHistory();

  const [blog, setBlog] = useState(null);
  const [allBlogs, setAllBlogs] = useState([]);
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [readingProgress, setReadingProgress] = useState(0);
  const [shareStatus, setShareStatus] = useState("");

  // Check whether the logged-in user is the owner
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setIsOwner(data.user?.id === OWNER_ID);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsOwner(session?.user?.id === OWNER_ID);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch articles from Supabase
  useEffect(() => {
    let ignore = false;

    const fetchBlogs = async () => {
      setIsPending(true);
      setError("");

      const [articleResult, allBlogsResult] = await Promise.all([
        supabase
          .from("blogs")
          .select("*")
          .eq("id", id)
          .maybeSingle(),

        supabase
          .from("blogs")
          .select("*")
          .order("created_at", { ascending: false })
      ]);

      if (ignore) return;

      if (articleResult.error) {
        setError(articleResult.error.message);
      } else if (!articleResult.data) {
        setError("Article not found.");
      } else {
        setBlog(articleResult.data);
      }

      if (allBlogsResult.error) {
        setError(allBlogsResult.error.message);
      } else {
        setAllBlogs(allBlogsResult.data || []);
      }

      setIsPending(false);
    };

    fetchBlogs();

    return () => {
      ignore = true;
    };
  }, [id]);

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
    if (!blog) return;

    const articleUrl = window.location.href;

    const shareData = {
      title: blog.title,
      text: `Check out this article: ${blog.title}`,
      url: articleUrl
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(articleUrl);
      setShareStatus("Link Copied!");

      setTimeout(() => setShareStatus(""), 2500);
    } catch {
      window.prompt("Copy your article link:", articleUrl);
    }
  };

  // Delete Article
  const handleDelete = async () => {
    if (!blog || !isOwner) return;

    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this article?"
    );

    if (!confirmed) return;

    setIsDeleting(true);
    setError("");

    const { error: deleteError } = await supabase
      .from("blogs")
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError(deleteError.message);
      setIsDeleting(false);
      return;
    }

    history.push("/");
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
  const relatedBlogs = blog
    ? allBlogs
        .filter(
          (item) =>
            String(item.id) !== String(id) &&
            item.category === blog.category
        )
        .slice(0, 3)
    : [];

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

            <div className="article-header">
              <span className="article-label">
                BLOG ARTICLE
              </span>

              <h1>{blog.title}</h1>

              <p className="article-author">
                Written by <strong>{blog.author}</strong>
              </p>

              <p className="reading-time">
                {Math.max(
                  1,
                  Math.ceil(
                    blog.body.trim().split(/\s+/).length / 200
                  )
                )} min read
              </p>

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

              {/* Owner Controls */}
              {isOwner && (
                <div className="owner-article-actions">

                  <Link
                    to={`/edit/${id}`}
                    className="edit-button"
                  >
                    ✎ Edit Article
                  </Link>

                  <button
                    className="delete-button"
                    onClick={handleDelete}
                    disabled={isDeleting}
                  >
                    {isDeleting ? "Deleting..." : "Delete Article"}
                  </button>

                </div>
              )}

            </div>

            <div className="article-divider"></div>

            <div className="article-body">
              {blog.body.split("\n").map((paragraph, index) => (
                paragraph.trim() && (
                  <p key={index}>{paragraph}</p>
                )
              ))}
            </div>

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

          </article>
        </>
      )}

    </div>
  );
};

export default BlogDetails;
