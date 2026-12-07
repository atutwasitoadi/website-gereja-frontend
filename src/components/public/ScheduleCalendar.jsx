import { useState } from "react";
import ScheduleCard from "./ScheduleCard";
import { dailyReading } from "../../utils/schedule";

const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export default function ScheduleCalendar({ month, items }) {
  const [selected, setSelected] = useState(null);

  const [y, m] = month.split("-").map(Number);
  const firstWeekday = new Date(y, m - 1, 1).getDay();
  const daysInMonth = new Date(y, m, 0).getDate();

  const byDay = {};
  items.forEach((it) => {
    const d = Number(String(it.date).slice(8, 10));
    (byDay[d] = byDay[d] || []).push(it);
  });

  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const today = new Date();
  const isToday = (d) =>
    d && today.getFullYear() === y && today.getMonth() + 1 === m && today.getDate() === d;

  const dayItems = selected ? byDay[selected] : null;
  const reading = dayItems ? dailyReading(dayItems) : null;

  return (
    <div>
      <div className="card-soft p-3 calendar">
        <div className="calendar-grid calendar-head">
          {DAYS.map((d) => <div key={d}>{d}</div>)}
        </div>
        <div className="calendar-grid">
          {cells.map((d, i) => {
            if (!d) return <div key={`e${i}`} className="cal-cell empty"></div>;
            const has = byDay[d];
            const cls = `cal-cell ${has ? "has-event" : ""} ${isToday(d) ? "today" : ""} ${selected === d ? "selected" : ""}`;
            return (
              <button
                key={d}
                type="button"
                className={cls}
                onClick={() => setSelected(has ? d : null)}
                disabled={!has}
              >
                <span>{d}</span>
                {has && <i className="dot"></i>}
              </button>
            );
          })}
        </div>
      </div>

      {dayItems && (
        <div className="mt-3">
          {reading && (
            <div className="reading-box mb-3">
              <i className="bi bi-book me-2"></i><strong>Bacaan Harian:</strong> {reading}
            </div>
          )}
          <div className="row g-3">
            {dayItems.map((it) => (
              <div className="col-lg-6" key={it.id}><ScheduleCard item={it} showDate={false} /></div>
            ))}
          </div>
        </div>
      )}
      {!selected && (
        <p className="text-muted-soft small mt-3 mb-0">Klik tanggal bertanda titik emas untuk melihat detail kegiatan.</p>
      )}
    </div>
  );
}