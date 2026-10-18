function GroundFloorPanel({ onCompetitionTeams, onWallOfFame, onDonorWall }) {
    const destinations = [
      {
        number: "01",
        title: "COMPETITION TEAMS",
        description: "Explore CFI's competitive robotics teams.",
      },
      {
        number: "02",
        title: "DONOR WALL",
        description: "The people and organisations supporting CFI.",
      },
      {
        number: "03",
        title: "WALL OF FAME",
        description: "Achievements, milestones and alumni.",
      },
    ];
  
    return (
      <div className="ground-floor-content">
        <div className="ground-floor-eyebrow">
          CENTRE FOR INNOVATION
        </div>
  
        <h2>GROUND FLOOR</h2>
  
        <p className="ground-floor-subtitle">
          EXPLORE CFI
        </p>
  
        <div className="ground-floor-destinations">
          {destinations.map((destination) => (
            <button
              key={destination.number}
              className="ground-floor-destination"
              onClick={() => {
                if (destination.number === "01") {
                  onCompetitionTeams();
                }
                else if (destination.number === "02") {
                  onDonorWall();
                }
                else if (destination.number === "03") {
                  onWallOfFame();
              }}}
            >
              <span className="destination-number">
                {destination.number}
              </span>
  
              <span className="destination-info">
                <strong>{destination.title}</strong>
                <small>{destination.description}</small>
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
  
  export default GroundFloorPanel;