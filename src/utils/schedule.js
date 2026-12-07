export const KINDS = [
  { key: "minggu", label: "Ibadah Minggu" },
  { key: "komisi_bapak", label: "Ibadah Komisi Bapak" },
  { key: "komisi_wanita", label: "Ibadah Komisi Wanita" },
  { key: "komisi_pemuda", label: "Ibadah Komisi Pemuda" },
  { key: "harian", label: "Ibadah Harian" },
  { key: "kkr", label: "KKR" },
  { key: "hari_raya", label: "Hari Raya" },
];

export const kindLabel = (key) => KINDS.find((k) => k.key === key)?.label || key;

export const EXTRA_LABELS = {
  sm_kecil: "SM Kecil",
  sm_besar: "SM Besar",
  pra_remaja: "Pra Remaja",
  remaja: "Remaja",
  backing_vokal: "Backing Vokal",
  parkir: "Parkir",
  dilkas: "Dilkas",
};

export const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export function currentMonth() {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}`;
}

export function shiftMonth(ym, delta) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

// "2026-05-03" -> "Minggu, 3 Mei 2026" (tanpa efek zona waktu)
export function formatDayLong(ymd) {
  const [y, m, d] = String(ymd).slice(0, 10).split("-").map(Number);
  return `${DAY_NAMES[new Date(y, m - 1, d).getDay()]}, ${d} ${MONTH_NAMES[m - 1]} ${y}`;
}

// Bacaan harian dipakai satu kali per hari (dari kegiatan pertama yang mengisinya)
export function dailyReading(items) {
  return items.find((i) => i.daily_reading)?.daily_reading || null;
}

export function groupByDate(items) {
  const map = new Map();
  items.forEach((it) => {
    const key = String(it.date).slice(0, 10);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(it);
  });
  return [...map.entries()].map(([date, list]) => ({ date, items: list }));
}