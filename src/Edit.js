
import { useState, useEffect } from "react";
import { useHistory, useParams, Link } from "react-router-dom";
import useFetch from "./usefetch";

const Edit = () => {
  const { id } = useParams();
  const history = useHistory();

  const { data: blog, isPending, error } = useFetch(
    "http://localhost:8000/blogs/" + id
  );

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [author, setAuthor] = useState("Muzammil");
  const [category, setCategory] = useState("Programming");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (blog) {
      setTitle(blog.title);
      setBody(blog.body);
      setAuthor(blog.author);
      setCategory(blog.category || "Programming");
    }
  }, [blog]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveError("");

    fetch("http://localhost:8000/blogs/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, author, category })
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not update article.");
        }

        history.push("/blogs/" + id);
      })
      .catch((err) => {
        setSaveError(err.message);
        setIsSaving(false);
      });
  };

  if (isPending) return <p className="status-message">Loading article...</p>;
  if (error) return <p className="status-message">{error}</p>;
  if (!blog) return <p className="status-message">Article not found.</p>;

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
