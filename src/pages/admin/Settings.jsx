import useFetch from "../../hooks/useFetch";
import useToast from "../../hooks/useToast";
import { getSettings } from "../../services/adminService";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import Toast from "../../components/common/Toast";
import SettingsForm from "../../components/admin/SettingsForm";
import PasswordForm from "../../components/admin/PasswordForm";
import AdminAccounts from "../../components/admin/AdminAccounts";

export default function Settings() {
  const { data, loading, error, reload } = useFetch(getSettings);
  const toast = useToast();

  const notify = (type, text) => (type === "success" ? toast.success(text) : toast.error(text));

  return (
    <>
      <div className="admin-heading">
        <h2>Pengaturan Website</h2>
        <p className="text-muted-soft mb-0">Profil, kontak, dan akun admin.</p>
      </div>

      {loading && <Loader />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && data && (
        <>
          <SettingsForm initial={data.data} onNotify={notify} />
                   <div className="mt-4">
            <PasswordForm onNotify={notify} />
          </div>
          <div className="mt-4">
            <AdminAccounts onNotify={notify} />
          </div>
        </>
      )}

      <Toast toast={toast.toast} onClose={toast.close} />
    </>
  );
}