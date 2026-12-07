export default function StatCard({ icon, label, value, note }) {
  return (
    <div className="card-soft stat-card">
      <div className="stat-icon"><i className={`bi ${icon}`}></i></div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {note && <small className="text-muted-soft">{note}</small>}
      </div>
    </div>
  );
}