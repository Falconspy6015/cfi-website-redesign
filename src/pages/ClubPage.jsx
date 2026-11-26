import { useEffect } from "react";
import clubWorkspace from "../assets/clubs-workspace-placeholder.png";
import FloorLocationCard from "../components/FloorLocationCard";
import ClubGlossary from "./ClubGlossary";
import { useGlossaryState } from "../context/GlossaryStateContext";
import "./ClubPage.css";

function ClubPage({ club, clubs }) {
  const { glossaryOpen, setGlossaryOpen } = useGlossaryState();

  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
      if (event.key?.toLowerCase() === "e" && !event.repeat) setGlossaryOpen((open) => !open);
      if (event.key === "Escape") setGlossaryOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
    <main className="club-environment" style={{ "--club-accent": club.accent || "#e65332" }}>
      <img className="club-background" src={clubWorkspace} alt="" />
      <div className="club-background-shade" />

      {glossaryOpen && <ClubGlossary club={club} clubs={clubs} onClose={() => setGlossaryOpen(false)} />}
    </main>
    {!glossaryOpen && <FloorLocationCard name={club.title} floor={club.floor} subtitle={club.category} accent={club.accent} />}
    </>
  );
}

export default ClubPage;
