import { useCallback, useState } from "react";

export default function useToast() {
  const [toast, setToast] = useState(null);

  const show = useCallback((type, text) => {
    setToast({ type, text, id: Date.now() });
    setTimeout(() => setToast(null), 3500);
  }, []);

  return {
    toast,
    success: (text) => show("success", text),
    error: (text) => show("danger", text),
    close: () => setToast(null),
  };
}