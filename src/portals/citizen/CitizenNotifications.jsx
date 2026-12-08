import { formatDateTime, usePlatform } from '../../context/usePlatform';
import { IconAlertTriangle, IconBell, IconCheckCircle, IconInfo } from '../../components/Icons';

export function CitizenNotifications({ onOpenComplaint }) {
  const { notifications, markNotificationRead, markAllNotificationsRead } = usePlatform();

  const important = notifications.filter((n) => n.category === 'action_required');
  const updates = notifications.filter((n) => n.category !== 'action_required');

  const renderItem = (n) => {
    const isAction = n.category === 'action_required';
    const isResolution = n.category === 'resolution';
    return (
      <div
        key={n.id}
        className="card card-padded"
        style={{
          borderLeft: isAction
            ? '4px solid var(--warning)'
            : isResolution
            ? '4px solid var(--success)'
            : !n.read
            ? '4px solid var(--primary)'
            : '1px solid var(--border-light)',
          background: !n.read ? '#fcfdff' : '#ffffff',
        }}
      >
        <div className="flex justify-between items-start gap-3 wrap">
          <div style={{ flex: 1 }}>
            <div className="flex items-center gap-2 wrap mb-1">
              {isAction ? (
                <span className="badge badge-warning">
                  <IconAlertTriangle size={12} /> Action Required
                </span>
              ) : isResolution ? (
                <span className="badge badge-success">
                  <IconCheckCircle size={12} /> Resolved
                </span>
              ) : (
                <span className="badge badge-info">
                  <IconInfo size={12} /> Status Update
                </span>
              )}
              {!n.read && <span className="badge badge-primary">Unread</span>}
              <span className="text-xs text-muted mono">{formatDateTime(n.timestamp)}</span>
            </div>
            <div className="font-semibold" style={{ fontSize: 14.5 }}>
              {n.title}
            </div>
            <p className="text-sm text-muted mt-1">{n.message}</p>
          </div>
          <div className="flex items-center gap-2">
            {!n.read && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => markNotificationRead(n.id)}>
                Mark Read
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                markNotificationRead(n.id);
                onOpenComplaint(n.complaintId);
              }}
            >
              Open {n.complaintId}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-col gap-4" style={{ maxWidth: 880, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Notifications &amp; Updates</h1>
          <p className="page-subtitle">
            Important requests requiring your reply are separated from routine status updates.
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={markAllNotificationsRead}>
          Mark All as Read
        </button>
      </div>

      {important.length > 0 && (
        <section className="flex-col gap-2">
          <h2 style={{ fontSize: 15.5, color: 'var(--warning)' }}>Important — Action Required</h2>
          {important.map(renderItem)}
        </section>
      )}

      <section className="flex-col gap-2">
        <h2 style={{ fontSize: 15.5 }}>Complaint Progress &amp; Resolution Updates</h2>
        {updates.length === 0 ? (
          <div className="card empty-state">
            <IconBell size={24} />
            <p className="mt-2">No updates yet.</p>
          </div>
        ) : (
          updates.map(renderItem)
        )}
      </section>
    </div>
  );
}
