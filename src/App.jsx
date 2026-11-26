import "./App.css";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";

import Landing from "./pages/Landing";
import Events from "./pages/Events";
import MediaHub from "./pages/MediaHub";
import AdminPage from "./pages/AdminPage";
import WallOfFame from "./pages/WallOfFame";
import DonorWall from "./pages/DonorWall";
import CompetitionTeams from "./pages/CompetitionTeams";
import DestinationPage from "./pages/DestinationPage";
import ClubPage from "./pages/ClubPage";
import destinations from "./data/destinations";
import committedClubs from "./data/clubs.json";

import Abhiyaan from "./pages/teams/Abhiyaan";
import Anveshak from "./pages/teams/Anveshak";
import Agnirath from "./pages/teams/Agnirath";
import Abhudhay from "./pages/teams/Abhudhay";
import Raftaar from "./pages/teams/Raftaar";
import Avishkar from "./pages/teams/Avishkar";

import FloorNavigation from "./components/FloorNavigation";
import Navbar from "./components/Navbar";
import HeadlinesTicker from "./components/HeadlinesTicker";
import BuildingHelperMap from "./components/BuildingHelperMap";
import { GlossaryStateProvider } from "./context/GlossaryStateContext";

function SiteLayout({ clubs }) {
  return (
    <GlossaryStateProvider>
      <Navbar />
      <HeadlinesTicker />
      <Outlet context={{ clubs }} />
      <BuildingHelperMap clubs={clubs} />
      <FloorNavigation />
    </GlossaryStateProvider>
  );
}

function App() {
  const [clubs, setClubs] = useState(committedClubs);
  useEffect(() => {
    if (!import.meta.env.DEV && (window.location.hostname.endsWith("github.io") || import.meta.env.BASE_URL !== "/")) return undefined;
    const loadClubs = () => fetch(`${import.meta.env.BASE_URL}api/clubs`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Club data unavailable")))
      .then((items) => { if (Array.isArray(items)) setClubs(items); })
      .catch(() => {});
    const handleClubUpdate = (event) => {
      if (Array.isArray(event.detail)) setClubs(event.detail);
      else loadClubs();
    };
    const handleStorage = (event) => {
      if (event.key === "cfi-clubs-updated-at") loadClubs();
    };
    loadClubs();
    window.addEventListener("cfi-clubs-updated", handleClubUpdate);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("cfi-clubs-updated", handleClubUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);
  const otherDestinations = destinations.filter((item) => !item.path.startsWith("/clubs/") && item.path !== "/donor-wall" && item.path !== "/media");

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<SiteLayout clubs={clubs} />}>
          <Route path="/" element={<Landing />} />
          <Route path="/events" element={<Events />} />
          <Route path="/media" element={<MediaHub />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/wall-of-fame" element={<WallOfFame />} />
          <Route path="/donor-wall" element={<DonorWall />} />
          <Route path="/competition-teams" element={<CompetitionTeams />} />
          {otherDestinations.map((item) => (
            <Route
              key={item.path}
              path={item.path}
              element={<DestinationPage destination={item} destinations={destinations} />}
            />
          ))}
          {clubs.map((item) => (
            <Route
              key={item.path}
              path={item.path}
              element={<ClubPage club={item} clubs={clubs} />}
            />
          ))}
          <Route path="/teams/Abhiyaan" element={<Abhiyaan />} />
          <Route path="/teams/Anveshak" element={<Anveshak />} />
          <Route path="/teams/Agnirath" element={<Agnirath />} />
          <Route path="/teams/Abhudhay" element={<Abhudhay />} />
          <Route path="/teams/Raftaar" element={<Raftaar />} />
          <Route path="/teams/Avishkar" element={<Avishkar />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
