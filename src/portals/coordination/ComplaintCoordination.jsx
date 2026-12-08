import { getDepartmentById, usePlatform } from '../../context/usePlatform';
import { PriorityBadge, StatusBadge } from '../../components/StatusBadge';
import { IconLayers, IconRepeat } from '../../components/Icons';

export function ComplaintCoordination({ onNavigate }) {
  const { complaints, tasks } = usePlatform();

  const coordinated = complaints.filter((c) => tasks.some((t) => t.complaintId === c.id));

  return (
    <div className="flex-col gap-4">
      {coordinated.length === 0 ? (
        <div className="card empty-state">
          <IconLayers size={26} />
          <p className="mt-2">No complaints currently have forwarded departmental tasks.</p>
        </div>
      ) : (
        coordinated.map((c) => {
          const cTasks = tasks.filter((t) => t.complaintId === c.id);
          const doneCount = cTasks.filter((t) => t.status === 'Completed').length;
          const pct = Math.round((doneCount / cTasks.length) * 100);
          const uniqueDepts = Array.from(new Set(cTasks.map((t) => getDepartmentById(t.departmentId).shortName)));

          return (
            <div key={c.id} className="card card-padded flex-col gap-3">
              <div className="flex justify-between items-start gap-3 wrap">
                <div style={{ flex: 1, minWidth: 260 }}>
                  <div className="flex items-center gap-2 wrap mb-1">
                    <span className="mono font-bold" style={{ fontSize: 15.5, color: 'var(--civic-navy)' }}>
                      {c.id}
                    </span>
                    <StatusBadge status={c.status} />
                    <PriorityBadge priority={c.priority} />
                    {cTasks.length > 1 && <span className="badge badge-info">Multi-Department ({cTasks.length} tasks)</span>}
                  </div>
                  <p className="font-semibold text-sm">{c.description}</p>
                  <div className="text-xs text-muted mt-1">
                    Involved Departments: <strong>{uniqueDepts.join(', ')}</strong> • Location: {c.location}
                  </div>
                </div>

                <div style={{ minWidth: 180 }}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>Overall Task Completion</span>
                    <span className="mono">
                      {doneCount}/{cTasks.length} ({pct}%)
                    </span>
                  </div>
                  <div style={{ height: 8, borderRadius: 999, background: 'var(--bg-muted)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: pct === 100 ? 'var(--success)' : 'var(--primary)',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Individual Tasks Table under this Complaint */}
              <div className="table-wrap" style={{ border: '1px solid var(--border-light)', borderRadius: 8 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Task ID</th>
                      <th>Department</th>
                      <th>Assigned Issue &amp; Pending Action</th>
                      <th>Dependencies</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cTasks.map((t) => (
                      <tr key={t.id} className={t.isOverdue && t.status !== 'Completed' ? 'row-overdue' : ''}>
                        <td className="mono font-bold">{t.id}</td>
                        <td className="font-semibold">{getDepartmentById(t.departmentId).name}</td>
                        <td>
                          <div className="font-semibold text-xs">{t.assignedIssue}</div>
                          <div className="text-xs text-muted mt-1">Pending: {t.pendingActivities}</div>
                        </td>
                        <td className="text-xs">
                          {t.dependencies.length === 0
                            ? 'Independent'
                            : t.dependencies.map((d, i) => (
                                <div key={i}>
                                  <span className={`badge ${d.type === 'confirmed' ? 'badge-info' : 'badge-neutral'}`}>
                                    {d.type === 'confirmed' ? 'Confirmed' : 'Proposed'}
                                  </span>{' '}
                                  {d.departmentName}
                                </div>
                              ))}
                        </td>
                        <td>
                          <div className="flex flex-col gap-1">
                            <StatusBadge status={t.status} overdueDays={t.overdueDays} />
                            {t.referralHistory.length > 0 && (
                              <span className="text-xs" style={{ color: 'var(--warning)' }}>
                                <IconRepeat size={11} /> {t.referralHistory.length} referral(s)
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('interdept')}>
                  Manage Dependencies
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('monitoring')}>
                  Open in Task Monitor
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
