import { useProfile } from "../../context/ProfileContext";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";

// Terima iframe lengkap atau URL langsung, hanya izinkan domain Google Maps
function mapSrc(raw) {
  if (!raw) return null;
  const m = String(raw).match(/src="([^"]+)"/);
  const url = m ? m[1] : String(raw).trim();
  return /^https:\/\/(www\.)?google\.com\/maps\/embed/i.test(url) ? url : null;
}

export default function Contact() {
  const { profile, loading } = useProfile();

  if (loading) return <div className="home-loading"><Loader /></div>;

  const wa = profile?.whatsapp?.replace(/\D/g, "");
  const map = mapSrc(profile?.maps_embed);

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <h1>Kontak</h1>
          <p className="text-muted-soft mb-0">Kami senang mendengar dari Anda.</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-5">
              <div className="card-soft p-4 h-100">
                <h4 className="mb-4">Hubungi Kami</h4>

                <div className="contact-row">
                  <i className="bi bi-geo-alt"></i>
                  <div>
                    <strong>Alamat</strong>
                    <div className="text-muted-soft pre-line">{profile?.address || "-"}</div>
                  </div>
                </div>

                {wa && (
                  <div className="contact-row">
                    <i className="bi bi-whatsapp"></i>
                    <div>
                      <strong>WhatsApp</strong>
                      <div>
                        <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">{profile.whatsapp}</a>
                      </div>
                    </div>
                  </div>
                )}

                {profile?.phone && (
                  <div className="contact-row">
                    <i className="bi bi-telephone"></i>
                    <div>
                      <strong>Telepon</strong>
                      <div><a href={`tel:${profile.phone}`}>{profile.phone}</a></div>
                    </div>
                  </div>
                )}

                {profile?.email && (
                  <div className="contact-row">
                    <i className="bi bi-envelope"></i>
                    <div>
                      <strong>Email</strong>
                      <div><a href={`mailto:${profile.email}`}>{profile.email}</a></div>
                    </div>
                  </div>
                )}

                <div className="d-flex gap-3 mt-4 fs-4">
                  {profile?.instagram && <a href={profile.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><i className="bi bi-instagram"></i></a>}
                  {profile?.facebook && <a href={profile.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><i className="bi bi-facebook"></i></a>}
                  {profile?.youtube && <a href={profile.youtube} target="_blank" rel="noreferrer" aria-label="YouTube"><i className="bi bi-youtube"></i></a>}
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="card-soft p-2 h-100 map-box">
                {map
                  ? <iframe src={map} title="Lokasi gereja" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade"></iframe>
                  : <EmptyState icon="bi-map" title="Peta belum diatur" text="Admin dapat menambahkan peta di menu Pengaturan." />}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}