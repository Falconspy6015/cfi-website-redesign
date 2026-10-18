function Hotspot({ asset, label, style, onClick }) {

    

    return (
      <button
        className="hotspot"
        style={style}
        onClick={onClick}
        aria-label={label}
      >
        <img
          className="hotspot-asset"
          src={asset}
          alt=""
        />
  
        <span className="hotspot-label">
          {label}
        </span>
      </button>
    );
  }
  
  export default Hotspot;