import "./BrandLogo.css";

function BrandLogo({ name, image, variant = "compact" }) {
  return (
    <span
      className={`brand-logo-slot brand-logo-slot--${variant}`}
      role={image ? undefined : "img"}
      aria-label={image ? undefined : `${name} logo image slot`}
    >
      {image ? <img src={image} alt={`${name} logo`} /> : <span aria-hidden="true">LOGO</span>}
    </span>
  );
}

export default BrandLogo;
