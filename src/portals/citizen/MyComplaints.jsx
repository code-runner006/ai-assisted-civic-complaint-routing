import { useState } from 'react';
import { formatDateOnly, usePlatform } from '../../context/usePlatform';
import { StatusBadge } from '../../components/StatusBadge';
import { IconFileText, IconMapPin, IconPlusCircle, IconSearch } from '../../components/Icons';

export function MyComplaints({ onOpenComplaint, onNewComplaint }) {
  const { complaints, citizenProfile } = usePlatform();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const myComplaints = complaints.filter((c) => c.citizenId === citizenProfile.id);

  const filtered = myComplaints.filter((c) => {
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesText =
      !q ||
      c.id.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q);
    return matchesStatus && matchesText;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Complaints</h1>
          <p className="page-subtitle">View all submitted complaints, current status, and open detailed department progress.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onNewComplaint}>
          <IconPlusCircle size={16} />
          <span>Report a Complaint</span>
        </button>
      </div>

      <div className="toolbar">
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
            style={{ width: 220 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by complaint status"
          >
            <option value="All">All Statuses ({myComplaints.length})</option>
            <option value="New">New</option>
            <option value="Awaiting AI Review">Awaiting AI Review</option>
            <option value="Clarification Requested">Clarification Requested</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Rejected">Rejected</option>
            <option value="Duplicate">Duplicate</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">
            <IconFileText size={24} />
          </div>
          <h3>{myComplaints.length === 0 ? 'No complaints submitted yet' : 'No matching complaints found'}</h3>
          <p className="text-sm text-muted mt-1">
            {myComplaints.length === 0
              ? 'When you submit a civic complaint, you can track its review and departmental work here.'
              : 'Try clearing your search box or selecting "All Statuses".'}
          </p>
          {myComplaints.length === 0 && (
            <button type="button" className="btn btn-primary mt-3" onClick={onNewComplaint}>
              Report a Complaint
            </button>
          )}
        </div>
      ) : (
        <div className="flex-col gap-3">
          {filtered.map((c) => (
            <div key={c.id} className="card card-padded">
              <div className="flex justify-between items-start gap-4 wrap">
                <div style={{ flex: 1, minWidth: 260 }}>
                  <div className="flex items-center gap-2 wrap mb-2">
                    <span className="mono font-bold" style={{ fontSize: 15, color: 'var(--civic-navy)' }}>
                      {c.id}
                    </span>
                    <StatusBadge status={c.status} />
                    <span className="text-xs text-muted">
                      Submitted {formatDateOnly(c.submittedAt)} • Updated {formatDateOnly(c.updatedAt)}
                    </span>
                  </div>
                  <p className="font-semibold" style={{ color: 'var(--text-primary)', marginBottom: 6 }}>
                    {c.description}
                  </p>
                  <div className="text-sm text-muted flex items-center gap-1">
                    <IconMapPin size={14} />
                    <span>{c.location}</span>
                  </div>
                </div>
                <button type="button" className="btn btn-primary" onClick={() => onOpenComplaint(c.id)}>
                  View Details &amp; Progress
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
