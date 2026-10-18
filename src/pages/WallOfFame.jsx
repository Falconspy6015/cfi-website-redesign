
import { useEffect, useState } from "react";
import wofHero from "../assets/wof-hero.png";
import TrophyGlossary from "../components/TrophyGlossary";
import { useNavigate } from "react-router-dom";

function WallOfFame() {
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const navigate = useNavigate();
  <TrophyGlossary
  onClose={() => setGlossaryOpen(false)}
  onHome={() => navigate("/")}
  
/>


  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key.toLowerCase() === "e") {
        setGlossaryOpen((open) => !open);
      }

      if (event.key === "Escape") {
        setGlossaryOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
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
          <div className="wof-interaction-prompt">
            
            <span className="key-box">E</span>
            <div>
              <strong>Trophy Glossary</strong>
              <small>
                Explore our journey, one achievement at a time.
              </small>
            </div>
          </div>
        )}

        {glossaryOpen && (
          <TrophyGlossary
            onClose={() => setGlossaryOpen(false)}
          />
        )}
      </div>
    </main>
  );
}

export default WallOfFame;
