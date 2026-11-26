function ExperienceImageSlot({ title, image, alt, symbol = "▧" }) {
  return (
    <figure className="experience-image-slot">
      {image ? (
        <img src={image} alt={alt || title} />
      ) : (
        <div className="experience-image-placeholder" aria-hidden="true">
          <span className="experience-image-symbol">{symbol}</span>
          <small>IMAGE SPACE</small>
        </div>
      )}
      <figcaption><strong>{title}</strong><small>{image ? "Image" : "Image can be added here"}</small></figcaption>
    </figure>
  );
}

export default ExperienceImageSlot;
