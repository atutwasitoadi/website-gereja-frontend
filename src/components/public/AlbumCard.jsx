import { Link } from "react-router-dom";
import { formatDateShort } from "../../utils/format";

export default function AlbumCard({ album }) {
  return (
    <Link to={`/galeri/${album.slug}`} className="album-card">
      {album.cover_url
        ? <img src={album.cover_url} alt={album.title} loading="lazy" />
        : <div className="album-empty"><i className="bi bi-images"></i></div>}
      <div className="album-overlay">
        <h5>{album.title}</h5>
        <small>
          {album.items_count} item{album.event_date ? ` · ${formatDateShort(album.event_date)}` : ""}
        </small>
      </div>
    </Link>
  );
}