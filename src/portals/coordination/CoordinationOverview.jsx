import { DEPARTMENTS } from '../../data/seedData';
import { getDepartmentById, usePlatform } from '../../context/usePlatform';
import { StatusBadge } from '../../components/StatusBadge';
import {
  IconAlertOctagon,
  IconAlertTriangle,
  IconBuilding,
  IconCheckCircle,
  IconClock,
  IconFileText,
  IconLayers,
  IconRepeat,
} from '../../components/Icons';

export function CoordinationOverview({ onNavigate, onOpenMonitor }) {
  const { complaints, tasks } = usePlatform();

  const activeComplaints = complaints.filter((c) => ['In Progress', 'Completed'].includes(c.status));
  const awaitingAck = tasks.filter((t) => t.status === 'Awaiting Acknowledgement');
  const inProgress = tasks.filter((t) => t.status === 'In Progress' || t.status === 'Accepted');
  const awaitingOtherDept = tasks.filter((t) => t.dependencies.length > 0 && t.status !== 'Completed');
  const overdueOrDelayed = tasks.filter((t) => (t.isOverdue || t.status === 'Delayed') && t.status !== 'Completed');
  const repeatedReferrals = tasks.filter((t) => t.referralHistory.length >= 2);
  const completed = tasks.filter((t) => t.status === 'Completed');
  const deptsWithPending = new Set(tasks.filter((t) => t.status !== 'Completed').map((t) => t.departmentId)).size;

  const criticalIssues = tasks.filter(
    (t) => t.status !== 'Completed' && (t.isOverdue || t.referralHistory.length >= 2 || t.status === 'Delayed')
  );

  const cards = [
    { label: 'Complaints Under Coordination', value: activeComplaints.length, onClick: () => onNavigate('complaints'), Icon: IconLayers },
    { label: 'Total Departmental Tasks', value: tasks.length, onClick: () => onOpenMonitor('All'), Icon: IconFileText },
    { label: 'Awaiting Acknowledgement', value: awaitingAck.length, onClick: () => onOpenMonitor('Awaiting Acknowledgement'), Icon: IconClock, cls: awaitingAck.length > 0 ? 'warning-card' : '' },
    { label: 'Currently In Progress', value: inProgress.length, onClick: () => onOpenMonitor('In Progress'), Icon: IconClock },
    { label: 'Awaiting Another Dept', value: awaitingOtherDept.length, onClick: () => onNavigate('interdept'), Icon: IconLayers },
    { label: 'Overdue / Delayed Tasks', value: overdueOrDelayed.length, onClick: () => onNavigate('delays'), Icon: IconAlertOctagon, cls: overdueOrDelayed.length > 0 ? 'alert-card' : '' },
    { label: 'Repeatedly Referred (2+)', value: repeatedReferrals.length, onClick: () => onNavigate('referrals'), Icon: IconRepeat, cls: repeatedReferrals.length > 0 ? 'warning-card' : '' },
    { label: 'Completed Tasks', value: completed.length, onClick: () => onOpenMonitor('Completed'), Icon: IconCheckCircle },
    { label: 'Depts With Pending Tasks', value: `${deptsWithPending}/${DEPARTMENTS.length}`, onClick: () => onOpenMonitor('All'), Icon: IconBuilding },
  ];

  return (
    <div className="flex-col gap-4">
      <div className="kpi-grid">
        {cards.map((c) => (
          <button key={c.label} type="button" className={`kpi-card clickable ${c.cls || ''}`} onClick={c.onClick}>
            <div className="kpi-top">
              <span>{c.label}</span>
              <c.Icon size={16} />
            </div>
            <div className="kpi-value">{c.value}</div>
            <div className="kpi-hint">Inspect details →</div>
          </button>
        ))}
      </div>

      {/* Bottleneck & Coordination Warnings */}
      <section className="card">
        <div className="card-header">
          <h2 className="card-title">
            <IconAlertTriangle size={18} style={{ color: 'var(--danger)' }} />
            <span>Important Coordination Issues &amp; Bottlenecks Requiring Attention</span>
          </h2>
          <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => onNavigate('escalation')}>
            Open Escalation &amp; Follow-up Queue
          </button>
        </div>
        <div className="card-body flex-col gap-3">
          {criticalIssues.length === 0 ? (
            <p className="text-sm text-muted">No active bottlenecks or overdue tasks detected.</p>
          ) : (
            criticalIssues.map((t) => {
              const dept = getDepartmentById(t.departmentId);
              return (
                <div
                  key={t.id}
                  style={{
                    padding: 14,
                    borderRadius: 9,
                    border: '1px solid var(--danger-border)',
                    background: '#fffafa',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 260 }}>
                    <div className="flex items-center gap-2 wrap mb-1">
                      <span className="mono font-bold text-sm">{t.id}</span>
                      <span className="mono text-xs text-muted">({t.complaintId})</span>
                      <StatusBadge status={t.status} overdueDays={t.overdueDays} />
                      {t.referralHistory.length >= 2 && (
                        <span className="badge badge-warning">
                          <IconRepeat size={12} /> Referred {t.referralHistory.length}x
                        </span>
                      )}
                    </div>
                    <div className="font-semibold text-sm">
                      {dept.name} — {t.assignedIssue}
                    </div>
                    <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                      {t.systemInactivityNote || t.recordedDelayReason || t.timeInCurrentStage}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {t.referralHistory.length >= 2 && (
                      <button type="button" className="btn btn-warning btn-sm" onClick={() => onNavigate('referrals')}>
                        Inspect Dispute
                      </button>
                    )}
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('escalation')}>
                      Follow Up / Escalate
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
