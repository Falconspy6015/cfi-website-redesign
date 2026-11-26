import { useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import destinations from "../data/destinations";
import { useGlossaryState } from "../context/GlossaryStateContext";

const teams = [
  { title: "Abhiyaan", path: "/teams/Abhiyaan" },
  { title: "Anveshak", path: "/teams/Anveshak" },
  { title: "Avishkar", path: "/teams/Avishkar" },
  { title: "Abhyuday", path: "/teams/Abhudhay" },
  { title: "Agnirath", path: "/teams/Agnirath" },
  { title: "Raftaar", path: "/teams/Raftaar" },
];

function Navbar() {
  const location = useLocation();
  const { glossaryOpen, setGlossaryOpen } = useGlossaryState();
  const navbarRef = useRef(null);
  const clubs = destinations.filter((item) => item.path.startsWith("/clubs/"));
  const glossaryArea = location.pathname.startsWith("/teams/")
    ? "TEAM"
    : location.pathname.startsWith("/clubs/")
      ? "CLUB"
      : null;

  useEffect(() => {
    navbarRef.current?.querySelectorAll("details[open]").forEach((menu) => { menu.open = false; });
  }, [location.pathname]);

  const closeMenus = () => {
    navbarRef.current?.querySelectorAll("details[open]").forEach((menu) => { menu.open = false; });
  };

  const renderLinks = (className = "") => (
    <div className={className}>
      <NavLink to="/" end onClick={closeMenus}>Home</NavLink>
      <details className="site-nav-menu">
        <summary>Clubs</summary>
        <div className="site-nav-dropdown">
          {clubs.map((club) => <NavLink key={club.path} to={club.path} onClick={closeMenus}>{club.title}</NavLink>)}
        </div>
      </details>
      <details className="site-nav-menu">
        <summary>Competition teams</summary>
        <div className="site-nav-dropdown">
          {teams.map((team) => <NavLink key={team.path} to={team.path} onClick={closeMenus}>{team.title}</NavLink>)}
        </div>
      </details>
      <NavLink to="/events" onClick={closeMenus}>Events</NavLink>
      <NavLink to="/media" onClick={closeMenus}>Media</NavLink>
      <NavLink to="/wall-of-fame" onClick={closeMenus}>Wall of Fame</NavLink>
      <NavLink to="/donor-wall" onClick={closeMenus}>Donor Wall</NavLink>
    </div>
  );

  return (
    <header className="site-navbar" ref={navbarRef}>
      <Link className="site-navbar-brand" to="/" aria-label="Centre for Innovation home" onClick={closeMenus}>
        <span className="site-navbar-mark" aria-hidden="true">CΦ</span>
        <span>CFI<small>IIT Madras</small></span>
      </Link>
      {renderLinks("site-navbar-links")}
      {glossaryArea && (
        <div className="site-navbar-glossary">
          <span className="site-navbar-key-hint"><kbd>E</kbd><span>PRESS E TO {glossaryOpen ? "CLOSE" : "OPEN"} GLOSSARY</span></span>
          <button type="button" onClick={() => setGlossaryOpen((open) => !open)}>
            {glossaryOpen ? `VIEW ${glossaryArea} SPACE` : `OPEN ${glossaryArea} GLOSSARY`}
          </button>
        </div>
      )}
      <details className="site-navbar-mobile">
        <summary aria-label="Open site navigation"><span aria-hidden="true">☰</span><span>Menu</span></summary>
        {renderLinks("site-navbar-mobile-links")}
      </details>
    </header>
  );
}

export default Navbar;
