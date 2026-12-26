import { useEffect, useRef, useState, useCallback } from "react";

const TOAST_DURATION_MS = 3000;

export default function Toast({ type = "success", title, message, onClose }) {
  // Keep the latest onClose in a ref so re-renders don't restart the 3s timer.
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);

  useEffect(() => {
    const t = setTimeout(() => closeRef.current(), TOAST_DURATION_MS);
    return () => clearTimeout(t);
  }, []);

  const config = {
    success: { icon: "✓", color: "var(--success)", bg: "var(--success-dim)", border: "var(--success)" },
    error:   { icon: "✕", color: "var(--error)",   bg: "var(--error-dim)",   border: "var(--error)"   },
    warning: { icon: "⚠", color: "var(--warning)", bg: "var(--warning-dim)", border: "var(--warning)" },
    info:    { icon: "ℹ", color: "var(--info)",    bg: "var(--info-dim)",    border: "var(--info)"    },
  }[type];

  return (
    <div role="alert" style={{ ...s.toast, borderTop: `3px solid ${config.border}` }}>
      <span style={{ ...s.icon, color: config.color, background: config.bg }}>{config.icon}</span>
      <div style={s.body}>
        {title && <div style={{ ...s.title, color: config.color }}>{title}</div>}
        {message && <div style={s.msg}>{message}</div>}
      </div>
      <button onClick={onClose} style={s.close} aria-label="Close">✕</button>
      <div style={{ ...s.progress, background: config.color }} />
    </div>
  );
}

export function ToastContainer({ toasts, onClose }) {
  return (
    <div style={s.container}>
      {toasts.map((t) => (
        <Toast key={t.id} {...t} onClose={() => onClose(t.id)} />
      ))}
    </div>
  );
}

// Hook
let toastCounter = 0;
export function useToast() {
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((toast) => {
    const id = ++toastCounter;
    setToasts((prev) => [...prev, { ...toast, id }]);
  }, []);
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  return { toasts, addToast, removeToast };
}

const s = {
  // Full-screen layer, toasts centered; clicks pass through except on the toast itself.
  container: {
    position: "fixed", inset: 0,
    zIndex: 9999,
    display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    gap: 12,
    padding: 20,
    pointerEvents: "none",
  },
  toast: {
    position: "relative", overflow: "hidden",
    display: "flex", alignItems: "center", gap: 14,
    padding: "18px 20px",
    width: "min(420px, 100%)",
    borderRadius: 14,
    background: "var(--bg2)",
    border: "1px solid var(--border2)",
    boxShadow: "0 24px 60px -12px rgba(0,0,0,0.6)",
    animation: "toastPop 0.22s ease",
    pointerEvents: "auto",
  },
  icon: {
    width: 36, height: 36, borderRadius: "50%",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 16, fontWeight: 700, flexShrink: 0,
  },
  body: { flex: 1, minWidth: 0 },
  title: { fontWeight: 700, fontSize: 15, marginBottom: 2 },
  msg: { fontSize: 13.5, color: "var(--text2)", lineHeight: 1.45 },
  close: {
    background: "none", color: "var(--text3)",
    padding: "4px 6px", fontSize: 12, flexShrink: 0,
  },
  // Shrinks over the 3s lifetime so users see how long it stays.
  progress: {
    position: "absolute", left: 0, bottom: 0, height: 3, width: "100%",
    transformOrigin: "left",
    animation: `toastProgress ${TOAST_DURATION_MS}ms linear forwards`,
  },
};
