import { useState } from "react";
import { changePassword } from "../../services/adminService";
import { getErrorMessage } from "../../services/api";

const EMPTY = { current_password: "", password: "", password_confirmation: "" };

export default function PasswordForm({ onNotify }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const onChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!values.current_password) errs.current_password = "Password saat ini wajib diisi.";
    if (values.password.length < 8) errs.password = "Password baru minimal 8 karakter.";
    else if (values.password === values.current_password) errs.password = "Password baru harus berbeda.";
    if (values.password_confirmation !== values.password) errs.password_confirmation = "Konfirmasi tidak cocok.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const res = await changePassword(values);
      onNotify("success", res.message);
      setValues(EMPTY);
    } catch (err) {
      onNotify("error", getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const field = (name, label, auto) => (
    <div className="mb-3">
      <label htmlFor={name} className="form-label fw-semibold">{label}</label>
      <input id={name} name={name} type="password" autoComplete={auto}
        className={`form-control ${errors[name] ? "is-invalid" : ""}`}
        value={values[name]} onChange={onChange} />
      {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="card-soft p-4">
      <h5 className="mb-3">Ganti Password</h5>
      {field("current_password", "Password Saat Ini", "current-password")}
      {field("password", "Password Baru (minimal 8 karakter)", "new-password")}
      {field("password_confirmation", "Ulangi Password Baru", "new-password")}
      <div className="text-end">
        <button type="submit" className="btn-gold" disabled={saving}>
          {saving ? "Menyimpan..." : "Ubah Password"}
        </button>
      </div>
    </form>
  );
}