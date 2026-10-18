import eventsMarker from "../assets/markers/events-marker.gif";
import clubsMarker from "../assets/markers/clubs.png";
import mediaMarker from "../assets/markers/media.png";
import hubMarker from "../assets/markers/hub.png";
import labsMarker from "../assets/markers/lift.gif";
import heroImage from "../assets/cfi-hero.png";
import Hotspot from "./Hotspot";
import TransitionScreen from "./TransitionScreen";
import { useState } from "react";
import GroundFloorPanel from "./GroundFloorPanel";
import DirectoryPanel from "./DirectoryPanel";
import InfoPanel from "./InfoPanel";
import PanelShell from "./PanelShell";
import FloorPanel from "./FloorPanel";
import ClubPanel from "./ClubPanel";
import mediaVideo from "../assets/videos/video_0.mp4";
function CfiEnvironment({onNavigate}) {
  const [transitioning, setTransitioning] = useState(false);
  const [destination, setDestination] = useState("");
  const [activePanel, setActivePanel] = useState(null);
  const enterLocation = (name, path) => {
    setDestination(name);
    setTransitioning(true);
  
    setTimeout(() => {
      onNavigate(path);
    }, 1000);
  };

  const competitionTeams = [
    {
      number: "01",
      title: "ABHIYAAN",
      description: "CFI's autonomous vehicle team.",
      path: "/teams/Abhiyaan",
    },
    {
      number: "02",
      title: "ANVESHAK",
      description: "CFI's exploration and robotics team.",
      path: "/teams/Anveshak",
    },
    {
      number: "03",
      title: "AVISHKAR",
      description: "CFI's innovation and engineering team.",
      path: "/teams/Avishkar",
    },
    {
      number: "04",
      title: "ABHUDAY",
      description: "CFI's competitive engineering team.",
      path: "/teams/Abhuday",
    },
    {
      number: "05",
      title: "AGNIRATH",
      description: "CFI's electric vehicle team.",
      path: "/teams/Agnirath",
    },
  ];

  const computeCreateClubs = [
    {
      number: "01",
      title: "Math Club",
      description: "Mathematics and computational problem solving.",
      path: "/clubs/math",
    },
    {
      number: "02",
      title: "AI Club",
      description: "Artificial intelligence and machine learning.",
      path: "/clubs/ai",
    },
    {
      number: "03",
      title: "Cybersecurity Club",
      description: "Cybersecurity and information security.",
      path: "/clubs/cysec",
    },
    {
      number: "04",
      title: "Programming Club",
      description: "Programming, software and computational systems.",
      path: "/clubs/programming",
    },
  ];

  const buildInnovateClubs = [
    {
      number: "01",
      title: "iBot - Robotics Club",
      description: "Robotics, automation and intelligent machines.",
      path: "/clubs/ibot",
    },
    {
      number: "02",
      title: "Aero - Aerial Robotics Club",
      description: "Aerial systems, aircraft and flight technology.",
      path: "/clubs/aero",
    },
    {
      number: "03",
      title: "Sahaay - Social Innovation Club",
      description: "Technology-driven solutions for social impact.",
      path: "/clubs/sahaay",
    },
    {
      number: "04",
      title: "3DP - 3D Printing Club",
      description:
        "Exploring additive manufacturing and 3D printing technologies.",
      path: "/clubs/3dp",
    },
    {
      number: "05",
      title: "PDC - Product Design Club",
      description: "Designing innovative products and solutions.",
      path: "/clubs/pdc",
    },
    {
      number: "06",
      title: "Envisage - Game Development Club",
      description: "Game development and interactive experiences.",
      path: "/clubs/gamedev",
    },
  ];




  return (

    
    <div className="cfi-environment">

      <img
        className="hero-image"
        src={heroImage}
        alt="Centre for Innovation, IIT Madras"
      />

     

      <Hotspot
        asset={clubsMarker}
        label="CLUBS"
        style={{ left: "44.95%", top: "26.9%", width: "23%", height: "43%" , transform: "rotate(-0.65deg)"}}
        onClick={() => setActivePanel("clubs")}
      />

<div
  className="media-hotspot"
  style={{
    left: "24.5%",
    top: "60.0%",
    width: "42%",
  }}
  onClick={() => setActivePanel("media")}
>
  <video
    className="media-video"
    src={mediaVideo}
    autoPlay
    muted
    loop
    playsInline
  />

  <img
    className="media-tv"
    src={mediaMarker}
    alt="MEDIA"
  />

  <span className="hotspot-label">MEDIA</span>
</div>

      <Hotspot
        asset={hubMarker}
        label="EXPLORE"
        style={{ left: "80%", top: "32%", width: "18%", height: "22%" , transform: "rotate(-1.2deg)"}}
        onClick={() => setActivePanel("ground-floor")}
      />

      <Hotspot
        asset={labsMarker}
        label="SWITCH FLOOR"
        style={{ left: "71.3%", top: "43.7%", width: "12.7%", height: "40%", transform: "rotate(-0.85deg)" }}
        onClick={() => setActivePanel("floors")}
      />

      {transitioning && (
        <TransitionScreen destination={destination} />
      )}

{activePanel === "events" && (
  <PanelShell onClose={() => setActivePanel(null)}>
    <InfoPanel
      eyebrow="CENTRE FOR INNOVATION"
      title="EVENTS"
      description="Discover upcoming events, workshops, showcases and activities happening across CFI."
      onClose={() => setActivePanel(null)}
      onEnter={() => enterLocation("Events", "/events")}
    />
  </PanelShell>
)}

{activePanel === "ground-floor" && (
  <PanelShell
    onClose={() => setActivePanel(null)}
  >
   <GroundFloorPanel
  onClose={() => setActivePanel(null)}
  onNavigate={onNavigate}
  onCompetitionTeams={() =>
    setActivePanel("competition-teams")
  }
  onWallOfFame={() =>
    enterLocation("WallOfFame", "/wall-of-fame")
  }
/>
  </PanelShell>
)}
{activePanel === "competition-teams" && (
  <PanelShell
    onClose={() => setActivePanel(null)}
  >
    <DirectoryPanel
      eyebrow="GROUND FLOOR"
      title="COMPETITION TEAMS"
      items={competitionTeams}
      onClose={() => setActivePanel(null)}
      onBack={() => setActivePanel("ground-floor")}
      onNavigate={onNavigate}
    />
  </PanelShell>
)}

{activePanel === "floors" && (
  <PanelShell onClose={() => setActivePanel(null)}>
    <FloorPanel
      onNavigate={onNavigate}
    />
  </PanelShell>
)}

{activePanel === "clubs" && (
  <PanelShell onClose={() => setActivePanel(null)}>
    <ClubPanel
      onBuildInnovate={() => setActivePanel("build-innovate")}
      onComputeCreate={() => setActivePanel("compute-create")}
    />
  </PanelShell>
)}

{activePanel === "build-innovate" && (
  <PanelShell onClose={() => setActivePanel(null)}>
    <DirectoryPanel
      eyebrow="CLUBS / BUILD & INNOVATE"
      title="BUILD & INNOVATE"
      items={buildInnovateClubs}
      onClose={() => setActivePanel(null)}
      onBack={() => setActivePanel("clubs")}
      onNavigate={onNavigate}
    />
  </PanelShell>
)}

{activePanel === "compute-create" && (
  <PanelShell onClose={() => setActivePanel(null)}>
    <DirectoryPanel
      eyebrow="CLUBS / COMPUTE & CREATE"
      title="COMPUTE & CREATE"
      items={computeCreateClubs}
      onClose={() => setActivePanel(null)}
      onBack={() => setActivePanel("clubs")}
      onNavigate={onNavigate}
    />
  </PanelShell>
)}
{activePanel === "media" && (
  <PanelShell onClose={() => setActivePanel(null)}>
    <InfoPanel
      eyebrow="CENTRE FOR INNOVATION"
      title="MEDIA"
      description="Explore CFI's latest stories, showcases, projects and media."
      onEnter={() => enterLocation("Media", "/media")}
    />
  </PanelShell>
)}

    </div>
  );
}

export default CfiEnvironment;