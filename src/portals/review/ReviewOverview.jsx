import { formatDateTime, usePlatform } from '../../context/usePlatform';
import { PriorityBadge, StatusBadge } from '../../components/StatusBadge';
import {
  IconAlertTriangle,
  IconBell,
  IconCheckCircle,
  IconClock,
  IconFileText,
  IconHelpCircle,
  IconSparkles,
} from '../../components/Icons';

export function ReviewOverview({ onFilterQueue, onOpenWorkbench }) {
  const { complaints } = usePlatform();

  const total = complaints.length;
  const newAwaiting = complaints.filter((c) => c.status === 'New');
  const awaitingAi = complaints.filter((c) => c.status === 'Awaiting AI Review');
  const awaitingDecision = complaints.filter(
    (c) =>
      c.status === 'Awaiting AI Review' &&
      c.aiAnalysis.suggestedAuthorities.some((s) => s.decision === 'pending')
  );
  const awaitingClarif = complaints.filter((c) => c.status === 'Clarification Requested');
  const approvedTaskPrep = complaints.filter((c) => c.status === 'Approved — Task Prep');

  const pendingActions = complaints.filter((c) =>
    ['New', 'Awaiting AI Review', 'Clarification Requested', 'Approved — Task Prep'].includes(c.status)
  );

  const cards = [
    {
      label: 'Total Complaints Received',
      value: total,
      hint: 'View all complaints',
      filter: 'All',
      Icon: IconFileText,
    },
    {
      label: 'New Awaiting Screening',
      value: newAwaiting.length,
      hint: 'Needs preliminary checklist',
      filter: 'New',
      Icon: IconClock,
      cls: newAwaiting.length > 0 ? 'warning-card' : '',
    },
    {
      label: 'Awaiting AI Analysis Review',
      value: awaitingAi.length,
      hint: 'Verify AI issues & clauses',
      filter: 'Awaiting AI Review',
      Icon: IconSparkles,
    },
    {
      label: 'Awaiting Officer Decision',
      value: awaitingDecision.length,
      hint: 'Pending authority confirmation',
      filter: 'Awaiting AI Review',
      Icon: IconAlertTriangle,
    },
    {
      label: 'Awaiting Clarification',
      value: awaitingClarif.length,
      hint: 'Citizen reply tracking',
      filter: 'Clarification Requested',
      Icon: IconHelpCircle,
    },
    {
      label: 'Approved — Task Prep',
      value: approvedTaskPrep.length,
      hint: 'Ready to prepare tasks',
      filter: 'Approved — Task Prep',
      Icon: IconCheckCircle,
    },
  ];

  return (
    <div className="flex-col gap-4">
      {/* Clickable Summary KPI Cards */}
      <div className="kpi-grid">
        {cards.map((c) => (
          <button
            key={c.label}
            type="button"
            className={`kpi-card clickable ${c.cls || ''}`}
            onClick={() => onFilterQueue(c.filter)}
          >
            <div className="kpi-top">
              <span>{c.label}</span>
              <c.Icon size={16} />
            </div>
            <div className="kpi-value">{c.value}</div>
            <div className="kpi-hint">{c.hint} →</div>
          </button>
        ))}
      </div>

      <div className="grid-2">
        {/* Pending Actions Requiring Attention */}
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">
              <IconAlertTriangle size={17} style={{ color: 'var(--warning)' }} />
              <span>Pending Actions Requiring Attention</span>
            </h2>
            <span className="badge badge-warning">{pendingActions.length} active</span>
          </div>
          <div className="card-body flex-col gap-3">
            {pendingActions.length === 0 ? (
              <p className="text-sm text-muted">All incoming complaints have been processed.</p>
            ) : (
              pendingActions.map((c) => (
                <div
                  key={c.id}
                  style={{
                    padding: 13,
                    borderRadius: 9,
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div className="flex items-center gap-2 wrap mb-1">
                      <span className="mono font-bold text-sm">{c.id}</span>
                      <StatusBadge status={c.status} />
                      <PriorityBadge priority={c.priority} />
                    </div>
                    <div className="text-sm font-semibold">
                      {c.description.slice(0, 88)}
                      {c.description.length > 88 ? '…' : ''}
                    </div>
                    <div className="text-xs text-muted mt-1">{c.location}</div>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenWorkbench(c.id)}>
                    Open &amp; Review
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Notifications & Recent Intake */}
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">
              <IconBell size={17} style={{ color: 'var(--primary)' }} />
              <span>Important Updates &amp; Recently Received</span>
            </h2>
          </div>
          <div className="card-body flex-col gap-3">
            {complaints.slice(0, 4).map((c) => (
              <div
                key={c.id}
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
                    <span className="mono font-bold text-xs">{c.id}</span>
                    <StatusBadge status={c.status} />
                    {c.possibleDuplicates.length > 0 && c.status === 'New' && (
                      <span className="badge badge-warning">Possible Duplicate</span>
                    )}
                  </div>
                  <div className="text-xs text-muted mt-1">
                    {c.citizenName} • {formatDateTime(c.submittedAt)}
                  </div>
                </div>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => onOpenWorkbench(c.id)}>
                  Inspect
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
