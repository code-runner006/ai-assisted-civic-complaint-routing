import { DEPARTMENTS } from '../../data/seedData';
import { getDepartmentById, usePlatform } from '../../context/usePlatform';
import { StatusBadge } from '../../components/StatusBadge';
import { HorizontalBarList } from '../../components/SimpleCharts';
import { IconAlertTriangle, IconClock, IconInfo } from '../../components/Icons';

export function DelayAnalysis({ onNavigate }) {
  const { tasks } = usePlatform();

  const delayedTasks = tasks.filter(
    (t) => t.status !== 'Completed' && (t.isOverdue || t.status === 'Delayed' || t.systemInactivityNote || t.recordedDelayReason)
  );

  const deptPendingItems = DEPARTMENTS.map((d) => ({
    label: d.shortName,
    value: tasks.filter((t) => t.departmentId === d.id && t.status !== 'Completed').length,
    color: '#4b5e47',
    extra: `${tasks.filter((t) => t.departmentId === d.id && t.isOverdue && t.status !== 'Completed').length} overdue`,
  }));

  return (
    <div className="flex-col gap-4">
      <div className="callout callout-info">
        <IconInfo size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Delay Attribution Principle:</strong> This screen explicitly separates{' '}
          <strong>System-Detected Inactivity</strong> (factual elapsed time without updates) from{' '}
          <strong>Department-Recorded Delay Reasons</strong> (e.g., equipment wait or prerequisite dependency), rather
          than assuming departmental negligence.
        </div>
      </div>

      <div className="grid-2">
        <HorizontalBarList
          title="Pending &amp; Overdue Workload by Department"
          subtitle="Active tasks currently held per department"
          items={deptPendingItems}
          unit=" active"
        />
        <HorizontalBarList
          title="Average Time Spent at Each Handling Stage"
          subtitle="Observed stage durations across active cases (days)"
          items={[
            { label: 'Review Officer Screening & AI Assessment', value: 0.4, color: '#6d28d9', extra: 'days' },
            { label: 'Awaiting Departmental Acknowledgement', value: 2.8, color: '#b45309', extra: 'days' },
            { label: 'Active Field Repair & Inspection', value: 3.6, color: '#0284c7', extra: 'days' },
            { label: 'Interdepartmental Referral Handoffs', value: 2.5, color: '#b91c1c', extra: 'days' },
          ]}
          unit="d"
        />
      </div>

      <section className="card card-padded flex-col gap-3">
        <div className="flex justify-between items-center wrap gap-2">
          <h2 style={{ fontSize: 16 }}>Tasks With Detected Inactivity or Recorded Delays ({delayedTasks.length})</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('escalation')}>
            Go to Escalation &amp; Follow-up
          </button>
        </div>

        {delayedTasks.map((t) => {
          const dept = getDepartmentById(t.departmentId);
          return (
            <div
              key={t.id}
              style={{
                padding: 14,
                borderRadius: 9,
                border: '1px solid var(--border-medium)',
                background: 'var(--bg-subtle)',
              }}
              className="flex-col gap-2"
            >
              <div className="flex justify-between items-center gap-2 wrap">
                <div className="flex items-center gap-2 wrap">
                  <span className="mono font-bold">{t.id}</span>
                  <span className="text-sm font-semibold">{dept.name}</span>
                  <StatusBadge status={t.status} overdueDays={t.overdueDays} />
                </div>
                <span className="text-xs font-semibold text-muted flex items-center gap-1">
                  <IconClock size={13} /> {t.timeInCurrentStage}
                </span>
              </div>

              <div className="grid-2 mt-1">
                <div
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    background: t.systemInactivityNote ? 'var(--danger-soft)' : '#ffffff',
                    border: `1px solid ${t.systemInactivityNote ? 'var(--danger-border)' : 'var(--border-light)'}`,
                  }}
                >
                  <div className="text-xs font-bold" style={{ color: 'var(--danger)' }}>
                    SYSTEM-DETECTED INACTIVITY
                  </div>
                  <div className="text-sm mt-1">
                    {t.systemInactivityNote || 'No unacknowledged inactivity gap detected.'}
                  </div>
                </div>

                <div
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    background: t.recordedDelayReason ? 'var(--warning-soft)' : '#ffffff',
                    border: `1px solid ${t.recordedDelayReason ? 'var(--warning-border)' : 'var(--border-light)'}`,
                  }}
                >
                  <div className="text-xs font-bold" style={{ color: 'var(--warning)' }}>
                    DEPARTMENT-RECORDED DELAY REASON
                  </div>
                  <div className="text-sm mt-1">
                    {t.recordedDelayReason ? (
                      t.recordedDelayReason
                    ) : (
                      <span className="text-muted flex items-center gap-1">
                        <IconAlertTriangle size={13} /> Unknown / No delay reason recorded by department yet.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
