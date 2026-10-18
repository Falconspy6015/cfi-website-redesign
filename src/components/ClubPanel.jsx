function ClubPanel({ onBuildInnovate, onComputeCreate }) {
    return (
      <div className="ground-floor-content">
        <div className="ground-floor-eyebrow">
          CENTRE FOR INNOVATION
        </div>
  
        <h2>CLUBS</h2>
  
        <p className="ground-floor-subtitle">
          SELECT CATEGORY TO EXPLORE
        </p>
  
        <div className="ground-floor-destinations">
  
          <button
            className="ground-floor-destination"
            onClick={onBuildInnovate}
          >
            <span className="destination-number">
              01
            </span>
  
            <span className="destination-info">
              <strong>BUILD &amp; INNOVATE</strong>
              <small>
              iBot · Aero · Sahaay · 3DP · PDC · Envisage
              </small>
            </span>
  
            <span className="destination-arrow">
              →
            </span>
          </button>
  
          <button
            className="ground-floor-destination"
            onClick={onComputeCreate}
          >
            <span className="destination-number">
              02
            </span>
  
            <span className="destination-info">
              <strong>COMPUTE &amp; CREATE</strong>
              <small>
              Math · AI · CySec · Programming
              </small>
            </span>
  
            <span className="destination-arrow">
              →
            </span>
          </button>
  
        </div>
      </div>
    );
  }
  
  export default ClubPanel;