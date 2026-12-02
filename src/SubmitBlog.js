
import { useState } from "react";
import { supabase } from "./supabaseClient";

const SubmitBlog = () => {
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Programming");
  const [body, setBody] = useState("");

  const [isPending, setIsPending] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setIsPending(true);
    setSuccess("");
    setError("");

    const { error } = await supabase
      .from("blog_submissions")
      .insert([
        {
          author_name: authorName.trim(),
          author_email: authorEmail.trim() || null,
          title: title.trim(),
          category,
          body: body.trim(),
          status: "pending"
        }
      ]);

    setIsPending(false);

    if (error) {
      setError("Your blog could not be submitted. Please try again.");
      console.error("Submission error:", error.message);
      return;
    }

    setSuccess(
      "Your blog has been submitted successfully! It will appear on the website after the owner's approval."
    );

    setAuthorName("");
    setAuthorEmail("");
    setTitle("");
    setCategory("Programming");
    setBody("");
  };

  return (
<div className="create-page submit-blog-page">      <div className="create-heading">
        <span className="section-label">WRITE FOR US</span>
        <h1>Submit Your Blog</h1>
        <p>
          Share your ideas and knowledge with our readers.
          Your article will be reviewed before publication.
        </p>
      </div>

      <form className="create-form" onSubmit={handleSubmit}>
        <label>Your Name</label>
        <input
          type="text"
          required
          maxLength="100"
          placeholder="Enter your name"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
        />

        <label>Email Address (Optional)</label>
        <input
          type="email"
          maxLength="255"
          placeholder="Enter your email"
          value={authorEmail}
          onChange={(e) => setAuthorEmail(e.target.value)}
        />

        <label>Blog Title</label>
        <input
          type="text"
          required
          maxLength="200"
          placeholder="Enter your blog title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <label>Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="Programming">Programming</option>
          <option value="Web Development">Web Development</option>
          <option value="JavaScript">JavaScript</option>
          <option value="Personal">Personal</option>
          <option value="Other">Other</option>
        </select>

        <label>Blog Content</label>
        <textarea
          required
          rows="12"
          placeholder="Write your complete blog here..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />

        {success && <p className="success-message">{success}</p>}
        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={isPending}>
          {isPending ? "Submitting..." : "Submit for Approval"}
        </button>
      </form>
    </div>
  );
};

export default SubmitBlog;
