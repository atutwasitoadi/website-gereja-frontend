export default function ProgramCard({ program }) {
  if (!program) return null;

  return (
    <div className="card-soft program-card p-4 mb-4">
      {program.edition && <small className="text-muted-soft">Edisi {program.edition}</small>}
      {program.theme && (
        <>
          <div className="program-label">Tema Bulan Ini</div>
          <h3 className="mb-3">{program.theme}</h3>
        </>
      )}
      {program.purpose && (
        <>
          <div className="program-label">Tujuan</div>
          <p className="pre-line">{program.purpose}</p>
        </>
      )}
      {program.prayer_focus && (
        <>
          <div className="program-label">Pokok Doa</div>
          <p className="mb-0 pre-line">{program.prayer_focus}</p>
        </>
      )}
    </div>
  );
}