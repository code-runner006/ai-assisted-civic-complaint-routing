import { usePlatform } from '../context/usePlatform';
import { IconAlertTriangle, IconCheckCircle, IconInfo, IconX } from './Icons';

export function ToastStack() {
  const { toasts, dismissToast } = usePlatform();
  if (!toasts.length) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => {
        const Icon =
          t.variant === 'success'
            ? IconCheckCircle
            : t.variant === 'warning' || t.variant === 'danger'
            ? IconAlertTriangle
            : IconInfo;
        return (
          <div key={t.id} className={`toast-item ${t.variant}`}>
            <Icon size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{t.title}</div>
              {t.message && <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 2 }}>{t.message}</div>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss message"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer',
                padding: 2,
              }}
            >
              <IconX size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
