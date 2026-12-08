import { useState } from 'react';
import { formatDateTime, usePlatform } from '../../context/usePlatform';
import { PriorityBadge, StatusBadge } from '../../components/StatusBadge';
import { IconCamera, IconFileText, IconSearch } from '../../components/Icons';

export function IncomingComplaints({ stageFilter = 'All', onStageFilterChange, onOpenWorkbench }) {
  const { complaints } = usePlatform();
  const [search, setSearch] = useState('');

  const filtered = complaints.filter((c) => {
    const matchesStage =
      stageFilter === 'All'
        ? true
        : stageFilter === 'Previously Processed'
        ? ['In Progress', 'Completed', 'Rejected', 'Duplicate'].includes(c.status)
        : c.status === stageFilter;
    const q = search.trim().toLowerCase();
    const matchesText =
      !q ||
      c.id.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q);
    return matchesStage && matchesText;
  });

  return (
    <div className="card">
      <div className="card-header">
        <div className="toolbar" style={{ marginBottom: 0, width: '100%' }}>
          <div className="toolbar-left">
            <div className="search-box">
              <IconSearch size={15} className="search-box-icon" />
              <input
                className="input"
                placeholder="Search by Complaint ID, description, or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="select"
              style={{ width: 240 }}
              value={stageFilter}
              onChange={(e) => onStageFilterChange(e.target.value)}
              aria-label="Filter complaints by processing stage"
            >
              <option value="All">All Complaints ({complaints.length})</option>
              <option value="New">New (Awaiting Screening)</option>
              <option value="Awaiting AI Review">Awaiting AI Analysis Review</option>
              <option value="Clarification Requested">Clarification Requested</option>
              <option value="Approved — Task Prep">Approved — Task Prep</option>
              <option value="Previously Processed">Previously Processed</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <IconFileText size={24} />
          </div>
          <h3>No complaints match your search or filter</h3>
          <p className="text-sm text-muted mt-1">Try resetting the stage filter or clearing your search query.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Description &amp; Location</th>
                <th>Submitted</th>
                <th>Photo</th>
                <th>Processing Stage</th>
                <th>Priority</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <span className="mono font-bold" style={{ color: 'var(--civic-navy)' }}>
                      {c.id}
                    </span>
                  </td>
                  <td style={{ maxWidth: 360 }}>
                    <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {c.description.slice(0, 95)}
                      {c.description.length > 95 ? '…' : ''}
                    </div>
                    <div className="text-xs text-muted mt-1">{c.location}</div>
                  </td>
                  <td className="text-xs mono" style={{ whiteSpace: 'nowrap' }}>
                    {formatDateTime(c.submittedAt)}
                  </td>
                  <td>
                    {c.photos.length > 0 ? (
                      <span className="badge badge-neutral">
                        <IconCamera size={12} /> {c.photos.length}
                      </span>
                    ) : (
                      <span className="text-xs text-muted">None</span>
                    )}
                  </td>
                  <td>
                    <StatusBadge status={c.status} />
                  </td>
                  <td>
                    <PriorityBadge priority={c.priority} />
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenWorkbench(c.id)}>
                      Open &amp; Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
