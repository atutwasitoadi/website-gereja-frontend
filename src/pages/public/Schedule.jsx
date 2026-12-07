import { useState } from "react";
import useFetch from "../../hooks/useFetch";
import { getSchedules } from "../../services/publicService";
import { MONTH_NAMES, currentMonth, shiftMonth, groupByDate, dailyReading, formatDayLong } from "../../utils/schedule";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import ScheduleCard from "../../components/public/ScheduleCard";
import ScheduleCalendar from "../../components/public/ScheduleCalendar";
import ProgramCard from "../../components/public/ProgramCard";

export default function Schedule() {
  const [month, setMonth] = useState(currentMonth());
  const [view, setView] = useState("kalender");

  const { data, loading, error, reload } = useFetch(() => getSchedules(month), [month]);
  const [y, m] = month.split("-").map(Number);

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <h1>Jadwal Ibadah</h1>
          <p className="text-muted-soft mb-0">Jadwal ibadah dan kegiatan jemaat.</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div className="d-flex align-items-center gap-2">
              <button className="btn btn-outline-secondary rounded-circle" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Bulan sebelumnya">
                <i className="bi bi-chevron-left"></i>
              </button>
              <h4 className="mb-0 month-label text-center">{MONTH_NAMES[m - 1]} {y}</h4>
              <button className="btn btn-outline-secondary rounded-circle" onClick={() => setMonth(shiftMonth(month, 1))} aria-label="Bulan berikutnya">
                <i className="bi bi-chevron-right"></i>
              </button>
            </div>
            <div className="btn-group" role="group">
              <button className={`btn ${view === "kalender" ? "btn-gold" : "btn-outline-gold"}`} onClick={() => setView("kalender")}>
                <i className="bi bi-calendar3 me-1"></i>Kalender
              </button>
              <button className={`btn ${view === "daftar" ? "btn-gold" : "btn-outline-gold"}`} onClick={() => setView("daftar")}>
                <i className="bi bi-list-ul me-1"></i>Daftar
              </button>
            </div>
          </div>

          {loading && <Loader />}
          {error && <ErrorMessage message={error} onRetry={reload} />}

          {!loading && !error && data && (
            <>
              <ProgramCard program={data.program} />

              {view === "kalender" ? (
                <ScheduleCalendar key={month} month={month} items={data.data} />
              ) : data.data.length === 0 ? (
                <EmptyState icon="bi-calendar-x" title="Tidak ada jadwal" text="Belum ada jadwal ibadah di bulan ini." />
              ) : (
                groupByDate(data.data).map((g) => {
                  const reading = dailyReading(g.items);
                  return (
                    <div className="day-group" key={g.date}>
                      <h5 className="day-title">{formatDayLong(g.date)}</h5>
                      {reading && (
                        <div className="reading-box mb-3">
                          <i className="bi bi-book me-2"></i><strong>Bacaan Harian:</strong> {reading}
                        </div>
                      )}
                      <div className="row g-3">
                        {g.items.map((it) => (
                          <div className="col-lg-6" key={it.id}><ScheduleCard item={it} showDate={false} /></div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}