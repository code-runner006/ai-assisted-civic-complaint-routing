import { useState } from 'react';
import { formatDateTime, usePlatform } from '../../context/usePlatform';
import { PriorityBadge, StatusBadge } from '../../components/StatusBadge';
import { IconFileText, IconSearch } from '../../components/Icons';

export function IncomingTasks({ deptTasks, statusFilter = 'All', onStatusFilterChange, onOpenTask }) {
  const { complaints } = usePlatform();
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const filtered = deptTasks.filter((t) => {
    const matchesStatus =
      statusFilter === 'All'
        ? true
        : statusFilter === 'Delayed'
        ? t.isOverdue || t.status === 'Delayed'
        : t.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || t.priority === priorityFilter;
    const parent = complaints.find((c) => c.id === t.complaintId);
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.id.toLowerCase().includes(q) ||
      t.complaintId.toLowerCase().includes(q) ||
      t.assignedIssue.toLowerCase().includes(q) ||
      t.assignedResponsibility.toLowerCase().includes(q) ||
      (parent && parent.location.toLowerCase().includes(q));
    return matchesStatus && matchesPriority && matchesSearch;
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
                placeholder="Search Task ID, Complaint ID, responsibility, or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="select"
              style={{ width: 210 }}
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
            >
              <option value="All">All Statuses ({deptTasks.length})</option>
              <option value="Awaiting Acknowledgement">Awaiting Acknowledgement</option>
              <option value="Accepted">Accepted</option>
              <option value="In Progress">In Progress</option>
              <option value="Awaiting Clarification">Awaiting Clarification</option>
              <option value="Referred">Referred</option>
              <option value="Delayed">Overdue / Delayed</option>
              <option value="Completed">Completed</option>
              <option value="Rejected">Rejected</option>
            </select>
            <select
              className="select"
              style={{ width: 155 }}
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="All">All Priorities</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <IconFileText size={24} />
          </div>
          <h3>No tasks match your current filters</h3>
          <p className="text-sm text-muted mt-1">
            Adjust the status/priority filters or switch departments in the top-right selector.
          </p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Task &amp; Complaint ID</th>
                <th>Assigned Responsibility &amp; Location</th>
                <th>Received</th>
                <th>Priority</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => {
                const parent = complaints.find((c) => c.id === t.complaintId);
                return (
                  <tr key={t.id} className={t.isOverdue && t.status !== 'Completed' ? 'row-overdue' : ''}>
                    <td>
                      <div className="mono font-bold" style={{ color: 'var(--civic-navy)' }}>
                        {t.id}
                      </div>
                      <div className="mono text-xs text-muted">{t.complaintId}</div>
                    </td>
                    <td style={{ maxWidth: 370 }}>
                      <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {t.assignedIssue}
                      </div>
                      <div className="text-xs text-muted mt-1">
                        {t.assignedResponsibility.slice(0, 100)}
                        {t.assignedResponsibility.length > 100 ? '…' : ''}
                      </div>
                      {parent && <div className="text-xs text-muted mt-1">Location: {parent.location}</div>}
                    </td>
                    <td className="text-xs mono" style={{ whiteSpace: 'nowrap' }}>
                      {formatDateTime(t.receivedAt)}
                    </td>
                    <td>
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td>
                      <StatusBadge status={t.status} overdueDays={t.overdueDays} />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenTask(t.id)}>
                        Open Task
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
