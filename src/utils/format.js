const MONTHS_SHORT = ["JAN","FEB","MAR","APR","MEI","JUN","JUL","AGU","SEP","OKT","NOV","DES"];

export function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
}

export function formatDateShort(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric", month: "long", year: "numeric",
  });
}

// "2026-12-06" -> { day: "06", month: "DES" } (tanpa efek zona waktu)
export function dateParts(ymd) {
  const [y, m, d] = String(ymd).slice(0, 10).split("-");
  return { day: d, month: MONTHS_SHORT[Number(m) - 1], year: y };
}

export function formatTime(t) {
  return t ? String(t).slice(0, 5) : "";
}

// Ubah tautan YouTube menjadi tautan embed
export function youtubeEmbed(url) {
  const m = String(url).match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}