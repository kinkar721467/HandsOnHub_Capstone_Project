import { useState, useCallback, useRef, useEffect } from "react";

/* ── Single toast ──────────────────────────────────────────────── */
function Toast({ id, type, message, onClose }) {
  useEffect(() => {
    const t = setTimeout(() => onClose(id), 4000);
    return () => clearTimeout(t);
  }, [id, onClose]);

  const styles = {
    success: { icon: "✓", bar: "#22c55e", bg: "rgba(34,197,94,0.12)", border: "rgba(34,197,94,0.3)" },
    error:   { icon: "✕", bar: "#ef4444", bg: "rgba(239,68,68,0.12)",  border: "rgba(239,68,68,0.3)"  },
    info:    { icon: "i", bar: "#6366f1", bg: "rgba(99,102,241,0.12)", border: "rgba(99,102,241,0.3)" },
  };
  const s = styles[type] ?? styles.info;

  return (
    <div
      className="flex items-start gap-3 px-4 py-3 rounded-xl text-sm text-white
                 shadow-2xl shadow-black/40 animate-slide-in"
      style={{
        background:   s.bg,
        border:       `1px solid ${s.border}`,
        backdropFilter: "blur(16px)",
        minWidth: 280,
        maxWidth: 360,
      }}
    >
      {/* colour bar */}
      <div className="w-0.5 self-stretch rounded-full flex-shrink-0" style={{ background: s.bar }} />
      <div className="flex-1 leading-relaxed">{message}</div>
      <button onClick={() => onClose(id)} className="text-gray-500 hover:text-gray-300 transition-colors flex-shrink-0 mt-0.5">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>
  );
}

/* ── Container ─────────────────────────────────────────────────── */
export function ToastContainer({ toasts, onClose }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <Toast {...t} onClose={onClose} />
        </div>
      ))}
    </div>
  );
}

/* ── Hook ──────────────────────────────────────────────────────── */
let _id = 0;
export function useToast() {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((type, message) => {
    const id = ++_id;
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  const success = useCallback((msg) => toast("success", msg), [toast]);
  const error   = useCallback((msg) => toast("error",   msg), [toast]);
  const info    = useCallback((msg) => toast("info",    msg), [toast]);

  return { toasts, dismiss, success, error, info };
}
