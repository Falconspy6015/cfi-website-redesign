import clubsMarker from "../assets/markers/clubs.png";
import mediaMarker from "../assets/markers/media.png";
import hubMarker from "../assets/markers/hub.png";
import labsMarker from "../assets/markers/lift.gif";
import heroImage from "../assets/cfi-hero.png";
import mediaVideo from "../assets/videos/video_0.mp4";
import Hotspot from "./Hotspot";
import TransitionScreen from "./TransitionScreen";
import { useState, useEffect } from "react";
import GroundFloorPanel from "./GroundFloorPanel";
import DirectoryPanel from "./DirectoryPanel";
import InfoPanel from "./InfoPanel";
import PanelShell from "./PanelShell";
import FloorPanel from "./FloorPanel";
import CfiHomeTour from "./CfiHomeTour";

// Version the key so the refreshed tour is offered again to returning visitors.
const HOME_TOUR_KEY = "cfi-home-tour-complete-v2";

function shouldShowHomeTour() {
  try {
    return window.localStorage.getItem(HOME_TOUR_KEY) !== "true";
  } catch {
    return true;
  }
}

function markHomeTourComplete() {
  try {
    window.localStorage.setItem(HOME_TOUR_KEY, "true");
  } catch {
    // The tour can still be dismissed for the current visit.
  }
}

function CfiEnvironment({ onNavigate, clubs = [] }) {
  const [transitioning, setTransitioning] = useState(false);
  const [destination, setDestination] = useState("");
  const [activePanel, setActivePanel] = useState(null);
  const [tourOpen, setTourOpen] = useState(shouldShowHomeTour);
  const [tourStep, setTourStep] = useState(-1);

  const finishTour = () => {
    markHomeTourComplete();
    setTourOpen(false);
  };
  const replayTour = () => {
    setTourStep(-1);
    setTourOpen(true);
  };
  const highlightFor = (steps) => tourOpen && steps.includes(tourStep) ? "tour-highlight" : "";

  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target;
      const isTyping =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

      if (isTyping || transitioning) return;

      if (tourOpen) {
        if (event.key === "Escape") {
          event.preventDefault();
          markHomeTourComplete();
          setTourOpen(false);
        }
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
        return;
      }

      if (event.key === "Escape" && activePanel) {
        event.preventDefault();
        setActivePanel(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [activePanel, transitioning, tourOpen]);

  const enterLocation = (name, path) => {
    setDestination(name);
    setTransitioning(true);
    window.setTimeout(() => onNavigate(path), 850);
  };

  const firstFloorDestinations = clubs.filter((club) => club.floor === "First floor").map((club, index) => ({
    number: String(index + 1).padStart(2, "0"), title: club.title.toUpperCase(), description: club.description, path: club.path,
  }));
  const terraceDestinations = clubs.filter((club) => club.floor === "Terrace").map((club, index) => ({
    number: String(index + 1).padStart(2, "0"), title: club.title.toUpperCase(), description: club.description, path: club.path,
  }));

  return (
    <div className="cfi-environment">
      <img className="hero-image" src={heroImage} alt="Centre for Innovation, IIT Madras" />

      {!activePanel && !transitioning && (
        <section className="portrait-navigation" aria-label="Explore CFI">
          <header className="portrait-navigation-header">
            <span className="portrait-eyebrow">CENTRE FOR INNOVATION · IIT MADRAS</span>
            <h1>Explore CFI</h1>
            <p>Choose a destination to get started.</p>
          </header>
          <div className="portrait-destination-grid">
            <button type="button" className={`portrait-destination-card ${highlightFor([0, 2])}`} onClick={() => setActivePanel("ground-floor")}>
              <span className="portrait-card-icon" aria-hidden="true">⌖</span>
              <span className="portrait-card-copy"><strong>Explore</strong><small>Discover teams and spaces</small></span>
              <span className="portrait-card-arrow" aria-hidden="true">↗</span>
            </button>
            <button type="button" className={`portrait-destination-card ${highlightFor([1, 2])}`} onClick={() => setActivePanel("floors")}>
              <span className="portrait-card-icon" aria-hidden="true">↕</span>
              <span className="portrait-card-copy"><strong>Switch floor</strong><small>Ground floor, first floor and terrace</small></span>
              <span className="portrait-card-arrow" aria-hidden="true">↗</span>
            </button>
            <button type="button" className={`portrait-destination-card ${highlightFor([0, 2])}`} onClick={() => setActivePanel("media")}>
              <span className="portrait-card-icon" aria-hidden="true">▷</span>
              <span className="portrait-card-copy"><strong>Media</strong><small>Stories and showcases</small></span>
              <span className="portrait-card-arrow" aria-hidden="true">↗</span>
            </button>
          </div>
          <button type="button" className="portrait-home-link" onClick={() => onNavigate("/")}>↖ <span>Back to home</span></button>
        </section>
      )}

      <Hotspot
        asset={clubsMarker}
        label="CLUBS"
        className={highlightFor([0, 2])}
        style={{ left: "44.95%", top: "26.9%", width: "23%", height: "43%", transform: "rotate(-0.65deg)" }}
        onClick={() => setActivePanel("first-floor")}
      />

      <div className={`media-hotspot ${highlightFor([0, 2])}`} style={{ left: "24.5%", top: "60.0%", width: "42%" }} onClick={() => setActivePanel("media")}>
        <video className="media-video" src={mediaVideo} autoPlay muted loop playsInline />
        <img className="media-tv" src={mediaMarker} alt="MEDIA" />
        <span className="hotspot-label">MEDIA</span>
      </div>

      <Hotspot
        asset={hubMarker}
        label="EXPLORE"
        className={highlightFor([0, 2])}
        style={{ left: "80%", top: "32%", width: "18%", height: "22%", transform: "rotate(-1.2deg)" }}
        onClick={() => setActivePanel("ground-floor")}
      />

      <Hotspot
        asset={labsMarker}
        label="SWITCH FLOOR"
        className={highlightFor([1, 2])}
        style={{ left: "71.3%", top: "43.7%", width: "12.7%", height: "40%", transform: "rotate(-0.85deg)" }}
        onClick={() => setActivePanel("floors")}
      />

      {transitioning && <TransitionScreen destination={destination} />}

      {activePanel === "ground-floor" && (
        <PanelShell onClose={() => setActivePanel(null)}>
          <GroundFloorPanel
            onSelectTeam={(team) => enterLocation(team.title, team.path)}
            onDonorWall={() => enterLocation("Donor Wall", "/donor-wall")}
            onWallOfFame={() => enterLocation("Wall of Fame", "/wall-of-fame")}
          />
        </PanelShell>
      )}

      {activePanel === "floors" && (
        <PanelShell onClose={() => setActivePanel(null)}>
          <FloorPanel
            onNavigate={(path) => {
              if (path === "/ground-floor") setActivePanel("ground-floor");
              else if (path === "/first-floor") setActivePanel("first-floor");
              else if (path === "/terrace") setActivePanel("terrace");
            }}
          />
        </PanelShell>
      )}

      {activePanel === "first-floor" && (
        <PanelShell onClose={() => setActivePanel(null)}>
          <DirectoryPanel
            eyebrow="FIRST FLOOR"
            title="FIRST FLOOR DESTINATIONS"
            items={firstFloorDestinations}
            onBack={() => setActivePanel("floors")}
            onSelect={(item) => enterLocation(item.title, item.path)}
          />
        </PanelShell>
      )}

      {activePanel === "terrace" && (
        <PanelShell onClose={() => setActivePanel(null)}>
          <DirectoryPanel
            eyebrow="TERRACE"
            title="TERRACE DESTINATIONS"
            items={terraceDestinations}
            onBack={() => setActivePanel("floors")}
            onSelect={(item) => enterLocation(item.title, item.path)}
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

      {!tourOpen && <button type="button" className="home-tour-replay" onClick={replayTour}><span aria-hidden="true">?</span> How to explore</button>}
      <CfiHomeTour
        open={tourOpen}
        step={tourStep}
        onStepChange={setTourStep}
        onSkip={finishTour}
        onComplete={finishTour}
      />
    </div>
  );
}

export default CfiEnvironment;
