import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useProfile } from "../../context/ProfileContext";
import { getErrorMessage } from "../../services/api";

export default function Login() {
  const { user, signIn } = useAuth();
  const { profile, loading } = useProfile();
  const navigate = useNavigate();

  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [show, setShow] = useState(false);

  if (user) return <Navigate to="/admin/dashboard" replace />;

  const onChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!values.email.trim()) errs.email = "Email wajib diisi.";
    else if (!/^\S+@\S+\.\S+$/.test(values.email)) errs.email = "Format email tidak valid.";
    if (!values.password) errs.password = "Password wajib diisi.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSending(true);
    setMessage("");
    try {
      await signIn(values.email.trim(), values.password);
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setMessage(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="login-page">
      <div className="card-soft login-card">
        <div className="text-center mb-4">
                    {profile?.logo_url
            ? <img src={profile.logo_url} alt="Logo" className="login-logo" />
            : !loading && <i className="bi bi-plus-lg brand-mark login-mark"></i>}
          <h3 className="mt-2 mb-1">{profile?.name || "GITJ Ngeling"}</h3>
          <p className="text-muted-soft mb-0">Masuk ke dashboard admin</p>
        </div>

        {message && <div className="alert alert-danger" role="alert">{message}</div>}

        <form onSubmit={onSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="email" className="form-label fw-semibold">Email</label>
            <input
              id="email" name="email" type="email" autoComplete="username"
              className={`form-control ${errors.email ? "is-invalid" : ""}`}
              value={values.email} onChange={onChange}
              placeholder="admin@contoh.com"
            />
            {errors.email && <div className="invalid-feedback">{errors.email}</div>}
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="form-label fw-semibold">Password</label>
            <div className="input-group">
              <input
                id="password" name="password" type={show ? "text" : "password"}
                autoComplete="current-password"
                className={`form-control ${errors.password ? "is-invalid" : ""}`}
                value={values.password} onChange={onChange}
                placeholder="Password"
              />
              <button type="button" className="btn btn-outline-secondary" onClick={() => setShow(!show)} aria-label="Tampilkan password">
                <i className={`bi ${show ? "bi-eye-slash" : "bi-eye"}`}></i>
              </button>
              {errors.password && <div className="invalid-feedback">{errors.password}</div>}
            </div>
          </div>

          <button type="submit" className="btn-gold w-100" disabled={sending}>
            {sending ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <div className="text-center mt-4">
          <a href="/" className="small">&larr; Kembali ke website</a>
        </div>
      </div>
    </div>
  );
}