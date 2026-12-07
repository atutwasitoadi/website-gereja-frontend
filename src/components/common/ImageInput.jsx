import { useEffect, useMemo } from "react";

export default function ImageInput({ id, label, currentUrl, file, onChange, hint, error }) {
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const src = preview || currentUrl;

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label fw-semibold">{label}</label>
      {src && <img src={src} alt="Pratinjau" className="image-preview mb-2" />}
      <input
        id={id} type="file" accept="image/png,image/jpeg,image/webp"
        className={`form-control ${error ? "is-invalid" : ""}`}
        onChange={(e) => onChange(e.target.files[0] || null)}
      />
      {error && <div className="invalid-feedback">{error}</div>}
      {hint && <div className="form-text">{hint}</div>}
    </div>
  );
}