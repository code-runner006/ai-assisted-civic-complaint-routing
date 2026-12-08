import { useState } from 'react';
import { usePlatform } from '../../context/usePlatform';
import { HorizontalBarList, TrendBarChart } from '../../components/SimpleCharts';

export function ReviewReports() {
  const { complaints } = usePlatform();
  const [period, setPeriod] = useState('30d');

  const approvedCount = complaints.filter((c) => ['In Progress', 'Completed', 'Approved — Task Prep'].includes(c.status)).length;
  const rejectedCount = complaints.filter((c) => c.status === 'Rejected').length;
  const duplicateCount = complaints.filter((c) => c.status === 'Duplicate').length;
  const awaitingCount = complaints.filter((c) => ['New', 'Awaiting AI Review', 'Clarification Requested'].includes(c.status)).length;

  return (
    <div className="flex-col gap-4">
      <div className="toolbar">
        <div className="text-sm text-muted">
          Showing Review Officer intake &amp; assessment workload statistics ({complaints.length} active sample records)
        </div>
        <select className="select" style={{ width: 190 }} value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">Total Received &amp; Logged</div>
          <div className="kpi-value">{complaints.length}</div>
          <div className="kpi-hint">Period: {period}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">Approved for Dispatch</div>
          <div className="kpi-value">{approvedCount}</div>
          <div className="kpi-hint">Rejected: {rejectedCount} • Duplicate: {duplicateCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">Awaiting Officer Action</div>
          <div className="kpi-value">{awaitingCount}</div>
          <div className="kpi-hint">Screening / AI / Clarification</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">Avg Preliminary Screening</div>
          <div className="kpi-value">1.8 hrs</div>
          <div className="kpi-hint">Avg full review: 4.2 hrs</div>
        </div>
      </div>

      <div className="grid-2">
        <HorizontalBarList
          title="Complaint Outcomes &amp; Common Categories"
          subtitle="Explicit counts displayed alongside bars"
          items={[
            { label: 'Water, Drainage & Sanitation', value: 3, color: '#2d5a6b', extra: '43%' },
            { label: 'Roads & Multi-Dept Infrastructure', value: 2, color: '#4b5e47', extra: '29%' },
            { label: 'Streetlighting & Electrical', value: 1, color: '#b59449', extra: '14%' },
            { label: 'Solid Waste & Obstructions', value: 1, color: '#2f6b3d', extra: '14%' },
          ]}
        />
        <TrendBarChart
          title="Complaints Processed per Week"
          subtitle={`Selected window: ${period}`}
          color="#4b5e47"
          data={[
            { label: 'Wk 1', value: 4 },
            { label: 'Wk 2', value: 6 },
            { label: 'Wk 3', value: 5 },
            { label: 'Wk 4', value: complaints.length },
          ]}
        />
      </div>

      <HorizontalBarList
        title="Common Reasons for Clarification or Rejection"
        subtitle="Helps improve citizen submission form guidance"
        items={[
          { label: 'Broad / missing street landmark', value: 4, color: '#b45309', extra: 'Clarification' },
          { label: 'Duplicate of existing nearby report', value: 2, color: '#64748b', extra: 'Duplicate' },
          { label: 'Outside municipal authority scope', value: 1, color: '#b91c1c', extra: 'Rejected' },
        ]}
      />
    </div>
  );
}
