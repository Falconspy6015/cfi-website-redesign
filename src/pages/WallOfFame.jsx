
import { useEffect, useState } from "react";
import wofHero from "../assets/wof-hero.png";
import TrophyGlossary from "../components/TrophyGlossary";
import { useNavigate } from "react-router-dom";
import { useGlossaryState } from "../context/GlossaryStateContext";

function WallOfFame() {
  const { glossaryOpen, setGlossaryOpen } = useGlossaryState();
  const [selectedTrophyId, setSelectedTrophyId] = useState(1);
  const navigate = useNavigate();
  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target;
      const isTyping = target instanceof HTMLElement &&
        (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
      if (isTyping) return;

      if (event.key.toLowerCase() === "e") {
        event.preventDefault();
        setGlossaryOpen((open) => !open);
      }

      if (event.key === "Escape") setGlossaryOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
    <main className="wof-page">
      
      <div className="wof-environment">

        <img
          className={`wof-hero ${
            glossaryOpen ? "wof-hero--overview" : ""
          }`}
          src={wofHero}
          alt="CFI Wall of Fame"
        />
              <button
  className="wof-home-button"
  onClick={() => navigate("/")}
  aria-label="Return to home"
>
  ← HOME
</button>
{!glossaryOpen && (
  <button
    type="button"
    className="wof-landscape-glossary-launcher"
    onClick={() => {
      setSelectedTrophyId(1);
      setGlossaryOpen(true);
    }}
    aria-label="Open Trophy Glossary"
  >
    <span className="key-box">E</span>
    <span className="wof-landscape-launcher-copy">
      <strong>Trophy Glossary</strong>
      <small>Explore CFI achievements</small>
    </span>
    <span className="wof-landscape-launcher-arrow" aria-hidden="true">
      →
    </span>
  </button>
)}
        {!glossaryOpen && (
          <section className="wof-portrait-explore" aria-label="Explore Wall of Fame">
            <div className="wof-portrait-heading">
              <span>THE CFI LEGACY</span>
              <strong>Built by teams. Remembered by achievements.</strong>
            </div>
            <div className="wof-portrait-cards">
              {[
                { id: 1, icon: "✦", title: "Club Achievements", detail: "Design, craft and collaboration", tag: "CLUB" },
                { id: 2, icon: "⌘", title: "Autonomous Systems", detail: "Robotics and intelligent machines", tag: "ROBOTICS" },
                { id: 3, icon: "✧", title: "Innovation Awards", detail: "Ideas turned into impact", tag: "INNOVATION" },
                { id: 4, icon: "↗", title: "Competition Wins", detail: "Performance on the global stage", tag: "COMPETITION" },
              ].map((card) => (
                <button
                  type="button"
                  className="wof-portrait-card"
                  key={card.id}
                  onClick={() => { setSelectedTrophyId(card.id); setGlossaryOpen(true); }}
                >
                  <span className="wof-card-icon" aria-hidden="true">{card.icon}</span>
                  <span className="wof-card-tag">{card.tag}</span>
                  <strong>{card.title}</strong>
                  <small>{card.detail}</small>
                  <span className="wof-card-arrow" aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="wof-all-trophies"
              onClick={() => { setSelectedTrophyId(1); setGlossaryOpen(true); }}
            >
              <span className="key-box">E</span>
              <span><strong>Open Trophy Glossary</strong><small>Browse all awards and achievements</small></span>
              <span aria-hidden="true">→</span>
            </button>
          </section>
        )}

        {glossaryOpen && (
          <TrophyGlossary
            selectedTrophyId={selectedTrophyId}
            onClose={() => setGlossaryOpen(false)}
          />
        )}
      </div>
    </main>
    </>
  );
}

export default WallOfFame;
