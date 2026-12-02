
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./supabaseClient";

const OWNER_ID = "f95d38f2-dcaa-4066-841d-c8af4916707a";

const AdminSubmissions = () => {
  const [user, setUser] = useState(null);
  const [checkingUser, setCheckingUser] = useState(true);
  const [submissions, setSubmissions] = useState([]);
  const [publishedCount, setPublishedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Check owner access
  useEffect(() => {
    const checkOwner = async () => {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user || data.user.id !== OWNER_ID) {
        setUser(null);
      } else {
        setUser(data.user);
      }

      setCheckingUser(false);
    };

    checkOwner();
  }, []);

  // Fetch submissions and published blogs
  const fetchSubmissions = async () => {
    setLoading(true);
    setError("");

    const [submissionResult, blogResult] = await Promise.all([
      supabase
        .from("blog_submissions")
        .select("*")
        .order("submitted_at", { ascending: false }),

      supabase
        .from("blogs")
        .select("id", { count: "exact", head: true })
    ]);

    if (submissionResult.error) {
      setError("Could not load submissions. Please try again.");
      console.error(submissionResult.error.message);
    } else {
      setSubmissions(submissionResult.data || []);
      setCurrentPage(1);
    }

    if (blogResult.error) {
      setError("Could not load published blog statistics.");
      console.error(blogResult.error.message);
    } else {
      setPublishedCount(blogResult.count || 0);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (user?.id === OWNER_ID) {
      fetchSubmissions();
    }
  }, [user]);

  // Approve and publish
  const handleApprove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to approve and publish this blog?"
    );

    if (!confirmed) return;

    setProcessingId(id);
    setError("");
    setMessage("");

    const { error } = await supabase.rpc(
      "approve_blog_submission",
      { submission_id: id }
    );

    if (error) {
      setError("Approval failed: " + error.message);
    } else {
      setMessage("Blog approved and published successfully!");
      await fetchSubmissions();
    }

    setProcessingId(null);
  };

  // Reject submission
  const handleReject = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this submission?"
    );

    if (!confirmed) return;

    setProcessingId(id);
    setError("");
    setMessage("");

    const { error } = await supabase
      .from("blog_submissions")
      .update({ status: "rejected" })
      .eq("id", id)
      .eq("status", "pending");

    if (error) {
      setError("Rejection failed: " + error.message);
    } else {
      setMessage("Submission rejected successfully.");
      await fetchSubmissions();
    }

    setProcessingId(null);
  };

  // Dashboard statistics
  const pendingCount = submissions.filter(
    (blog) => blog.status === "pending"
  ).length;

  const approvedCount = submissions.filter(
    (blog) => blog.status === "approved"
  ).length;

  const rejectedCount = submissions.filter(
    (blog) => blog.status === "rejected"
  ).length;

  // Available categories
  const categories = [
    ...new Set(submissions.map((blog) => blog.category || "Other"))
  ];

  // Search and filter submissions
  const filteredSubmissions = submissions.filter((blog) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesStatus =
      filter === "all" || blog.status === filter;

    const matchesSearch =
      (blog.title || "").toLowerCase().includes(search) ||
      (blog.author_name || "").toLowerCase().includes(search);

    const matchesCategory =
      categoryFilter === "all" ||
      (blog.category || "Other") === categoryFilter;

    return matchesStatus && matchesSearch && matchesCategory;
  });

  // Pagination
  const totalPages = Math.ceil(
    filteredSubmissions.length / itemsPerPage
  );

  const paginatedSubmissions = filteredSubmissions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset page when filters or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [filter, searchTerm, categoryFilter]);

  // Access checking
  if (checkingUser) {
    return (
      <div className="admin-submissions-page">
        Checking access...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="admin-submissions-page">
        <h1>Owner Access Required</h1>
        <p>Please log in with your owner account to access this dashboard.</p>
        <Link to="/login">Go to Owner Login</Link>
      </div>
    );
  }

  return (
    <div className="admin-submissions-page">

      {/* Dashboard Header */}
      <div className="admin-submissions-heading">
        <span>OWNER PANEL</span>
        <h1>Dashboard Overview</h1>
        <p>Manage your published articles and visitor submissions.</p>
      </div>

      {/* Statistics */}
      <div className="admin-stats-grid">

        <div className="admin-stat-card">
          <span className="admin-stat-icon">📚</span>
          <div>
            <p>Published Blogs</p>
            <h2>{publishedCount}</h2>
          </div>
        </div>

        <div className="admin-stat-card pending-stat">
          <span className="admin-stat-icon">⏳</span>
          <div>
            <p>Pending Submissions</p>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        <div className="admin-stat-card approved-stat">
          <span className="admin-stat-icon">✓</span>
          <div>
            <p>Approved Submissions</p>
            <h2>{approvedCount}</h2>
          </div>
        </div>

        <div className="admin-stat-card rejected-stat">
          <span className="admin-stat-icon">✕</span>
          <div>
            <p>Rejected Submissions</p>
            <h2>{rejectedCount}</h2>
          </div>
        </div>

      </div>

      {/* Submission History Heading */}
      <div className="admin-history-heading">
        <div>
          <h2>Submission History</h2>
          <p>Review and manage all visitor submissions.</p>
        </div>

        <button
          className="refresh-submissions"
          onClick={fetchSubmissions}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      {/* Messages */}
      {message && <p className="success-message">{message}</p>}
      {error && <p className="error">{error}</p>}

      {/* Status Filters */}
      <div className="admin-filter-bar">
        {[
          { value: "all", label: "All Submissions" },
          { value: "pending", label: "Pending" },
          { value: "approved", label: "Approved" },
          { value: "rejected", label: "Rejected" }
        ].map((item) => (
          <button
            key={item.value}
            className={filter === item.value ? "active-filter" : ""}
            onClick={() => setFilter(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Search and Category Filter */}
      <div className="admin-search-filters">

        <input
          type="text"
          placeholder="Search by blog title or author..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">All Categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

      </div>

      {/* Submission Cards */}
      {loading ? (
        <p>Loading submissions...</p>
      ) : filteredSubmissions.length === 0 ? (
        <div className="no-submissions">
          <h3>No submissions found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      ) : (
        <>
          <div className="submission-list">

            {paginatedSubmissions.map((blog) => (
              <article className="submission-card" key={blog.id}>

                <div className="submission-meta">
                  <span>{blog.category || "Other"}</span>

                  <span>
                    {new Date(blog.submitted_at).toLocaleString()}
                  </span>
                </div>

                <div className="submission-title-row">
                  <h2>{blog.title}</h2>

                  <span className={`submission-status status-${blog.status}`}>
                    {blog.status}
                  </span>
                </div>

                <p className="submission-author">
                  Submitted by: <strong>{blog.author_name}</strong>
                </p>

                {blog.author_email && (
                  <p>Email: {blog.author_email}</p>
                )}

                <div className="submission-content">
                  {blog.body}
                </div>

                {blog.status === "pending" && (
                  <div className="submission-actions">

                    <button
                      onClick={() => handleApprove(blog.id)}
                      disabled={processingId === blog.id}
                    >
                      {processingId === blog.id
                        ? "Processing..."
                        : "✓ Approve & Publish"}
                    </button>

                    <button
                      className="reject-button"
                      onClick={() => handleReject(blog.id)}
                      disabled={processingId === blog.id}
                    >
                      Reject
                    </button>

                  </div>
                )}

              </article>
            ))}

          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="admin-pagination">

              <button
                onClick={() => setCurrentPage((page) => page - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </button>

              <span>
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage((page) => page + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </button>

            </div>
          )}
        </>
      )}

    </div>
  );
};

export default AdminSubmissions;
