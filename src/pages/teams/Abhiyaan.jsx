
import { Link } from "react-router-dom";
import "./Abhiyaan.css";

const sections = [
  {
    number: "01",
    title: "About the Team",
    description:
      "Discover Abhiyaan, its mission, the people behind it, and the work happening within the team.",
  },
  {
    number: "02",
    title: "Projects & Achievements",
    description:
      "A space to showcase ongoing projects, competition results, technical milestones, and past achievements.",
  },
  {
    number: "03",
    title: "Join the Team",
    description:
      "Learn about the skills, opportunities, and recruitment process for becoming part of Abhiyaan.",
  },
];

function Abhiyaan() {
  return (
    <main className="abhiyaan-page">
      <nav className="abhiyaan-nav">
        <Link to="/" className="abhiyaan-brand">
          <span className="abhiyaan-brand-mark">CΦ</span>
          <span>CFI <small>IIT MADRAS</small></span>
        </Link>

        <Link to="/" className="abhiyaan-home">
          ← HOME
        </Link>
      </nav>

      <section className="abhiyaan-hero">
        <div className="abhiyaan-hero-content">
          <div className="abhiyaan-eyebrow">
            <span />
            COMPETITION TEAMS / 01
          </div>

          <h1>ABHIYAAN<span>.</span></h1>

          <p className="abhiyaan-subtitle">
            Engineering ideas into reality.
          </p>

          <p className="abhiyaan-intro">
            Welcome to the Abhiyaan team page at CFI, IIT Madras.
            Explore the team's work, projects, achievements, and
            opportunities to get involved.
          </p>

          <a href="#abhiyaan-sections" className="abhiyaan-cta">
            EXPLORE THE TEAM <span>↘</span>
          </a>
        </div>

        <div className="abhiyaan-hero-index">
          <span>CFI</span>
          <span>TEAM PROFILE</span>
        </div>
      </section>

      <section
        id="abhiyaan-sections"
        className="abhiyaan-sections"
      >
        <div className="abhiyaan-section-heading">
          <div>
            <span className="abhiyaan-eyebrow">GET TO KNOW US</span>
            <h2>Inside Abhiyaan</h2>
          </div>
          <span className="abhiyaan-section-count">03 SECTIONS</span>
        </div>

        <div className="abhiyaan-card-grid">
          {sections.map((section) => (
            <article className="abhiyaan-card" key={section.number}>
              <span className="abhiyaan-card-number">
                {section.number}
              </span>

              <h3>{section.title}</h3>
              <p>{section.description}</p>

              <span className="abhiyaan-card-arrow">↗</span>
            </article>
          ))}
        </div>
      </section>

      <footer className="abhiyaan-footer">
        <span>CENTRE FOR INNOVATION · IIT MADRAS</span>
        <Link to="/">BACK TO CFI HOME ↗</Link>
      </footer>
    </main>
  );
}

export default Abhiyaan;
