import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { getAlbum } from "../../services/publicService";
import { formatDateShort, youtubeEmbed } from "../../utils/format";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import Lightbox from "../../components/common/Lightbox";

export default function AlbumDetail() {
  const { slug } = useParams();
  const { data, loading, error, reload } = useFetch(() => getAlbum(slug), [slug]);
  const [active, setActive] = useState(null);

  const album = data?.album;

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <h1>{album?.title || "Album"}</h1>
          {album?.event_date && <p className="text-muted-soft mb-1">{formatDateShort(album.event_date)}</p>}
          {album?.description && <p className="text-muted-soft mb-0">{album.description}</p>}
        </div>
      </div>

      <section className="section">
        <div className="container">
          <Link to="/galeri" className="btn-outline-gold mb-4 d-inline-block">
            <i className="bi bi-arrow-left me-1"></i>Semua album
          </Link>

          {loading && <Loader />}
          {error && <ErrorMessage message={error} onRetry={reload} />}

          {!loading && !error && data && (
            data.data.length === 0
              ? <EmptyState icon="bi-images" title="Album masih kosong" />
              : <div className="row g-3">
                  {data.data.map((g) => {
                    const embed = g.type === "video" ? youtubeEmbed(g.video_url) : null;
                    return (
                      <div className="col-6 col-md-4 col-lg-3" key={g.id}>
                        <div className="card-soft gallery-item h-100">
                          {g.type === "foto" ? (
                            <button type="button" className="gallery-thumb" onClick={() => setActive(g)}>
                              <img src={g.image_url} alt={g.caption || "Foto galeri"} loading="lazy" />
                            </button>
                          ) : embed ? (
                            <div className="ratio ratio-16x9">
                              <iframe src={embed} title={g.caption || "Video kegiatan"} allowFullScreen loading="lazy"></iframe>
                            </div>
                          ) : (
                            <div className="img-placeholder gallery-thumb"><i className="bi bi-play-circle"></i></div>
                          )}
                          {g.caption && <p className="small p-2 mb-0">{g.caption}</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
          )}
        </div>
      </section>

      <Lightbox item={active} onClose={() => setActive(null)} />
    </>
  );
}