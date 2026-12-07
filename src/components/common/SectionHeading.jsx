export default function SectionHeading({ title, subtitle, center = false }) {
  return (
    <div className={center ? "text-center" : ""}>
      <h2 className="section-title">{title}</h2>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </div>
  );
}