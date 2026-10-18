function FloorPanel({ onNavigate }) {
    const floors = [
      {
        number: "01",
        title: "FIRST FLOOR",
        description: "Explore CFI clubs, teams and workspaces.",
        path: "/first-floor",
      },
      {
        number: "02",
        title: "SECOND FLOOR",
        description: "Discover labs, projects and innovation spaces.",
        path: "/second-floor",
      },
      {
        number: "03",
        title: "TERRACE",
        description: "A different view of CFI.",
        path: "/terrace",
      },
    ];
  
    return (
      <div className="ground-floor-content">
        <div className="ground-floor-eyebrow">
          CENTRE FOR INNOVATION
        </div>
  
        <h2>ELEVATOR</h2>
  
        <p className="ground-floor-subtitle">
          SELECT DESTINATION
        </p>
  
        <div className="ground-floor-destinations">
          {floors.map((floor) => (
            <button
              key={floor.number}
              className="ground-floor-destination"
              onClick={() => onNavigate(floor.path)}
            >
              <span className="destination-number">
                {floor.number}
              </span>
  
              <span className="destination-info">
                <strong>{floor.title}</strong>
                <small>{floor.description}</small>
              </span>
  
              <span className="destination-arrow">
                →
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  
  export default FloorPanel;