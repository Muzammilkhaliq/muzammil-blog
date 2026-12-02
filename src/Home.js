
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import BlogList from "./BlogList";
import { supabase } from "./supabaseClient";

const OWNER_ID = "f95d38f2-dcaa-4066-841d-c8af4916707a";

const Home = () => {
  const [blogs, setBlogs] = useState(null);
  const [error, setError] = useState(null);
  const [isPending, setIsPending] = useState(true);
  const [isOwner, setIsOwner] = useState(false);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const articlesPerPage = 4;

  const categories = [
    "All",
    "Programming",
    "Web Development",
    "JavaScript",
    "Personal",
    "Other"
  ];

  // Check whether the logged-in user is the owner
  useEffect(() => {
    let mounted = true;

    const checkOwner = async () => {
      const { data: { user } } = await supabase.auth.getUser();

      if (mounted) {
        setIsOwner(user?.id === OWNER_ID);
      }
    };

    checkOwner();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsOwner(session?.user?.id === OWNER_ID);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Fetch articles from Supabase
  useEffect(() => {
    let ignore = false;

    const fetchBlogs = async () => {
      const { data, error } = await supabase
        .from("blogs")
        .select("*")
        .order("created_at", { ascending: false });

      if (ignore) return;

      if (error) {
        setError(error.message);
        setBlogs([]);
      } else {
        setBlogs(data);
      }

      setIsPending(false);
    };

    fetchBlogs();

    return () => {
      ignore = true;
    };
  }, []);

  // Filter Articles
  const filteredBlogs = blogs
    ? blogs.filter((blog) => {
        const matchesSearch =
          blog.title.toLowerCase().includes(search.toLowerCase()) ||
          blog.body.toLowerCase().includes(search.toLowerCase());

        const matchesCategory =
          category === "All" ||
          (blog.category || "Programming") === category;

        return matchesSearch && matchesCategory;
      })
    : [];

  // Reset page when search or category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, category]);

  // Pagination Logic
  const totalPages = Math.ceil(
    filteredBlogs.length / articlesPerPage
  );

  const lastIndex = currentPage * articlesPerPage;
  const firstIndex = lastIndex - articlesPerPage;

  const currentBlogs = filteredBlogs.slice(
    firstIndex,
    lastIndex
  );

  const handlePrevious = () => {
    setCurrentPage((previousPage) => previousPage - 1);
  };

  const handleNext = () => {
    setCurrentPage((previousPage) => previousPage + 1);
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">WELCOME TO MY BLOG</span>

          <h1>
            Ideas, stories & thoughts
            <span> worth sharing.</span>
          </h1>

          <p>
            A place where I share my learning journey,
            programming knowledge, personal thoughts and experiences.
          </p>

          <div className="hero-buttons">
            <a href="#latest" className="hero-primary">
              Explore Articles
            </a>

            {isOwner && (
              <Link to="/create" className="hero-secondary">
                Write a Blog
              </Link>
            )}
          </div>
        </div>

        <div className="hero-decoration">
          <div className="hero-card">
            <span className="decoration-icon">✦</span>
            <h3>Keep Learning.</h3>
            <p>Keep Growing.</p>
          </div>
        </div>
      </section>

      <section id="latest" className="latest-section">
        <div className="section-heading">
          <div>
            <span className="section-label">MY JOURNAL</span>
            <h2>Latest Articles</h2>
            <p>Explore my latest thoughts and stories.</p>
          </div>
        </div>

        <div className="blog-filters">
          <input
            type="search"
            placeholder="Search articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p className="status-message">
            Failed to load articles: {error}
          </p>
        )}

        {isPending && (
          <p className="status-message">Loading articles...</p>
        )}

        {!isPending && !error && blogs && (
          <>
            <p className="results-count">
              {filteredBlogs.length} article(s) found
            </p>

            {filteredBlogs.length > 0 ? (
              <>
                <BlogList
                  blogs={currentBlogs}
                  title="All Articles"
                />

                {totalPages > 1 && (
                  <div className="pagination">
                    <button
                      onClick={handlePrevious}
                      disabled={currentPage === 1}
                      className="pagination-button"
                    >
                      ← Previous
                    </button>

                    <div className="page-number">
                      Page {currentPage} of {totalPages}
                    </div>

                    <button
                      onClick={handleNext}
                      disabled={currentPage === totalPages}
                      className="pagination-button"
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            ) : (
              <p className="no-results">
                No articles found. Try another search or category.
              </p>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default Home;
