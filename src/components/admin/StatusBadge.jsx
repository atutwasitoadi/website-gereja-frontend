const MAP = {
  baru: { label: "Baru", cls: "badge-status-baru" },
  didukung: { label: "Sedang Didukung", cls: "badge-status-didukung" },
  selesai: { label: "Selesai", cls: "badge-status-selesai" },
};

export default function StatusBadge({ status }) {
  const s = MAP[status] || { label: status, cls: "" };
  return <span className={`badge-status ${s.cls}`}>{s.label}</span>;
}