import { useState } from "react";
import { sendPrayer } from "../../services/publicService";
import { getErrorMessage } from "../../services/api";

const initial = { name: "", message: "" };

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = "Nama minimal 2 karakter.";
  if (v.name.length > 100) e.name = "Nama maksimal 100 karakter.";
  if (v.message.trim().length < 10) e.message = "Isi permohonan minimal 10 karakter.";
  if (v.message.length > 2000) e.message = "Isi permohonan maksimal 2000 karakter.";
  return e;
}

export default function Prayer() {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [alert, setAlert] = useState(null); // { type, text }

  const onChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSending(true);
    setAlert(null);
    try {
      const res = await sendPrayer({ name: values.name.trim(), message: values.message.trim() });
      setAlert({ type: "success", text: res.message });
      setValues(initial);
    } catch (err) {
      setAlert({ type: "danger", text: getErrorMessage(err) });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <h1>Permohonan Dukungan Doa</h1>
          <p className="text-muted-soft mb-0">Anda tidak sendirian. Kami siap mendoakan Anda.</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="row g-4 justify-content-center">
            <div className="col-lg-4">
              <div className="card-soft p-4 h-100 prayer-note">
                <i className="bi bi-heart fs-2"></i>
                <h4 className="mt-2">Tuhan mendengar</h4>
                <p className="mb-3 text-muted-soft">"Serahkanlah segala kekuatiranmu kepada-Nya, sebab Ia yang memelihara kamu." (1 Ptr. 5:7)</p>
                <p className="small mb-0 text-muted-soft">
                  Permohonan Anda bersifat pribadi dan hanya dapat dibaca oleh pelayan yang berwenang.
                </p>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="card-soft p-4">
                {alert && (
                  <div className={`alert alert-${alert.type}`} role="alert">{alert.text}</div>
                )}
                <form onSubmit={onSubmit} noValidate>
                  <div className="mb-3">
                    <label htmlFor="name" className="form-label fw-semibold">Nama</label>
                    <input
                      id="name" name="name" type="text"
                      className={`form-control ${errors.name ? "is-invalid" : ""}`}
                      value={values.name} onChange={onChange}
                      placeholder="Nama Anda" maxLength={100}
                    />
                    {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                  </div>

                  <div className="mb-3">
                    <label htmlFor="message" className="form-label fw-semibold">Isi Permohonan Doa</label>
                    <textarea
                      id="message" name="message" rows="6"
                      className={`form-control ${errors.message ? "is-invalid" : ""}`}
                      value={values.message} onChange={onChange}
                      placeholder="Tuliskan pokok doa Anda..." maxLength={2000}
                    />
                    {errors.message && <div className="invalid-feedback">{errors.message}</div>}
                    <div className="form-text text-end">{values.message.length}/2000</div>
                  </div>

                  <button type="submit" className="btn-gold w-100" disabled={sending}>
                    {sending ? "Mengirim..." : "Kirim Permohonan Doa"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}