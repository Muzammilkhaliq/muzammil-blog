
import { Link } from "react-router-dom";

const About = () => {
  return (
    <div className="about-page">
      <section className="about-hero">
        <span className="section-label">GET TO KNOW ME</span>
        <h1>Every developer has a story.</h1>
        <p>
          Welcome to my blog — a place where technology,
          creativity and learning come together.
        </p>
      </section>

      <section className="about-content">
        <div>
          <span className="section-label">ABOUT THIS BLOG</span>
          <h2>A little space for big ideas.</h2>
        </div>

        <p>
          This blog is my personal space to share what I learn,
          explore new technologies and document my journey in
          software development.
        </p>

        <p>
          From programming concepts to personal experiences,
          I believe every idea is worth exploring and every
          learning experience is worth sharing.
        </p>
      </section>

      <section className="about-bottom">
        <h2>Let's keep learning together.</h2>
        <p>Explore the articles or share something of your own.</p>
        <Link to="/" className="hero-primary">Explore Articles →</Link>
      </section>
    </div>
  );
};

export default About;
