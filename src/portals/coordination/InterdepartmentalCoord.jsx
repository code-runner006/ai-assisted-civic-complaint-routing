import { useState } from 'react';
import { getDepartmentById, usePlatform } from '../../context/usePlatform';
import { StatusBadge } from '../../components/StatusBadge';
import { IconGitMerge, IconInfo, IconSend } from '../../components/Icons';

export function InterdepartmentalCoord() {
  const { complaints, tasks, toggleDependencyType, addCoordinationNote } = usePlatform();
  const [noteByComplaint, setNoteByComplaint] = useState({});

  const multiDeptComplaints = complaints.filter((c) => {
    const cTasks = tasks.filter((t) => t.complaintId === c.id);
    return cTasks.length > 1;
  });

  return (
    <div className="flex-col gap-4">
      <div className="callout callout-info">
        <IconInfo size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Dependency Clarity:</strong> Dependencies marked <strong>Proposed / Expected</strong> are assumed
          sequencing suggestions and are kept visually distinct from <strong>Confirmed Dependencies</strong> verified
          with the participating departments.
        </div>
      </div>

      {multiDeptComplaints.map((c) => {
        const cTasks = tasks.filter((t) => t.complaintId === c.id);
        const noteVal = noteByComplaint[c.id] || '';
        const coordLogs = c.history.filter((h) => h.actorType === 'coordination');

        return (
          <div key={c.id} className="card card-padded flex-col gap-3">
            <div className="flex justify-between items-start gap-2 wrap">
              <div>
                <div className="flex items-center gap-2 wrap">
                  <IconGitMerge size={16} style={{ color: 'var(--primary)' }} />
                  <span className="mono font-bold" style={{ fontSize: 15 }}>
                    {c.id}
                  </span>
                  <StatusBadge status={c.status} />
                </div>
                <div className="font-semibold text-sm mt-1">{c.description}</div>
              </div>
            </div>

            <div className="grid-2">
              {cTasks.map((t) => (
                <div
                  key={t.id}
                  style={{
                    padding: 12,
                    borderRadius: 8,
                    border: '1px solid var(--border-medium)',
                    background: 'var(--bg-subtle)',
                  }}
                >
                  <div className="flex justify-between items-center gap-2 wrap">
                    <span className="font-semibold text-sm">
                      {getDepartmentById(t.departmentId).shortName} (<span className="mono">{t.id}</span>)
                    </span>
                    <StatusBadge status={t.status} overdueDays={t.overdueDays} />
                  </div>
                  <div className="text-xs text-muted mt-1">{t.assignedResponsibility}</div>

                  {t.dependencies.length > 0 && (
                    <div className="mt-2 pt-2" style={{ borderTop: '1px solid var(--border-light)' }}>
                      {t.dependencies.map((d, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2 wrap text-xs">
                          <div>
                            <span className={`badge ${d.type === 'confirmed' ? 'badge-success' : 'badge-warning'}`}>
                              {d.type === 'confirmed' ? 'Confirmed Dependency' : 'Proposed / Assumed'}
                            </span>{' '}
                            <span>
                              Waits on <strong>{d.departmentName}</strong>: {d.note}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ fontSize: 11 }}
                            onClick={() => toggleDependencyType(t.id, idx)}
                          >
                            Mark as {d.type === 'confirmed' ? 'Proposed' : 'Confirmed'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Coordination Notes */}
            <div className="flex-col gap-2">
              {coordLogs.length > 0 && (
                <div className="text-xs text-muted">
                  <strong>Recent Coordination Log:</strong> {coordLogs[coordLogs.length - 1].detail}
                </div>
              )}
              <div className="flex gap-2 items-center">
                <input
                  className="input"
                  placeholder="Record coordination note or request for interdepartmental cooperation..."
                  value={noteVal}
                  onChange={(e) => setNoteByComplaint((prev) => ({ ...prev, [c.id]: e.target.value }))}
                />
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={!noteVal.trim()}
                  onClick={() => {
                    addCoordinationNote(c.id, null, noteVal.trim());
                    setNoteByComplaint((prev) => ({ ...prev, [c.id]: '' }));
                  }}
                >
                  <IconSend size={13} /> Record Note
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
