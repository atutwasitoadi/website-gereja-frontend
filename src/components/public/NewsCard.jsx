import { Link } from "react-router-dom";
import { formatDateShort } from "../../utils/format";

export default function NewsCard({ item }) {
  return (
    <Link to={`/berita/${item.slug}`} className="card-soft hoverable news-card d-block h-100 text-reset">
      {item.image_url
        ? <img src={item.image_url} alt={item.title} />
        : <div className="img-placeholder"><i className="bi bi-image"></i></div>}
      <div className="p-3">
        <small className="text-muted-soft">{formatDateShort(item.published_at)}</small>
        <h5 className="mt-1">{item.title}</h5>
        {item.excerpt && <p className="small text-muted-soft mb-0">{item.excerpt}</p>}
      </div>
    </Link>
  );
}