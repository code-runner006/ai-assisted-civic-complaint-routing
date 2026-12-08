import { Fragment } from 'react';
import { formatDateTime, getDepartmentById, usePlatform } from '../../context/usePlatform';
import { StatusBadge } from '../../components/StatusBadge';
import { IconArrowRight, IconRepeat } from '../../components/Icons';

export function DepartmentReferrals({ activeDeptId, onOpenTask }) {
  const { tasks } = usePlatform();

  const referredToMe = tasks.filter(
    (t) =>
      t.departmentId === activeDeptId &&
      t.referralHistory.some((r) => r.toDepartmentId === activeDeptId)
  );
  const referredByMe = tasks.filter((t) =>
    t.referralHistory.some((r) => r.fromDepartmentId === activeDeptId)
  );

  const renderChain = (t) => (
    <div key={t.id} className="card card-padded flex-col gap-3">
      <div className="flex justify-between items-start gap-2 wrap">
        <div>
          <div className="flex items-center gap-2 wrap">
            <span className="mono font-bold">{t.id}</span>
            <span className="mono text-xs text-muted">({t.complaintId})</span>
            <StatusBadge status={t.status} overdueDays={t.overdueDays} />
            <span className="badge badge-warning">{t.referralHistory.length} referral(s)</span>
          </div>
          <div className="font-semibold text-sm mt-1">{t.assignedIssue}</div>
        </div>
        {t.departmentId === activeDeptId && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenTask(t.id)}>
            Open &amp; Act
          </button>
        )}
      </div>

      {/* Complete Referral Chain Visual */}
      <div className="flex items-center gap-2 wrap" style={{ padding: 10, borderRadius: 8, background: 'var(--bg-subtle)' }}>
        <span className="text-xs font-bold text-muted">REFERRAL CHAIN:</span>
        {t.referralHistory.map((r, idx) => (
          <Fragment key={r.id}>
            {idx === 0 && (
              <span className="badge badge-neutral">{getDepartmentById(r.fromDepartmentId).shortName}</span>
            )}
            <IconArrowRight size={13} />
            <span
              className={`badge ${
                idx === t.referralHistory.length - 1 ? 'badge-warning' : 'badge-neutral'
              }`}
            >
              {getDepartmentById(r.toDepartmentId).shortName}
              {idx === t.referralHistory.length - 1 ? ' (Current Action Owner)' : ''}
            </span>
          </Fragment>
        ))}
      </div>

      <div className="flex-col gap-2">
        {t.referralHistory.map((r) => (
          <div
            key={r.id}
            style={{
              padding: 10,
              borderRadius: 8,
              border: '1px solid var(--border-light)',
              fontSize: 13,
            }}
          >
            <div className="text-xs font-bold">
              {getDepartmentById(r.fromDepartmentId).name} → {getDepartmentById(r.toDepartmentId).name} •{' '}
              <span className="mono text-muted">{formatDateTime(r.timestamp)}</span>
            </div>
            <div className="mt-1">
              <strong>Reason:</strong> {r.reason}
            </div>
            <div className="text-xs text-muted mt-1">
              Evidence: {r.evidence} • Status: {r.status}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex-col gap-4">
      <section className="flex-col gap-3">
        <h2 style={{ fontSize: 16 }}>Tasks Referred TO {getDepartmentById(activeDeptId).shortName}</h2>
        {referredToMe.length === 0 ? (
          <div className="card empty-state">
            <IconRepeat size={24} />
            <p className="mt-2">No tasks have been referred to this department.</p>
          </div>
        ) : (
          referredToMe.map(renderChain)
        )}
      </section>

      <section className="flex-col gap-3">
        <h2 style={{ fontSize: 16 }}>Tasks Referred BY {getDepartmentById(activeDeptId).shortName}</h2>
        {referredByMe.length === 0 ? (
          <div className="card empty-state">
            <p>This department has not referred any tasks outwards.</p>
          </div>
        ) : (
          referredByMe.map(renderChain)
        )}
      </section>
    </div>
  );
}
