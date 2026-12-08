import { useState } from 'react';
import { HorizontalBarList, TrendBarChart } from '../../components/SimpleCharts';

export function DepartmentReports({ deptTasks, activeDept }) {
  const [period, setPeriod] = useState('30d');

  const completed = deptTasks.filter((t) => t.status === 'Completed').length;
  const inProgress = deptTasks.filter((t) => t.status === 'In Progress' || t.status === 'Accepted').length;
  const overdue = deptTasks.filter((t) => (t.isOverdue || t.status === 'Delayed') && t.status !== 'Completed').length;
  const referrals = deptTasks.filter((t) => t.referralHistory.length > 0).length;

  return (
    <div className="flex-col gap-4">
      <div className="toolbar">
        <div className="text-sm text-muted">
          Performance metrics for <strong>{activeDept.name}</strong> ({deptTasks.length} assigned tasks)
        </div>
        <select className="select" style={{ width: 190 }} value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">Total Tasks Received</div>
          <div className="kpi-value">{deptTasks.length}</div>
          <div className="kpi-hint">Window: {period}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">Completed vs Pending</div>
          <div className="kpi-value">
            {completed} / {deptTasks.length - completed}
          </div>
          <div className="kpi-hint">In Progress: {inProgress}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">Overdue / Delayed</div>
          <div className="kpi-value">{overdue}</div>
          <div className="kpi-hint">Referrals involved: {referrals}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">Avg Processing Time</div>
          <div className="kpi-value">3.4 days</div>
          <div className="kpi-hint">Observed departmental average</div>
        </div>
      </div>

      <div className="grid-2">
        <HorizontalBarList
          title="Common Recorded Reasons for Delay or Referral"
          subtitle="Underlying counts displayed alongside bars"
          items={[
            { label: 'Specialized equipment / fleet scheduling', value: 3, color: '#b45309', extra: 'Delay' },
            { label: 'Awaiting prerequisite utility work', value: 2, color: '#0284c7', extra: 'Dependency' },
            { label: 'Scope boundary / mixed debris dispute', value: 2, color: '#7c3aed', extra: 'Referral' },
          ]}
        />
        <TrendBarChart
          title="Tasks Completed Over Selected Period"
          subtitle={`Department: ${activeDept.shortName}`}
          color="#15803d"
          data={[
            { label: 'Wk 1', value: 2 },
            { label: 'Wk 2', value: 3 },
            { label: 'Wk 3', value: 1 },
            { label: 'Wk 4', value: Math.max(1, completed) },
          ]}
        />
      </div>
    </div>
  );
}
