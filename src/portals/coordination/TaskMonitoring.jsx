import { useState } from 'react';
import { DEPARTMENTS } from '../../data/seedData';
import { formatDateOnly, getDepartmentById, usePlatform } from '../../context/usePlatform';
import { PriorityBadge, StatusBadge } from '../../components/StatusBadge';
import { IconSearch } from '../../components/Icons';

export function TaskMonitoring({ statusFilter = 'All', onStatusFilterChange, onNavigate }) {
  const { tasks } = usePlatform();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [sortBy, setSortBy] = useState('overdue'); // 'overdue' | 'received' | 'taskId'

  const filtered = tasks
    .filter((t) => {
      const matchesDept = deptFilter === 'All' || t.departmentId === deptFilter;
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesText =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.complaintId.toLowerCase().includes(q) ||
        t.assignedIssue.toLowerCase().includes(q) ||
        t.assignedResponsibility.toLowerCase().includes(q);
      return matchesDept && matchesStatus && matchesText;
    })
    .sort((a, b) => {
      if (sortBy === 'overdue') return (b.overdueDays || 0) - (a.overdueDays || 0);
      if (sortBy === 'received') return new Date(b.receivedAt) - new Date(a.receivedAt);
      return a.id.localeCompare(b.id);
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
                placeholder="Search Task ID, Complaint ID, or responsibility..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className="select" style={{ width: 205 }} value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.shortName}
                </option>
              ))}
            </select>
            <select className="select" style={{ width: 190 }} value={statusFilter} onChange={(e) => onStatusFilterChange(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="Awaiting Acknowledgement">Awaiting Acknowledgement</option>
              <option value="Accepted">Accepted</option>
              <option value="In Progress">In Progress</option>
              <option value="Referred">Referred</option>
              <option value="Delayed">Delayed</option>
              <option value="Completed">Completed</option>
            </select>
            <select className="select" style={{ width: 175 }} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="overdue">Sort: Most Overdue</option>
              <option value="received">Sort: Newest Received</option>
              <option value="taskId">Sort: Task ID</option>
            </select>
          </div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Task / Complaint</th>
              <th>Assigned Department</th>
              <th>Responsibility &amp; Pending Action</th>
              <th>Received / Ack / Expected</th>
              <th>Time in Stage</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id} className={t.isOverdue && t.status !== 'Completed' ? 'row-overdue' : ''}>
                <td>
                  <div className="mono font-bold">{t.id}</div>
                  <div className="mono text-xs text-muted">{t.complaintId}</div>
                  <div className="mt-1">
                    <PriorityBadge priority={t.priority} />
                  </div>
                </td>
                <td className="font-semibold">{getDepartmentById(t.departmentId).shortName}</td>
                <td style={{ maxWidth: 280 }}>
                  <div className="font-semibold text-xs">{t.assignedIssue}</div>
                  <div className="text-xs text-muted mt-1">Pending: {t.pendingActivities}</div>
                </td>
                <td className="text-xs mono">
                  <div>Recv: {formatDateOnly(t.receivedAt)}</div>
                  <div>Ack: {t.acknowledgedAt ? formatDateOnly(t.acknowledgedAt) : 'Not yet'}</div>
                  <div>Due: {t.expectedCompletionDate}</div>
                </td>
                <td className="text-xs">
                  <div className="font-semibold" style={{ color: t.isOverdue ? 'var(--danger)' : 'var(--text-primary)' }}>
                    {t.timeInCurrentStage}
                  </div>
                </td>
                <td>
                  <StatusBadge status={t.status} overdueDays={t.overdueDays} />
                </td>
                <td style={{ textAlign: 'right' }}>
                  {(t.isOverdue || t.status === 'Delayed' || t.status === 'Referred') && t.status !== 'Completed' && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('escalation')}>
                      Follow Up
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
