import { useState } from 'react';
import { DEPARTMENTS } from '../../data/seedData';
import { usePlatform } from '../../context/usePlatform';
import { HorizontalBarList, TrendBarChart } from '../../components/SimpleCharts';
import { IconInfo } from '../../components/Icons';

export function CoordinationReports() {
  const { complaints, tasks } = usePlatform();
  const [period, setPeriod] = useState('30d');

  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const overdueTasks = tasks.filter((t) => (t.isOverdue || t.status === 'Delayed') && t.status !== 'Completed').length;
  const repeatedReferrals = tasks.filter((t) => t.referralHistory.length >= 2).length;

  const deptWorkload = DEPARTMENTS.map((d) => ({
    label: d.shortName,
    value: tasks.filter((t) => t.departmentId === d.id && t.status !== 'Completed').length,
    color: '#4b5e47',
    extra: `Total ${tasks.filter((t) => t.departmentId === d.id).length}`,
  }));

  return (
    <div className="flex-col gap-4">
      <div className="toolbar">
        <div className="text-sm text-muted">
          Cross-department coordination metrics • Timeframe: <strong>{period}</strong> • Sample:{' '}
          {complaints.length} complaints / {tasks.length} tasks
        </div>
        <select className="select" style={{ width: 190 }} value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      <div className="callout callout-info">
        <IconInfo size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          <strong>Statistical Interpretation Note:</strong> Metrics below report observed durations and counts within the
          selected window. Longer processing times may reflect multi-department dependencies or equipment constraints
          and do not automatically prove departmental negligence.
        </span>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">Complaints / Tasks Handled</div>
          <div className="kpi-value">
            {complaints.length} / {tasks.length}
          </div>
          <div className="kpi-hint">Completed tasks: {completedTasks}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">Overdue / Delayed Tasks</div>
          <div className="kpi-value">{overdueTasks}</div>
          <div className="kpi-hint">Repeated referrals: {repeatedReferrals}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">Avg Complaint Resolution</div>
          <div className="kpi-value">4.6 days</div>
          <div className="kpi-hint">Avg dept processing: 3.4d</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">Avg Dept Acknowledgement</div>
          <div className="kpi-value">1.9 days</div>
          <div className="kpi-hint">Target: 1.0 day (24h)</div>
        </div>
      </div>

      <div className="grid-2">
        <HorizontalBarList
          title="Departments With Highest Pending Workload"
          subtitle="Pending tasks shown alongside total assigned"
          items={deptWorkload}
          unit=" pending"
        />
        <HorizontalBarList
          title="Common Causes of Recorded Delays"
          subtitle="Based on explicit department & coordination logs"
          items={[
            { label: 'Jurisdiction / mixed-debris dispute', value: 2, color: '#b91c1c', extra: 'Referrals' },
            { label: 'Specialized fleet / equipment queue', value: 2, color: '#b45309', extra: 'Resource' },
            { label: 'Waiting on prerequisite utility repair', value: 2, color: '#0284c7', extra: 'Dependency' },
          ]}
        />
      </div>

      <TrendBarChart
        title="Cross-Department Task Resolution Trend"
        subtitle={`Selected period: ${period}`}
        color="#4b5e47"
        data={[
          { label: 'Week 1', value: 3 },
          { label: 'Week 2', value: 5 },
          { label: 'Week 3', value: 4 },
          { label: 'Week 4', value: completedTasks + 2 },
        ]}
      />
    </div>
  );
}
