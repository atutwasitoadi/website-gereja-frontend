import { useState } from "react";
import { updateSettings } from "../../services/adminService";
import { getErrorMessage } from "../../services/api";
import { useProfile } from "../../context/ProfileContext";
import ImageInput from "../common/ImageInput";

const FIELDS = [
  "name", "tagline", "welcome_message", "history", "vision", "mission",
  "address", "phone", "whatsapp", "email", "instagram", "facebook", "youtube", "maps_embed",
];
const URL_FIELDS = ["instagram", "facebook", "youtube"];
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];

function validate(v, logo, hero) {
  const e = {};
  if (!v.name.trim()) e.name = "Nama gereja wajib diisi.";
  if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) e.email = "Format email tidak valid.";
  URL_FIELDS.forEach((f) => {
    if (v[f] && !/^https?:\/\//i.test(v[f])) e[f] = "Tautan harus diawali http:// atau https://";
  });
  if (v.maps_embed.length > 1000) e.maps_embed = "Kode peta maksimal 1000 karakter.";
  if (logo && !TYPES.includes(logo.type)) e.logo = "Format logo tidak didukung.";
  else if (logo && logo.size > 2 * 1024 * 1024) e.logo = "Ukuran logo maksimal 2 MB.";
  if (hero && !TYPES.slice(0, 3).includes(hero.type)) e.hero_image = "Format gambar tidak didukung.";
  else if (hero && hero.size > 4 * 1024 * 1024) e.hero_image = "Ukuran gambar maksimal 4 MB.";
  return e;
}

export default function SettingsForm({ initial, onNotify }) {
  const { refresh } = useProfile();
  const [values, setValues] = useState(() => {
    const v = {};
    FIELDS.forEach((f) => { v[f] = initial[f] ?? ""; });
    return v;
  });
  const [urls, setUrls] = useState({ logo: initial.logo_url, hero: initial.hero_image_url });
  const [logo, setLogo] = useState(null);
  const [hero, setHero] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const onChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(values, logo, hero);
    setErrors(errs);
    if (Object.keys(errs).length) {
      onNotify("error", "Periksa kembali isian yang bertanda merah.");
      return;
    }

    const fd = new FormData();
    FIELDS.forEach((f) => fd.append(f, values[f].trim()));
    if (logo) fd.append("logo", logo);
    if (hero) fd.append("hero_image", hero);

    setSaving(true);
    try {
      const res = await updateSettings(fd);
      setUrls({ logo: res.data.logo_url, hero: res.data.hero_image_url });
      setLogo(null);
      setHero(null);
      await refresh();
      onNotify("success", res.message);
    } catch (err) {
      onNotify("error", getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const input = (name, label, props = {}) => (
    <div className="mb-3">
      <label htmlFor={name} className="form-label fw-semibold">{label}</label>
      <input id={name} name={name} className={`form-control ${errors[name] ? "is-invalid" : ""}`}
        value={values[name]} onChange={onChange} {...props} />
      {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
    </div>
  );

  const area = (name, label, rows = 3, props = {}) => (
    <div className="mb-3">
      <label htmlFor={name} className="form-label fw-semibold">{label}</label>
      <textarea id={name} name={name} rows={rows} className={`form-control ${errors[name] ? "is-invalid" : ""}`}
        value={values[name]} onChange={onChange} {...props} />
      {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="card-soft p-4 mb-3">
        <h5 className="mb-3">Profil Gereja</h5>
        {input("name", "Nama Gereja", { maxLength: 150 })}
        {input("tagline", "Tagline", { maxLength: 200 })}
        {area("welcome_message", "Sambutan (tampil di beranda)", 3, { maxLength: 2000 })}
        {area("vision", "Visi", 3, { maxLength: 2000 })}
        {area("mission", "Misi", 5, { maxLength: 3000 })}
        {area("history", "Sejarah Gereja", 8)}
        <div className="row">
          <div className="col-md-6">
            <ImageInput id="logo" label="Logo" currentUrl={urls.logo} file={logo} error={errors.logo}
              onChange={(f) => { setLogo(f); setErrors({ ...errors, logo: undefined }); }}
              hint="PNG/JPG/WEBP, maksimal 2 MB." />
          </div>
          <div className="col-md-6">
            <ImageInput id="hero_image" label="Gambar Hero" currentUrl={urls.hero} file={hero} error={errors.hero_image}
              onChange={(f) => { setHero(f); setErrors({ ...errors, hero_image: undefined }); }}
              hint="PNG/JPG/WEBP, maksimal 4 MB." />
          </div>
        </div>
      </div>

      <div className="card-soft p-4 mb-3">
        <h5 className="mb-3">Kontak dan Media Sosial</h5>
        {area("address", "Alamat", 3, { maxLength: 500 })}
        <div className="row">
          <div className="col-md-4">{input("phone", "Telepon", { maxLength: 30 })}</div>
          <div className="col-md-4">{input("whatsapp", "Nomor WhatsApp", { maxLength: 30, placeholder: "6281234567890" })}</div>
          <div className="col-md-4">{input("email", "Email", { maxLength: 120 })}</div>
        </div>
        {input("instagram", "Instagram (tautan)", { placeholder: "https://instagram.com/..." })}
        {input("facebook", "Facebook (tautan)", { placeholder: "https://facebook.com/..." })}
        {input("youtube", "YouTube (tautan)", { placeholder: "https://youtube.com/..." })}
        {area("maps_embed", "Kode Embed Google Maps", 3, {
          placeholder: '<iframe src="https://www.google.com/maps/embed?pb=..."></iframe>',
        })}
        <div className="form-text mt-n2">
          Di Google Maps: Bagikan, Sematkan peta, Salin HTML, lalu tempel di sini. Nomor WhatsApp ditulis dengan awalan 62, tanpa tanda + atau spasi.
        </div>
      </div>

      <div className="text-end">
        <button type="submit" className="btn-gold px-5" disabled={saving}>
          {saving ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </div>
    </form>
  );
}