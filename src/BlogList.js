
import { Link } from "react-router-dom";

const BlogList = ({ blogs, title }) => {
  return (
    <div className="blog-list-section">
      <h2>{title}</h2>

      <div className="blog-list">
        {blogs.map((blog, index) => (
          <article className="blog-preview" key={blog.id}>
            <div className="blog-card-top">
              <span className="blog-category">ARTICLE</span>
              <span className="blog-number">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>

            <Link to={`/blogs/${blog.id}`}>
              <h3>{blog.title}</h3>
              <p className="blog-excerpt">
                {blog.body.length > 140
                  ? blog.body.substring(0, 140) + "..."
                  : blog.body}
              </p>
            </Link>

            <div className="blog-card-footer">
              <span>By {blog.author}</span>
              <Link to={`/blogs/${blog.id}`} className="read-more">
                Read article →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default BlogList;
