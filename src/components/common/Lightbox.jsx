import { useEffect } from "react";

export default function Lightbox({ item, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!item) return null;

  return (
    <div className="lightbox" onClick={onClose} role="dialog" aria-modal="true">
      <button className="lightbox-close" onClick={onClose} aria-label="Tutup">
        <i className="bi bi-x-lg"></i>
      </button>
      <figure className="lightbox-body" onClick={(e) => e.stopPropagation()}>
        <img src={item.image_url} alt={item.caption || "Foto galeri"} />
        {item.caption && <figcaption>{item.caption}</figcaption>}
      </figure>
    </div>
  );
}