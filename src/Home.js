
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import BlogList from "./BlogList";
import useFetch from "./usefetch";

const Home = () => {
  const { data: blogs, error } = useFetch(
    "http://localhost:8000/blogs"
  );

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

            <Link to="/create" className="hero-secondary">
              Write a Blog
            </Link>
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

        {/* Search and Category Filters */}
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
          <p className="status-message">{error}</p>
        )}

        {blogs && (
          <>
            <p className="results-count">
              {filteredBlogs.length} article(s) found
            </p>

            {filteredBlogs.length > 0 ? (
              <>
                {/* Current Page Articles */}
                <BlogList
                  blogs={currentBlogs}
                  title="All Articles"
                />

                {/* Pagination Controls */}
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