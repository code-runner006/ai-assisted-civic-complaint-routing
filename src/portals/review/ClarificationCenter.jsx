import { useState } from 'react';
import { formatDateTime, usePlatform } from '../../context/usePlatform';
import { StatusBadge } from '../../components/StatusBadge';
import { IconCheckCircle, IconMessageSquare, IconSend } from '../../components/Icons';

export function ClarificationCenter({ onOpenWorkbench }) {
  const { complaints, requestClarification, resumeFromClarification } = usePlatform();
  const [followUpId, setFollowUpId] = useState(null);
  const [followUpMsg, setFollowUpMsg] = useState('');

  const clarifCases = complaints.filter(
    (c) => c.status === 'Clarification Requested' || c.clarifications.length > 0
  );

  return (
    <div className="flex-col gap-4">
      {clarifCases.length === 0 ? (
        <div className="card empty-state">
          <IconMessageSquare size={26} />
          <h3 className="mt-2">No complaints awaiting clarification</h3>
          <p className="text-sm text-muted mt-1">
            When you request additional details during screening, the conversation thread appears here.
          </p>
        </div>
      ) : (
        clarifCases.map((c) => (
          <div key={c.id} className="card card-padded flex-col gap-3">
            <div className="flex justify-between items-start gap-3 wrap">
              <div>
                <div className="flex items-center gap-2 wrap">
                  <span className="mono font-bold" style={{ fontSize: 15 }}>
                    {c.id}
                  </span>
                  <StatusBadge status={c.status} />
                  <span className="text-xs text-muted">Citizen: {c.citizenName}</span>
                </div>
                <div className="text-sm font-semibold mt-1">{c.description}</div>
              </div>

              <div className="flex items-center gap-2">
                {c.status === 'Clarification Requested' && (
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={() => {
                      resumeFromClarification(c.id);
                      onOpenWorkbench(c.id);
                    }}
                  >
                    <IconCheckCircle size={14} /> Resume Review
                  </button>
                )}
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => onOpenWorkbench(c.id)}>
                  Open Workbench
                </button>
              </div>
            </div>

            {/* Chronological Communication History distinguishing Sent vs Received */}
            <div className="flex-col gap-2">
              {c.clarifications.map((msg) => {
                const isOfficer = msg.senderRole === 'officer';
                return (
                  <div
                    key={msg.id}
                    style={{
                      padding: 12,
                      borderRadius: 8,
                      background: isOfficer ? 'var(--bg-subtle)' : 'var(--primary-soft)',
                      border: `1px solid ${isOfficer ? 'var(--border-light)' : 'var(--primary-border)'}`,
                      marginLeft: isOfficer ? 0 : 28,
                      marginRight: isOfficer ? 28 : 0,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold">
                        {isOfficer ? 'Sent Officer Request' : 'Received Citizen Response'} — {msg.senderName}
                      </span>
                      <span className="mono text-muted">{formatDateTime(msg.timestamp)}</span>
                    </div>
                    {msg.reason && isOfficer && (
                      <div className="text-xs text-muted mt-1">
                        <strong>Reason:</strong> {msg.reason}
                      </div>
                    )}
                    <p className="text-sm mt-1">{msg.message}</p>
                  </div>
                );
              })}
            </div>

            {followUpId === c.id ? (
              <div className="flex gap-2 items-center">
                <input
                  className="input"
                  placeholder="Write follow-up clarification question..."
                  value={followUpMsg}
                  onChange={(e) => setFollowUpMsg(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={!followUpMsg.trim()}
                  onClick={() => {
                    requestClarification(c.id, {
                      reason: 'Follow-up Clarification Request',
                      message: followUpMsg.trim(),
                    });
                    setFollowUpMsg('');
                    setFollowUpId(null);
                  }}
                >
                  <IconSend size={13} /> Send
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFollowUpId(null)}>
                  Cancel
                </button>
              </div>
            ) : (
              <div>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setFollowUpId(c.id)}>
                  Send Another Clarification Request
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
