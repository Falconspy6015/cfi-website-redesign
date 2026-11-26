
import { useNavigate } from "react-router-dom";
import TransitionScreen from "../../components/TransitionScreen";
import "./Abhiyaan.css";
import Hotspot from "../../components/Hotspot";
import boltAsset from "../../assets/bolt.png"; // Replace with your actual filename
import { useEffect, useState } from "react";
import AbhiyaanGlossary from "./AbhiyaanGlossary";
import TeamExploreCards from "../../components/TeamExploreCards";
import FloorLocationCard from "../../components/FloorLocationCard";
import { useGlossaryState } from "../../context/GlossaryStateContext";
import boltVideo from "../../assets/videos/bolt-demo.mp4";

import abhiyaanWorkspace from "../../assets/raftar-workspace.png";

function Abhiyaan() {
  const navigate = useNavigate();
  const [transition, setTransition] = useState(null);
  const [boltOpen, setBoltOpen] = useState(false);
  const { glossaryOpen, setGlossaryOpen } = useGlossaryState();

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key?.toLowerCase() === "e" && !event.repeat) {
        setGlossaryOpen((open) => {
          const nextOpen = !open;
  
          if (nextOpen) {
            setBoltOpen(false);
          }
  
          return nextOpen;
        });
      }
  
      if (event.key === "Escape") {
        setGlossaryOpen(false);
        setBoltOpen(false);
      }
    };
  
    window.addEventListener("keydown", handleKeyDown);
  
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
    <main className="abhiyaan-environment">
      <img
        className="abhiyaan-background"
        src={abhiyaanWorkspace}
        alt="Abhiyaan workspace"
      />

      <div className="abhiyaan-overlay">

{!glossaryOpen && <TeamExploreCards currentTeam="Raftaar" />}

{/* BOLT interactive marker */}
<Hotspot
  asset={boltAsset}
  label="RFR26"
  style={{
    left: "53.5%",
    top: "64%",
    width: "0%",
  }}
  onClick={() => setBoltOpen(true)}
/>

{/* BOLT information popup */}
{boltOpen && (
  <div 
    className="bolt-popup-backdrop"
    onClick={() => setBoltOpen(false)}
    >
    <div
      className="bolt-popup"
     onClick = {(event) => event.stopPropagation()}
     >
    <button
      className="bolt-close"
      onClick={() => setBoltOpen(false)}
      aria-label="Close RFR26 details"
    >
      x
    </button>

    <div className="bolt-eyebrow">
      AUTONOMOUS FORMULA RACE CAR
    </div>

    <h2>RFR26<span>.</span></h2>

    <div className="bolt-video-container">
      <video
        src={boltVideo} // Replace with your actual video file path
        autoPlay
        muted
        controls
        playsInline
      />
    </div>

    <p className="bolt-description">
     RFR26 is Raftar team's 2026 autonomous formula race car, designed to compete in the Formula Student competitions.
      It features advanced autonomous navigation, perception, and mapping capabilities, allowing it to navigate complex race tracks with precision and speed. 
      The car has undergone extensive real-world testing to ensure reliability and performance in competitive environments.
    </p>

    <div className="bolt-features">
      <span>01 / AUTONOMOUS NAVIGATION</span>
      <span>02 / PERCEPTION & MAPPING</span>
      <span>03 / REAL-WORLD TESTING</span>
    </div>

</div>
  </div>
)}


        {/* Persistent CFI branding */}
       

               {/* Add workspace hotspots here */}

               {glossaryOpen && (
          <AbhiyaanGlossary currentTeam="Raftaar"
            onClose={() => setGlossaryOpen(false)}
          />
        )}
      </div>

      {transition && (
  <TransitionScreen
    destination="CFI"
    onComplete={() => navigate(transition.destination)}
  />
)}
    </main>
    {!glossaryOpen && !boltOpen && <FloorLocationCard name="Raftaar" floor="Ground floor" subtitle="Formula Student motorsport" accent="#83bd55" className="floor-location-card--team" />}
    </>
  );
}

export default Abhiyaan;
