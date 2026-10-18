function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-logo">
        <span className="logo-mark">CΦ</span>
        <span className="logo-text">
          CENTRE FOR INNOVATION
          <small>IIT MADRAS</small>
        </span>
      </div>

      <nav className="navbar-links">
        <a href="#events">Events</a>
        <a href="#clubs">Clubs</a>
        <a href="#projects">Projects</a>
        <a href="#media">Media</a>
      </nav>
    </header>
  );
}

export default Navbar;