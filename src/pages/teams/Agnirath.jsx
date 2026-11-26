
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

import abhiyaanWorkspace from "../../assets/abhiyaan-workspace.png";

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

{!glossaryOpen && <TeamExploreCards currentTeam="Agnirath" />}

{/* BOLT interactive marker */}
<Hotspot
  asset={boltAsset}
  label="BOLT"
  style={{
    left: "13.5%",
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
      aria-label="Close BOLT details"
    >
      x
    </button>

    <div className="bolt-eyebrow">
      AUTONOMOUS CAMPUS BUGGY
    </div>

    <h2>BOLT<span>.</span></h2>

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
      BOLT is Abhiyaan's autonomous campus buggy, built to
      explore autonomous mobility through real-world testing.
      It provides a platform for developing and validating
      perception, mapping, navigation and control systems.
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
          <AbhiyaanGlossary currentTeam="Agnirath"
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
    {!glossaryOpen && !boltOpen && <FloorLocationCard name="Agnirath" floor="Ground floor" subtitle="Solar vehicle engineering" accent="#7c9cff" className="floor-location-card--team" />}
    </>
  );
}

export default Abhiyaan;
