export default function Loader({ text = "Memuat..." }) {
  return (
    <div className="text-center py-5">
      <div className="spinner-border spinner-gold" role="status" />
      <p className="text-muted-soft mt-3 mb-0">{text}</p>
    </div>
  );
}