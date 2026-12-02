
import { useState } from "react";
import { useHistory } from "react-router-dom";

const Create = () => {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [author, setAuthor] = useState("Muzammil");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
const [category, setCategory] = useState("Programming");
  const history = useHistory();

  const handleSubmit = (e) => {
    e.preventDefault();

    const blog = { title, body, author, category };

    setIsPending(true);
    setError("");

    fetch("http://localhost:8000/blogs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(blog)
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not create blog.");
        }

        return response.json();
      })
      .then(() => {
        history.push("/");
      })
      .catch((err) => {
        setError(err.message);
        setIsPending(false);
      });
  };

  return (
    <div className="create-page">
      <div className="create-heading">
        <span className="section-label">SHARE YOUR IDEAS</span>
        <h1>Create a New Article</h1>
        <p>Write something interesting and share it with the world.</p>
      </div>

      <form className="create-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Article Title</label>
          <input
            type="text"
            placeholder="Enter an interesting title..."
            required
            maxLength="100"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <small>{title.length}/100 characters</small>
        </div>

        <div className="form-group">
          <label>Article Content</label>
          <textarea
            placeholder="Start writing your story..."
            required
            rows="12"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <small>{body.length} characters</small>
        </div>
    <div className="form-group">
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
</div>
        <div className="form-group">
          <label>Author</label>
          <select
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          >
            <option value="Muzammil">Muzammil</option>
            <option value="Tahir">Tahir</option>
          </select>
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button type="button" className="cancel-button" onClick={() => history.push("/")}>
            Cancel
          </button>

          <button type="submit" className="publish-button" disabled={isPending}>
            {isPending ? "Publishing..." : "Publish Article →"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Create;
