import useFetch from "../../hooks/useFetch";
import { getAlbums } from "../../services/publicService";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import AlbumCard from "../../components/public/AlbumCard";

export default function Gallery() {
  const { data, loading, error, reload } = useFetch(getAlbums);

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <h1>Galeri</h1>
          <p className="text-muted-soft mb-0">Dokumentasi kegiatan gereja, dikelompokkan per album.</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          {loading && <Loader />}
          {error && <ErrorMessage message={error} onRetry={reload} />}

          {!loading && !error && data && (
            data.data.length === 0
              ? <EmptyState icon="bi-images" title="Belum ada album" text="Dokumentasi kegiatan akan tampil di sini." />
              : <div className="row g-4">
                  {data.data.map((a) => (
                    <div className="col-6 col-md-4 col-lg-3" key={a.id}><AlbumCard album={a} /></div>
                  ))}
                </div>
          )}
        </div>
      </section>
    </>
  );
}