import FloorLocationCard from "../components/FloorLocationCard";

function Events() {
    return (
      <>
      <main
        style={{
          minHeight: "100vh",
          background: "#080808",
          color: "white",
          display: "grid",
          placeItems: "center",
          fontFamily: "inherit",
        }}
      >
        <div>
          <p style={{ color: "#e31b23", letterSpacing: "0.2em" }}>
            CENTRE FOR INNOVATION
          </p>
  
          <h1>EVENTS</h1>
  
          <p style={{ opacity: 0.5 }}>
            Events environment coming next.
          </p>
        </div>
      </main>
      <FloorLocationCard name="Events" floor="Centre for Innovation" subtitle="Events, showcases and gatherings" />
      </>
    );
  }
  
  export default Events;
