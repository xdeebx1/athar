export default function Frame({ photo, name, cls = "frame", withPlate = false, alt }) {
  return (
    <div className={cls === "frame" ? "frame" : "frame " + cls}>
      <div className="inner">
        <img src={photo || "/ph_blank.jpg"} alt={alt || name || "صورة"} />
        <span className="edge" aria-hidden="true" />
      </div>
      {withPlate && (
        <div className="plate">
          <span>{name}</span>
        </div>
      )}
    </div>
  );
}
