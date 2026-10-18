function InfoPanel({
    title,
    eyebrow,
    description,
    onEnter,
  }) {
    return (
      <div className="ground-floor-content">
        <div className="ground-floor-eyebrow">
          {eyebrow}
        </div>
  
        <h2>{title}</h2>
  
        <p className="panel-description">
          {description}
        </p>
  
        <button
          className="info-panel-enter"
          onClick={onEnter}
        >
          ENTER <span>→</span>
        </button>
      </div>
    );
  }
  
  export default InfoPanel;