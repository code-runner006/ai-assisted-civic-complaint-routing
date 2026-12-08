import { formatDateTime } from '../../context/usePlatform';
import { PriorityBadge, StatusBadge } from '../../components/StatusBadge';
import {
  IconAlertOctagon,
  IconAlertTriangle,
  IconCheckCircle,
  IconClock,
  IconFileText,
  IconHelpCircle,
  IconRepeat,
} from '../../components/Icons';

export function DepartmentOverview({ deptTasks, activeDept, onFilterTasks, onOpenTask }) {
  const awaitingAck = deptTasks.filter((t) => t.status === 'Awaiting Acknowledgement');
  const accepted = deptTasks.filter((t) => t.status === 'Accepted');
  const inProgress = deptTasks.filter((t) => t.status === 'In Progress');
  const awaitingClarif = deptTasks.filter((t) => t.status === 'Awaiting Clarification');
  const referred = deptTasks.filter((t) => t.status === 'Referred');
  const completed = deptTasks.filter((t) => t.status === 'Completed');
  const overdueOrDelayed = deptTasks.filter(
    (t) => (t.isOverdue || t.status === 'Delayed') && t.status !== 'Completed'
  );

  const pendingAttention = deptTasks.filter((t) => t.status !== 'Completed' && t.status !== 'Rejected');

  const cards = [
    { label: 'Total Tasks Received', value: deptTasks.length, filter: 'All', Icon: IconFileText },
    {
      label: 'Awaiting Acknowledgement',
      value: awaitingAck.length,
      filter: 'Awaiting Acknowledgement',
      Icon: IconClock,
      cls: awaitingAck.length > 0 ? 'warning-card' : '',
    },
    { label: 'Accepted Tasks', value: accepted.length, filter: 'Accepted', Icon: IconCheckCircle },
    { label: 'Currently In Progress', value: inProgress.length, filter: 'In Progress', Icon: IconClock },
    { label: 'Awaiting Clarification', value: awaitingClarif.length, filter: 'Awaiting Clarification', Icon: IconHelpCircle },
    { label: 'Referred Tasks', value: referred.length, filter: 'Referred', Icon: IconRepeat },
    { label: 'Completed Tasks', value: completed.length, filter: 'Completed', Icon: IconCheckCircle },
    {
      label: 'Overdue / Delayed Tasks',
      value: overdueOrDelayed.length,
      filter: 'Delayed',
      Icon: IconAlertOctagon,
      cls: overdueOrDelayed.length > 0 ? 'alert-card' : '',
    },
  ];

  return (
    <div className="flex-col gap-4">
      <div className="visual-banner-card">
        <img
          src="/images/civic-field-crew.svg"
          alt="Department field team inspecting repaired street and lighting"
        />
        <div style={{ padding: 22 }} className="flex flex-col justify-between gap-2">
          <div>
            <span className="badge badge-primary mb-2">Department Scope • {activeDept.code}</span>
            <h2 style={{ fontSize: 19 }}>{activeDept.name}</h2>
            <p className="text-sm text-muted mt-1">{activeDept.jurisdiction}</p>
          </div>
          <div className="text-xs text-muted">
            Department Lead: <strong>{activeDept.lead}</strong> • Use the department selector above to preview any
            city department.
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        {cards.map((c) => (
          <button
            key={c.label}
            type="button"
            className={`kpi-card clickable ${c.cls || ''}`}
            onClick={() => onFilterTasks(c.filter)}
          >
            <div className="kpi-top">
              <span>{c.label}</span>
              <c.Icon size={16} />
            </div>
            <div className="kpi-value">{c.value}</div>
            <div className="kpi-hint">Filter tasks →</div>
          </button>
        ))}
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">
              <IconAlertTriangle size={17} style={{ color: 'var(--warning)' }} />
              <span>Pending Actions Requiring Attention</span>
            </h2>
          </div>
          <div className="card-body flex-col gap-3">
            {pendingAttention.length === 0 ? (
              <p className="text-sm text-muted">No pending tasks currently assigned to {activeDept.shortName}.</p>
            ) : (
              pendingAttention.map((t) => (
                <div
                  key={t.id}
                  style={{
                    padding: 13,
                    borderRadius: 9,
                    border: t.isOverdue ? '1px solid var(--danger-border)' : '1px solid var(--border-light)',
                    background: t.isOverdue ? '#fffafa' : '#fff',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div className="flex items-center gap-2 wrap mb-1">
                      <span className="mono font-bold text-sm">{t.id}</span>
                      <span className="mono text-xs text-muted">({t.complaintId})</span>
                      <StatusBadge status={t.status} overdueDays={t.overdueDays} />
                      <PriorityBadge priority={t.priority} />
                    </div>
                    <div className="font-semibold text-sm">{t.assignedIssue}</div>
                    <div className="text-xs text-muted mt-1">{t.timeInCurrentStage}</div>
                    {t.escalations.length > 0 && (
                      <div className="text-xs mt-1" style={{ color: 'var(--danger)', fontWeight: 600 }}>
                        Latest Coordination Notice: {t.escalations[t.escalations.length - 1].reason}
                      </div>
                    )}
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenTask(t.id)}>
                    Open Task
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">
              <IconClock size={17} style={{ color: 'var(--primary)' }} />
              <span>Recently Received Tasks</span>
            </h2>
          </div>
          <div className="card-body flex-col gap-3">
            {deptTasks.length === 0 ? (
              <p className="text-sm text-muted">No tasks received yet.</p>
            ) : (
              deptTasks.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div>
                    <div className="flex items-center gap-2 wrap">
                      <span className="mono font-bold text-xs">{t.id}</span>
                      <StatusBadge status={t.status} overdueDays={t.overdueDays} />
                    </div>
                    <div className="text-xs text-muted mt-1">
                      Received {formatDateTime(t.receivedAt)} • Target: {t.expectedTimeframe}
                    </div>
                  </div>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => onOpenTask(t.id)}>
                    Inspect
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
