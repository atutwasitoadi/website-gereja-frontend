import { useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../services/api";

export default function useFetch(fetcher, deps = []) {
  const [reloadKey, setReloadKey] = useState(0);
  // Hasil terakhir beserta kunci permintaan yang menghasilkannya
  const [result, setResult] = useState({ key: null, data: null, error: "" });

  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const requestKey = `${JSON.stringify(deps)}#${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    fetcherRef.current()
      .then((res) => {
        if (!cancelled) setResult({ key: requestKey, data: res, error: "" });
      })
      .catch((e) => {
        if (!cancelled) setResult({ key: requestKey, data: null, error: getErrorMessage(e) });
      });

    // Abaikan hasil lama jika parameter berubah atau komponen ditutup
    return () => { cancelled = true; };
  }, [requestKey]);

  // Masih memuat selama hasil tersimpan belum untuk permintaan terbaru
  const loading = result.key !== requestKey;

  return {
    data: loading ? null : result.data,
    loading,
    error: loading ? "" : result.error,
    reload: () => setReloadKey((k) => k + 1),
  };
}