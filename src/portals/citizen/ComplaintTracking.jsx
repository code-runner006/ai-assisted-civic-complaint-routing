import { useState } from 'react';
import { formatDateTime, getDepartmentById, usePlatform } from '../../context/usePlatform';
import { StatusBadge } from '../../components/StatusBadge';
import { CivicMap } from '../../components/CivicMap';
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconBuilding,
  IconCheckCircle,
  IconClock,
  IconHelpCircle,
  IconInfo,
  IconRepeat,
  IconSend,
} from '../../components/Icons';

export function ComplaintTracking({ complaintId, onBack }) {
  const { complaints, tasks, submitClarificationResponse } = usePlatform();
  const [replyText, setReplyText] = useState('');

  const complaint = complaints.find((c) => c.id === complaintId) || complaints[0];
  if (!complaint) {
    return (
      <div className="card empty-state">
        <p>Complaint not found.</p>
        <button type="button" className="btn btn-secondary mt-3" onClick={onBack}>
          Back to My Complaints
        </button>
      </div>
    );
  }

  const relatedTasks = tasks.filter((t) => t.complaintId === complaint.id);
  const delayedTasks = relatedTasks.filter(
    (t) => (t.isOverdue || t.status === 'Delayed' || t.status === 'Referred' || t.status === 'Awaiting Acknowledgement') && t.status !== 'Completed'
  );
  const allReferrals = relatedTasks.flatMap((t) =>
    t.referralHistory.map((r) => ({ ...r, taskId: t.id, issue: t.assignedIssue }))
  );

  const handleClarificationSubmit = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    submitClarificationResponse(complaint.id, { message: replyText.trim() });
    setReplyText('');
  };

  return (
    <div className="flex-col gap-4">
      <div className="flex items-center justify-between gap-3 wrap">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
          <IconArrowLeft size={14} />
          <span>Back to My Complaints</span>
        </button>
        <span className="text-xs text-muted">Last updated: {formatDateTime(complaint.updatedAt)}</span>
      </div>

      {/* Header Summary Card */}
      <div className="card card-padded">
        <div className="flex items-center gap-3 wrap mb-2">
          <h1 className="mono" style={{ fontSize: 21, color: 'var(--civic-navy)' }}>
            {complaint.id}
          </h1>
          <StatusBadge status={complaint.status} />
          <span className="text-xs text-muted">Submitted {formatDateTime(complaint.submittedAt)}</span>
        </div>
        <p style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-primary)' }}>{complaint.description}</p>
        <div className="grid-2 mt-4">
          <CivicMap coords={complaint.coords} locationText={complaint.location} height={180} />
          <div className="flex-col gap-2">
            <div className="text-xs font-bold text-muted" style={{ textTransform: 'uppercase' }}>
              Identified Issues (Plain Language)
            </div>
            {complaint.aiAnalysis.issues.map((iss) => (
              <div
                key={iss.id}
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-light)',
                }}
              >
                <div className="font-semibold text-sm">{iss.title}</div>
                <div className="text-xs text-muted mt-1">{iss.plainExplanation}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Clarification Request Box if Requested */}
      {complaint.status === 'Clarification Requested' && (
        <div className="card card-padded" style={{ borderLeft: '4px solid var(--warning)' }}>
          <div className="flex items-center gap-2 mb-2">
            <IconHelpCircle size={18} style={{ color: 'var(--warning)' }} />
            <h2 style={{ fontSize: 16 }}>Officer Requested Additional Information</h2>
          </div>
          <div className="flex-col gap-2 mb-3">
            {complaint.clarifications.map((clr) => (
              <div
                key={clr.id}
                style={{
                  padding: 11,
                  borderRadius: 8,
                  background: clr.senderRole === 'officer' ? 'var(--warning-soft)' : 'var(--primary-soft)',
                  border: '1px solid var(--border-light)',
                }}
              >
                <div className="text-xs font-bold">
                  {clr.senderName} • {formatDateTime(clr.timestamp)}
                </div>
                <div className="text-sm mt-1">{clr.message}</div>
              </div>
            ))}
          </div>
          <form onSubmit={handleClarificationSubmit} className="flex-col gap-2">
            <label htmlFor="cit-clarify-reply" className="form-label">
              Your Reply / Landmark Details
            </label>
            <textarea
              id="cit-clarify-reply"
              className="textarea"
              rows={2}
              placeholder="Provide the exact street corner, landmark, or extra detail requested..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
            <div>
              <button type="submit" className="btn btn-primary btn-sm" disabled={!replyText.trim()}>
                <IconSend size={14} />
                <span>Send Clarification Response</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delays & Pending Actions Visibility Banner */}
      {delayedTasks.length > 0 && (
        <div className="card card-padded" style={{ borderLeft: '4px solid var(--danger)', background: '#fffafa' }}>
          <div className="flex items-center gap-2 mb-2">
            <IconAlertTriangle size={18} style={{ color: 'var(--danger)' }} />
            <h2 style={{ fontSize: 16 }}>Where Work Is Currently Waiting (Delay Visibility)</h2>
          </div>
          <div className="flex-col gap-2">
            {delayedTasks.map((t) => {
              const dept = getDepartmentById(t.departmentId);
              return (
                <div
                  key={t.id}
                  style={{
                    padding: 11,
                    borderRadius: 8,
                    background: '#ffffff',
                    border: '1px solid var(--danger-border)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 wrap">
                    <span className="font-semibold text-sm">
                      {dept.name} (<span className="mono">{t.id}</span>)
                    </span>
                    <StatusBadge status={t.status} overdueDays={t.overdueDays} />
                  </div>
                  <div className="text-xs text-muted mt-1">
                    Waiting time: <strong>{t.timeInCurrentStage}</strong>
                  </div>
                  {t.recordedDelayReason && (
                    <div className="text-sm mt-1">
                      <strong>Department explanation:</strong> {t.recordedDelayReason}
                    </div>
                  )}
                  {t.systemInactivityNote && (
                    <div className="text-sm mt-1" style={{ color: 'var(--danger)' }}>
                      <strong>System notice:</strong> {t.systemInactivityNote}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Resolution Summary if Completed */}
      {complaint.status === 'Completed' && complaint.resolutionSummary && (
        <div className="callout callout-success">
          <IconCheckCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Final Resolution Outcome:</strong>
            <div className="mt-1">{complaint.resolutionSummary}</div>
          </div>
        </div>
      )}

      {/* Separate Cards for Each Assigned Authority: Responsibility vs Actual Work Completed */}
      <section>
        <h2 style={{ fontSize: 17 }} className="mb-3">
          Assigned Authorities &amp; Task Progress
        </h2>
        {relatedTasks.length === 0 ? (
          <div className="callout callout-info">
            <IconInfo size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              No departmental tasks have been dispatched yet. Current stage: <strong>{complaint.status}</strong>.
            </div>
          </div>
        ) : (
          <div className="grid-2">
            {relatedTasks.map((t) => {
              const dept = getDepartmentById(t.departmentId);
              return (
                <div key={t.id} className="card card-padded flex-col gap-3">
                  <div className="flex justify-between items-start gap-2 wrap">
                    <div>
                      <div className="flex items-center gap-2">
                        <IconBuilding size={16} style={{ color: 'var(--civic-navy)' }} />
                        <h3 style={{ fontSize: 15 }}>{dept.name}</h3>
                      </div>
                      <div className="text-xs text-muted mono mt-1">
                        Task {t.id} • Expected: {t.expectedTimeframe}
                      </div>
                    </div>
                    <StatusBadge status={t.status} overdueDays={t.overdueDays} />
                  </div>

                  {/* Assigned Responsibility (What they are expected to do) */}
                  <div
                    style={{
                      padding: 11,
                      borderRadius: 8,
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-light)',
                    }}
                  >
                    <div className="text-xs font-bold text-muted" style={{ textTransform: 'uppercase' }}>
                      Expected Responsibility (Assigned by Officer)
                    </div>
                    <p className="text-sm mt-1">{t.assignedResponsibility}</p>
                  </div>

                  {/* Actual Work Completed / Actions Taken */}
                  <div
                    style={{
                      padding: 11,
                      borderRadius: 8,
                      background: t.actionsTaken.length > 0 ? 'var(--success-soft)' : '#fff',
                      border: `1px solid ${t.actionsTaken.length > 0 ? 'var(--success-border)' : 'var(--border-light)'}`,
                    }}
                  >
                    <div className="text-xs font-bold" style={{ textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                      Actual Actions Taken &amp; Work Completed
                    </div>
                    {t.actionsTaken.length === 0 ? (
                      <p className="text-sm text-muted mt-1">No field actions recorded yet.</p>
                    ) : (
                      <ul style={{ margin: '6px 0 0 18px', padding: 0 }} className="text-sm">
                        {t.actionsTaken.map((act, idx) => (
                          <li key={idx} style={{ marginBottom: 4 }}>
                            {act}
                          </li>
                        ))}
                      </ul>
                    )}
                    {t.workInProgress && t.status !== 'Completed' && (
                      <p className="text-xs mt-2">
                        <strong>Currently in progress:</strong> {t.workInProgress}
                      </p>
                    )}
                    {t.completionReport && (
                      <p className="text-sm mt-2">
                        <strong>Completion Summary:</strong> {t.completionReport.summary}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Referral History */}
      {allReferrals.length > 0 && (
        <section className="card card-padded">
          <div className="flex items-center gap-2 mb-3">
            <IconRepeat size={17} style={{ color: 'var(--warning)' }} />
            <h2 style={{ fontSize: 16 }}>Department Referral History</h2>
          </div>
          <div className="flex-col gap-2">
            {allReferrals.map((r) => (
              <div
                key={r.id}
                style={{
                  padding: 11,
                  borderRadius: 8,
                  background: 'var(--warning-soft)',
                  border: '1px solid var(--warning-border)',
                }}
              >
                <div className="text-xs font-bold">
                  Task {r.taskId} • {getDepartmentById(r.fromDepartmentId).name} →{' '}
                  {getDepartmentById(r.toDepartmentId).name} • {formatDateTime(r.timestamp)}
                </div>
                <div className="text-sm mt-1">
                  <strong>Recorded reason:</strong> {r.reason}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Chronological Timeline */}
      <section className="card card-padded">
        <div className="flex items-center gap-2 mb-3">
          <IconClock size={17} style={{ color: 'var(--primary)' }} />
          <h2 style={{ fontSize: 16 }}>Complaint Progress Timeline</h2>
        </div>
        <div className="timeline">
          {complaint.history.map((evt) => (
            <div key={evt.id} className="timeline-item">
              <span
                className={`timeline-dot ${
                  evt.actorType === 'ai'
                    ? 'ai'
                    : evt.actorType === 'coordination'
                    ? 'warning'
                    : evt.title.includes('Completed') || evt.title.includes('Resolved')
                    ? 'success'
                    : ''
                }`}
              />
              <div className="flex items-center gap-2 wrap">
                <span className="font-semibold text-sm">{evt.title}</span>
                <span className="text-xs text-muted">• {evt.actorName}</span>
                <span className="text-xs text-muted mono">• {formatDateTime(evt.timestamp)}</span>
              </div>
              <p className="text-sm text-muted mt-1">{evt.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
