import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import donorHero from "../assets/donor-wall-hero.png";
import { useGlossaryState } from "../context/GlossaryStateContext";
import "./DonorWall.css";

const supporterAreas = [
  {
    id: "community",
    icon: "✦",
    tag: "THE CFI COMMUNITY",
    title: "People who make CFI possible",
    detail: "Individuals and alumni",
    description: "A place to recognize the people whose generosity helps student ideas move from concept to creation.",
  },
  {
    id: "partners",
    icon: "⌘",
    tag: "PARTNERS",
    title: "Organizations and partners",
    detail: "Organizations supporting innovation",
    description: "A space for organizations that contribute to the Centre for Innovation and its student community.",
  },
  {
    id: "spaces",
    icon: "▧",
    tag: "SPACES & TOOLS",
    title: "Spaces, tools and infrastructure",
    detail: "Resources that help teams build",
    description: "Highlighting the resources and infrastructure that give students room to experiment, prototype and build.",
  },
  {
    id: "projects",
    icon: "↗",
    tag: "STUDENT PROJECTS",
    title: "Ideas supported at CFI",
    detail: "Student-led work and opportunities",
    description: "Connecting support for CFI with the projects, teams and student experiences it makes possible.",
  },
];

function DonorWall() {
  const { glossaryOpen, setGlossaryOpen } = useGlossaryState();
  const [selectedAreaId, setSelectedAreaId] = useState("community");
  const navigate = useNavigate();
  const selectedArea = supporterAreas.find((area) => area.id === selectedAreaId) || supporterAreas[0];

  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
      if (event.key.toLowerCase() === "e") {
        event.preventDefault();
        setGlossaryOpen((open) => !open);
      }
      if (event.key === "Escape") setGlossaryOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setGlossaryOpen]);

  const openArea = (id) => {
    setSelectedAreaId(id);
    setGlossaryOpen(true);
  };

  return (
    <main className="wof-page donor-wall-page">
      <div className="wof-environment donor-wall-environment">
        <img className={`wof-hero ${glossaryOpen ? "wof-hero--overview" : ""}`} src={donorHero} alt="Donor Wall at the Centre for Innovation" />

        <button className="wof-home-button" onClick={() => navigate("/")} aria-label="Return to home">← HOME</button>

        {!glossaryOpen && (
          <button className="wof-landscape-glossary-launcher donor-directory-launcher" type="button" onClick={() => setGlossaryOpen(true)} aria-label="Open supporter directory">
            <span className="key-box">E</span>
            <span className="wof-landscape-launcher-copy"><strong>Supporter Directory</strong><small>Explore the CFI community</small></span>
            <span className="wof-landscape-launcher-arrow" aria-hidden="true">→</span>
          </button>
        )}

        {!glossaryOpen && (
          <section className="wof-portrait-explore donor-portrait-explore" aria-label="Explore the Donor Wall">
            <div className="wof-portrait-heading">
              <span>THE PEOPLE BEHIND THE PROGRESS</span>
              <strong>Every idea needs a community behind it.</strong>
            </div>
            <div className="wof-portrait-cards">
              {supporterAreas.map((area) => (
                <button type="button" className="wof-portrait-card" key={area.id} onClick={() => openArea(area.id)}>
                  <span className="wof-card-icon" aria-hidden="true">{area.icon}</span>
                  <span className="wof-card-tag">{area.tag}</span>
                  <strong>{area.title}</strong>
                  <small>{area.detail}</small>
                  <span className="wof-card-arrow" aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
            <button className="wof-all-trophies donor-all-supporters" type="button" onClick={() => openArea("community")}>
              <span className="key-box">E</span>
              <span><strong>Explore the Donor Wall</strong><small>Learn how support strengthens CFI</small></span>
              <span aria-hidden="true">→</span>
            </button>
          </section>
        )}

        {glossaryOpen && (
          <section className="donor-directory" aria-label="Supporter directory">
            <header className="donor-directory-header">
              <div><span>CFI · GROUND FLOOR</span><h1>Donor Wall</h1><p>Recognizing the community that supports student-led innovation.</p></div>
              <button type="button" onClick={() => setGlossaryOpen(false)} aria-label="Close supporter directory"><span className="key-box">E</span><span>VIEW THE WALL</span></button>
            </header>
            <div className="donor-directory-body">
              <nav className="donor-directory-categories" aria-label="Support areas">
                <p>EXPLORE BY AREA</p>
                {supporterAreas.map((area) => (
                  <button type="button" key={area.id} className={area.id === selectedAreaId ? "is-selected" : ""} onClick={() => setSelectedAreaId(area.id)}>
                    <span aria-hidden="true">{area.icon}</span><span>{area.title}</span><b aria-hidden="true">↗</b>
                  </button>
                ))}
              </nav>
              <div className="donor-directory-list">
                <div className="donor-directory-section-heading"><span>01 — 04 / SUPPORT AT CFI</span><h2>Ways the community makes a difference</h2></div>
                {supporterAreas.map((area, index) => (
                  <button type="button" key={area.id} className={`donor-directory-row ${area.id === selectedAreaId ? "is-selected" : ""}`} onClick={() => setSelectedAreaId(area.id)}>
                    <span className="donor-directory-number">0{index + 1}</span><span><strong>{area.title}</strong><small>{area.detail}</small></span><span className="donor-directory-row-arrow" aria-hidden="true">↗</span>
                  </button>
                ))}
              </div>
              <article className="donor-directory-detail">
                <span>{selectedArea.tag}</span><div className="donor-detail-icon" aria-hidden="true">{selectedArea.icon}</div>
                <h2>{selectedArea.title}</h2><p>{selectedArea.description}</p>
                <Link to="/wall-of-fame">Explore the CFI legacy <span aria-hidden="true">↗</span></Link>
              </article>
            </div>
            <footer className="donor-directory-footer"><span>Centre for Innovation · IIT Madras</span><Link to="/teams/Abhiyaan">Explore CFI teams <span aria-hidden="true">↗</span></Link></footer>
          </section>
        )}
      </div>
    </main>
  );
}

export default DonorWall;
