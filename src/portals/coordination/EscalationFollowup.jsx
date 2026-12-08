import { useState } from 'react';
import { formatDateTime, getDepartmentById, usePlatform } from '../../context/usePlatform';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { IconAlertOctagon, IconBell, IconSend } from '../../components/Icons';

export function EscalationFollowup() {
  const { tasks, sendFollowUpOrEscalation } = usePlatform();

  const queue = tasks.filter(
    (t) =>
      t.status !== 'Completed' &&
      (t.isOverdue || t.status === 'Delayed' || t.referralHistory.length >= 2 || t.status === 'Awaiting Acknowledgement')
  );

  const [modalTask, setModalTask] = useState(null);
  const [actionType, setActionType] = useState('reminder'); // 'reminder' | 'escalation'
  const [reason, setReason] = useState('');

  const openModal = (task, type) => {
    setModalTask(task);
    setActionType(type);
    setReason('');
  };

  return (
    <div className="flex-col gap-4">
      <div className="callout callout-info">
        <div>
          <strong>Two-Tier Follow-Up Protocol:</strong> Use an <strong>Ordinary Reminder</strong> for gentle status
          checks on pending tasks. Reserve <strong>Formal Escalation</strong> for overdue timeframes, repeated
          referrals, or stalled safety hazards — formal escalations require a recorded reason and confirmation.
        </div>
      </div>

      {queue.length === 0 ? (
        <div className="card empty-state">
          <h3>No tasks currently require follow-up or escalation</h3>
        </div>
      ) : (
        queue.map((t) => {
          const dept = getDepartmentById(t.departmentId);
          return (
            <div key={t.id} className="card card-padded flex-col gap-3">
              <div className="flex justify-between items-start gap-3 wrap">
                <div style={{ flex: 1 }}>
                  <div className="flex items-center gap-2 wrap mb-1">
                    <span className="mono font-bold" style={{ fontSize: 15 }}>
                      {t.id}
                    </span>
                    <span className="mono text-xs text-muted">({t.complaintId})</span>
                    <StatusBadge status={t.status} overdueDays={t.overdueDays} />
                  </div>
                  <div className="font-semibold text-sm">
                    {dept.name} — {t.assignedIssue}
                  </div>
                  <div className="text-xs text-muted mt-1">{t.timeInCurrentStage}</div>
                </div>

                <div className="flex items-center gap-2 wrap">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openModal(t, 'reminder')}>
                    <IconBell size={14} /> Send Ordinary Reminder
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => openModal(t, 'escalation')}>
                    <IconAlertOctagon size={14} /> Issue Formal Escalation
                  </button>
                </div>
              </div>

              {t.escalations.length > 0 && (
                <div className="flex-col gap-2" style={{ borderTop: '1px solid var(--border-light)', paddingTop: 10 }}>
                  <div className="text-xs font-bold text-muted">FOLLOW-UP &amp; ESCALATION HISTORY</div>
                  {t.escalations.map((e) => (
                    <div
                      key={e.id}
                      style={{
                        padding: '8px 12px',
                        borderRadius: 7,
                        background: e.type === 'escalation' ? 'var(--danger-soft)' : 'var(--bg-subtle)',
                        border: `1px solid ${e.type === 'escalation' ? 'var(--danger-border)' : 'var(--border-light)'}`,
                        fontSize: 12.5,
                      }}
                    >
                      <div className="flex items-center gap-2 wrap">
                        <span className={`badge ${e.type === 'escalation' ? 'badge-danger' : 'badge-info'}`}>
                          {e.type === 'escalation' ? 'FORMAL ESCALATION' : 'Ordinary Reminder'}
                        </span>
                        <span className="mono text-xs text-muted">{formatDateTime(e.timestamp)}</span>
                        <span className="text-xs text-muted">by {e.issuedBy}</span>
                      </div>
                      <div className="mt-1">{e.reason}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })
      )}

      <Modal
        isOpen={Boolean(modalTask)}
        onClose={() => setModalTask(null)}
        title={
          actionType === 'escalation'
            ? `Confirm Formal Escalation — ${modalTask?.id}`
            : `Send Ordinary Follow-up Reminder — ${modalTask?.id}`
        }
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalTask(null)}>
              Cancel
            </button>
            <button
              type="button"
              className={`btn ${actionType === 'escalation' ? 'btn-danger' : 'btn-primary'}`}
              disabled={reason.trim().length < 8}
              onClick={() => {
                sendFollowUpOrEscalation(modalTask.id, { type: actionType, reason: reason.trim() });
                setModalTask(null);
              }}
            >
              <IconSend size={14} />{' '}
              {actionType === 'escalation' ? 'Confirm Formal Escalation' : 'Send Reminder'}
            </button>
          </>
        }
      >
        {actionType === 'escalation' ? (
          <div className="callout callout-danger mb-3">
            <IconAlertOctagon size={18} />
            <span>
              Formal escalation flags the task in the department leadership alert queue and permanent audit log.
              Please record a factual reason.
            </span>
          </div>
        ) : (
          <div className="callout callout-info mb-3">
            <IconBell size={18} />
            <span>An ordinary reminder sends a polite status prompt without issuing a formal escalation flag.</span>
          </div>
        )}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">
            Recorded {actionType === 'escalation' ? 'Escalation Reason' : 'Reminder Note'}{' '}
            <span className="required-star">*</span>
          </label>
          <textarea
            className="textarea"
            rows={3}
            placeholder="Enter factual status or action request (min 8 characters)..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
}
