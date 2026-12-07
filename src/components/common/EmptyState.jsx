export default function EmptyState({ icon = "bi-inbox", title, text }) {
  return (
    <div className="text-center py-5 text-muted-soft">
      <i className={`bi ${icon} empty-icon`}></i>
      <h5 className="mt-2">{title}</h5>
      {text && <p className="mb-0">{text}</p>}
    </div>
  );
}