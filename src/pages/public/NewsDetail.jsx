import { Link, useParams } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { getNewsDetail } from "../../services/publicService";
import { formatDate } from "../../utils/format";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";

export default function NewsDetail() {
  const { slug } = useParams();
  const { data, loading, error, reload } = useFetch(() => getNewsDetail(slug), [slug]);

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <h1>{data?.data?.title || "Berita"}</h1>
          {data?.data && <p className="text-muted-soft mb-0">{formatDate(data.data.published_at)}</p>}
        </div>
      </div>

      <section className="section">
        <div className="container article-box">
          {loading && <Loader />}
          {error && (
            <>
              <ErrorMessage message={error} onRetry={reload} />
              <Link to="/berita" className="btn-outline-gold">Kembali ke berita</Link>
            </>
          )}

          {!loading && !error && data && (
            <article>
              {data.data.image_url && (
                <img src={data.data.image_url} alt={data.data.title} className="article-image mb-4" />
              )}
              <div className="pre-line article-content">{data.data.content}</div>
              <div className="mt-5">
                <Link to="/berita" className="btn-outline-gold">
                  <i className="bi bi-arrow-left me-1"></i>Kembali ke berita
                </Link>
              </div>
            </article>
          )}
        </div>
      </section>
    </>
  );
}