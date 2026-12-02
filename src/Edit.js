
import { useState, useEffect } from "react";
import { useHistory, useParams, Link } from "react-router-dom";
import { supabase } from "./supabaseClient";

const Edit = () => {
  const { id } = useParams();
  const history = useHistory();

  const [blog, setBlog] = useState(null);
  const [isPending, setIsPending] = useState(true);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [author, setAuthor] = useState("Muzammil");
  const [category, setCategory] = useState("Programming");

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Fetch article from Supabase
  useEffect(() => {
    let ignore = false;

    const fetchBlog = async () => {
      setIsPending(true);
      setError("");

      const { data, error } = await supabase
        .from("blogs")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (ignore) return;

      if (error) {
        setError(error.message);
      } else if (!data) {
        setError("Article not found.");
      } else {
        setBlog(data);
        setTitle(data.title);
        setBody(data.body);
        setAuthor(data.author);
        setCategory(data.category || "Programming");
      }

      setIsPending(false);
    };

    fetchBlog();

    return () => {
      ignore = true;
    };
  }, [id]);

  // Update article in Supabase
  const handleSubmit = async (e) => {
    e.preventDefault();

    setIsSaving(true);
    setSaveError("");

    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError || !user) {
      setSaveError("Please log in as the website owner before editing.");
      setIsSaving(false);
      return;
    }

    const { error } = await supabase
      .from("blogs")
      .update({
        title,
        body,
        author,
        category,
        updated_at: new Date().toISOString()
      })
      .eq("id", id);

    if (error) {
      setSaveError(error.message);
      setIsSaving(false);
      return;
    }

    history.push("/blogs/" + id);
  };

  if (isPending) {
    return <p className="status-message">Loading article...</p>;
  }

  if (error) {
    return <p className="status-message">{error}</p>;
  }

  if (!blog) {
    return <p className="status-message">Article not found.</p>;
  }

  return (
    <div className="create edit-page">
      <div className="form-heading">
        <span className="section-label">UPDATE YOUR CONTENT</span>
        <h2>Edit Your Article</h2>
        <p>Make changes to your article and keep your readers updated.</p>
      </div>

      <form onSubmit={handleSubmit} className="blog-form">
        <label>Article Title</label>
        <input
          type="text"
          required
          placeholder="Enter an interesting title"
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

        <label>Article Content</label>
        <textarea
          required
          rows="12"
          placeholder="Write your article here..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />

        <label>Author</label>
        <select
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        >
          <option value="Muzammil">Muzammil</option>
          <option value="Tahir">Tahir</option>
          <option value="Saad">Saad</option>
          <option value="Mubashir">Mubashir</option>
        </select>

        {saveError && (
          <p className="status-message">{saveError}</p>
        )}

        <div className="form-actions">
          <button type="submit" disabled={isSaving}>
            {isSaving ? "Saving Changes..." : "Save Changes"}
          </button>

          <Link to={`/blogs/${id}`} className="cancel-button">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
};

export default Edit;
