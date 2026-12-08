import { useState } from 'react';
import { formatDateTime, usePlatform } from '../../context/usePlatform';
import { IconHistory } from '../../components/Icons';

export function CoordinationHistory() {
  const { complaints } = usePlatform();
  const [sourceFilter, setSourceFilter] = useState('All'); // 'All' | 'department' | 'coordination' | 'officer'

  const allEvents = complaints
    .flatMap((c) =>
      c.history.map((h) => ({
        ...h,
        complaintId: c.id,
      }))
    )
    .filter((evt) => sourceFilter === 'All' || evt.actorType === sourceFilter)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return (
    <div className="card card-padded flex-col gap-4">
      <div className="flex justify-between items-center gap-3 wrap">
        <div className="flex items-center gap-2">
          <IconHistory size={18} style={{ color: 'var(--primary)' }} />
          <h2 style={{ fontSize: 16 }}>Unified Complaint &amp; Coordination Audit Timeline</h2>
        </div>

        <select
          className="select"
          style={{ width: 250 }}
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          aria-label="Filter audit events by source"
        >
          <option value="All">All Event Sources ({allEvents.length})</option>
          <option value="department">Recorded by Departments</option>
          <option value="coordination">Performed by Coordination Office</option>
          <option value="officer">Review Officer Decisions</option>
          <option value="ai">AI System Suggestions</option>
          <option value="citizen">Citizen Submissions</option>
        </select>
      </div>

      <div className="timeline">
        {allEvents.map((evt) => (
          <div key={evt.id} className="timeline-item">
            <span
              className={`timeline-dot ${
                evt.actorType === 'coordination'
                  ? 'warning'
                  : evt.actorType === 'ai'
                  ? 'ai'
                  : evt.title.includes('Completed')
                  ? 'success'
                  : ''
              }`}
            />
            <div className="flex items-center gap-2 wrap">
              <span className="mono font-bold text-xs">{evt.complaintId}</span>
              <span
                className={`badge ${
                  evt.actorType === 'coordination'
                    ? 'badge-warning'
                    : evt.actorType === 'department'
                    ? 'badge-info'
                    : evt.actorType === 'ai'
                    ? 'badge-ai'
                    : 'badge-neutral'
                }`}
              >
                {evt.actorType === 'coordination'
                  ? 'Coordination Office'
                  : evt.actorType === 'department'
                  ? 'Department Event'
                  : evt.actorType === 'officer'
                  ? 'Review Officer'
                  : evt.actorType === 'ai'
                  ? 'AI Assistant'
                  : 'Citizen'}
              </span>
              <span className="font-semibold text-sm">{evt.title}</span>
              <span className="text-xs text-muted mono">{formatDateTime(evt.timestamp)}</span>
            </div>
            <p className="text-sm text-muted mt-1">{evt.detail}</p>
            <div className="text-xs text-muted mt-1">Actor: {evt.actorName}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
