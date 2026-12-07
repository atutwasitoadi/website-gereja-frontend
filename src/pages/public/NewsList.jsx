import { useState } from "react";
import useFetch from "../../hooks/useFetch";
import { getNewsList } from "../../services/publicService";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import Pagination from "../../components/common/Pagination";
import NewsCard from "../../components/public/NewsCard";

export default function NewsList() {
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useFetch(() => getNewsList(page), [page]);

  const changePage = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <h1>Berita dan Kegiatan</h1>
          <p className="text-muted-soft mb-0">Kabar terkini dari jemaat.</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          {loading && <Loader />}
          {error && <ErrorMessage message={error} onRetry={reload} />}

          {!loading && !error && data && (
            data.data.length === 0
              ? <EmptyState icon="bi-newspaper" title="Belum ada berita" text="Berita akan tampil di sini setelah dipublikasikan." />
              : <>
                  <div className="row g-4">
                    {data.data.map((n) => (
                      <div className="col-md-6 col-lg-4" key={n.id}><NewsCard item={n} /></div>
                    ))}
                  </div>
                  <Pagination page={data.meta.current_page} lastPage={data.meta.last_page} onChange={changePage} />
                </>
          )}
        </div>
      </section>
    </>
  );
}