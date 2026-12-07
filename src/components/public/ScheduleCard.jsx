import { dateParts, formatTime } from "../../utils/format";
import { kindLabel, EXTRA_LABELS } from "../../utils/schedule";

function Row({ icon, label, value }) {
  if (!value) return null;
  return (
    <div className="detail-row">
      <i className={`bi ${icon}`}></i>
      <span>{label && <strong>{label} </strong>}{value}</span>
    </div>
  );
}

export default function ScheduleCard({ item, showDate = true }) {
  const { day, month } = dateParts(item.date);
  const mimbar = item.kind === "minggu" || item.kind === "hari_raya";
  const extra = item.extra || {};

  return (
    <div className={`card-soft p-3 d-flex gap-3 align-items-start h-100 ${item.is_off ? "is-off" : ""}`}>
      {showDate && (
        <div className="date-box">
          <div className="month">{month}</div>
          <div className="day">{day}</div>
        </div>
      )}
      <div className="flex-grow-1">
        <div className="mb-1">
          <span className="kind-badge">{kindLabel(item.kind)}</span>
          {item.is_off && <span className="badge-status badge-status-baru ms-1">Libur</span>}
        </div>
        <h5 className="mb-1">{item.title}</h5>

        <Row icon="bi-bookmark" label="Tema:" value={item.theme} />
        <Row icon="bi-book" label="Bahan:" value={item.material} />
        {item.start_time && (
          <Row
            icon="bi-clock"
            value={`${formatTime(item.start_time)}${item.end_time ? ` - ${formatTime(item.end_time)}` : ""} WIB`}
          />
        )}
        <Row icon="bi-person" label={mimbar ? "Mimbar:" : "Firman:"} value={item.preacher} />
        <Row icon="bi-music-note-beamed" label="Pujian:" value={item.worship_leader} />
        <Row icon="bi-hand-thumbs-up" label="Doa Syafaat:" value={item.intercessor} />
        {Object.entries(EXTRA_LABELS).map(([key, label]) => (
          <Row key={key} icon="bi-dot" label={`${label}:`} value={extra[key]} />
        ))}
        <Row icon="bi-geo-alt" value={item.location} />
        {item.purpose && <p className="small mt-2 mb-0 pre-line"><strong>Tujuan: </strong>{item.purpose}</p>}
        {item.description && <p className="small mt-2 mb-0 pre-line">{item.description}</p>}
      </div>
    </div>
  );
}