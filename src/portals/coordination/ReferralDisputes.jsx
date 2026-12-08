import { Fragment, useState } from 'react';
import { DEPARTMENTS } from '../../data/seedData';
import { formatDateTime, getDepartmentById, usePlatform } from '../../context/usePlatform';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { IconArrowRight, IconRepeat } from '../../components/Icons';

export function ReferralDisputes() {
  const { tasks, resolveReferralDispute, addCoordinationNote } = usePlatform();

  const referredTasks = tasks.filter((t) => t.referralHistory.length > 0);
  const [disputeModalTask, setDisputeModalTask] = useState(null);
  const [targetDeptId, setTargetDeptId] = useState(DEPARTMENTS[0].id);
  const [coordNote, setCoordNote] = useState('');

  return (
    <div className="flex-col gap-4">
      {referredTasks.length === 0 ? (
        <div className="card empty-state">
          <IconRepeat size={26} />
          <h3 className="mt-2">No active referrals or disputes</h3>
        </div>
      ) : (
        referredTasks.map((t) => {
          const isRepeated = t.referralHistory.length >= 2;
          const originalDeptId = t.referralHistory[0].fromDepartmentId;
          return (
            <div
              key={t.id}
              className="card card-padded flex-col gap-3"
              style={{ borderLeft: isRepeated ? '4px solid var(--danger)' : '4px solid var(--warning)' }}
            >
              <div className="flex justify-between items-start gap-3 wrap">
                <div>
                  <div className="flex items-center gap-2 wrap mb-1">
                    <span className="mono font-bold" style={{ fontSize: 15 }}>
                      {t.id}
                    </span>
                    <span className="mono text-xs text-muted">({t.complaintId})</span>
                    <StatusBadge status={t.status} overdueDays={t.overdueDays} />
                    {isRepeated && (
                      <span className="badge badge-danger">
                        <IconRepeat size={12} /> Repeated Referral ({t.referralHistory.length}x) — Dispute Risk
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-sm">{t.assignedIssue}</div>
                  <div className="text-xs text-muted mt-1">
                    Original Assigned Department: <strong>{getDepartmentById(originalDeptId).name}</strong> • Current
                    Holder: <strong>{getDepartmentById(t.departmentId).name}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setDisputeModalTask(t);
                      setTargetDeptId(t.departmentId);
                      setCoordNote('');
                    }}
                  >
                    Direct Responsibility / Note
                  </button>
                </div>
              </div>

              {/* Visual Flow */}
              <div className="flex items-center gap-2 wrap" style={{ padding: 12, borderRadius: 8, background: 'var(--bg-subtle)' }}>
                <span className="text-xs font-bold text-muted">MOVEMENT CHAIN:</span>
                <span className="badge badge-neutral">{getDepartmentById(originalDeptId).shortName} (Original)</span>
                {t.referralHistory.map((r, idx) => (
                  <Fragment key={r.id}>
                    <IconArrowRight size={14} />
                    <span
                      className={`badge ${
                        idx === t.referralHistory.length - 1 ? 'badge-warning' : 'badge-neutral'
                      }`}
                    >
                      {getDepartmentById(r.toDepartmentId).shortName}
                    </span>
                  </Fragment>
                ))}
              </div>

              {/* Each Department's Recorded Explanation Side-by-Side */}
              <div className="grid-2">
                {t.referralHistory.map((r, idx) => (
                  <div
                    key={r.id}
                    style={{
                      padding: 12,
                      borderRadius: 8,
                      border: '1px solid var(--border-light)',
                      background: '#ffffff',
                    }}
                  >
                    <div className="text-xs font-bold">
                      Handoff #{idx + 1}: {getDepartmentById(r.fromDepartmentId).shortName} →{' '}
                      {getDepartmentById(r.toDepartmentId).shortName}
                    </div>
                    <div className="text-xs text-muted mono mt-1">{formatDateTime(r.timestamp)}</div>
                    <div className="text-sm mt-2">
                      <strong>Recorded Explanation:</strong> {r.reason}
                    </div>
                    <div className="text-xs text-muted mt-1">
                      <strong>Evidence:</strong> {r.evidence}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })
      )}

      <Modal
        isOpen={Boolean(disputeModalTask)}
        onClose={() => setDisputeModalTask(null)}
        title={`Resolve Referral Dispute — ${disputeModalTask?.id}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDisputeModalTask(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={!coordNote.trim()}
              onClick={() => {
                addCoordinationNote(disputeModalTask.complaintId, disputeModalTask.id, coordNote.trim());
                setDisputeModalTask(null);
              }}
            >
              Save Coordination Note Only
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!coordNote.trim()}
              onClick={() => {
                resolveReferralDispute(disputeModalTask.id, {
                  assignedDepartmentId: targetDeptId,
                  note: coordNote.trim(),
                });
                setDisputeModalTask(null);
              }}
            >
              Direct to Selected Dept
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Confirm Action Owner Department</label>
          <select className="select" value={targetDeptId} onChange={(e) => setTargetDeptId(e.target.value)}>
            {DEPARTMENTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.code})
              </option>
            ))}
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">
            Coordination Determination / Note <span className="required-star">*</span>
          </label>
          <textarea
            className="textarea"
            rows={3}
            placeholder="Record coordination ruling or request clarification from both departments..."
            value={coordNote}
            onChange={(e) => setCoordNote(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
}
