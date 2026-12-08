import { useState } from 'react';
import { usePlatform } from '../../context/usePlatform';
import { DashboardShell } from '../../components/DashboardShell';
import {
  IconAlertOctagon,
  IconAlertTriangle,
  IconBarChart,
  IconClock,
  IconFileText,
  IconGitMerge,
  IconHistory,
  IconHome,
  IconLayers,
  IconRepeat,
} from '../../components/Icons';
import { CoordinationOverview } from './CoordinationOverview';
import { ComplaintCoordination } from './ComplaintCoordination';
import { TaskMonitoring } from './TaskMonitoring';
import { DelayAnalysis } from './DelayAnalysis';
import { ReferralDisputes } from './ReferralDisputes';
import { InterdepartmentalCoord } from './InterdepartmentalCoord';
import { EscalationFollowup } from './EscalationFollowup';
import { CoordinationHistory } from './CoordinationHistory';
import { CoordinationReports } from './CoordinationReports';

export function CoordinationLayout() {
  const { tasks } = usePlatform();
  const [page, setPage] = useState('overview');
  const [monitorFilter, setMonitorFilter] = useState('All');

  const overdueCount = tasks.filter((t) => (t.isOverdue || t.status === 'Delayed') && t.status !== 'Completed').length;
  const repeatReferralCount = tasks.filter((t) => t.referralHistory.length >= 2 || t.status === 'Referred').length;
  const escalationNeedCount = tasks.filter(
    (t) => t.status !== 'Completed' && (t.isOverdue || t.referralHistory.length >= 2 || t.status === 'Delayed')
  ).length;

  const openMonitorWithFilter = (filter) => {
    setMonitorFilter(filter);
    setPage('monitoring');
  };

  const navGroups = [
    {
      label: 'Cross-Department Monitoring',
      items: [
        { id: 'overview', label: 'Coordination Overview', icon: IconHome },
        { id: 'complaints', label: 'Complaint Coordination', icon: IconLayers },
        { id: 'monitoring', label: 'Task Monitoring', icon: IconFileText, count: tasks.length },
      ],
    },
    {
      label: 'Bottlenecks & Disputes',
      items: [
        { id: 'delays', label: 'Delay Analysis', icon: IconClock, count: overdueCount, alert: overdueCount > 0 },
        {
          id: 'referrals',
          label: 'Referrals & Disputes',
          icon: IconRepeat,
          count: repeatReferralCount,
          alert: repeatReferralCount > 0,
        },
        { id: 'interdept', label: 'Interdept Coordination', icon: IconGitMerge },
        {
          id: 'escalation',
          label: 'Escalation & Follow-up',
          icon: IconAlertOctagon,
          count: escalationNeedCount,
          alert: escalationNeedCount > 0,
        },
      ],
    },
    {
      label: 'Audit & Performance',
      items: [
        { id: 'history', label: 'Coordination History', icon: IconHistory },
        { id: 'reports', label: 'Performance Reports', icon: IconBarChart },
      ],
    },
  ];

  const pageTitles = {
    overview: ['Coordination Officer Overview', 'Monitor cross-department progress, delays, referrals, and bottlenecks'],
    complaints: ['Complaint Coordination', 'View each multi-department complaint grouped with all its tasks'],
    monitoring: ['Departmental Task Monitoring', 'Sortable live monitor of every task across all participating departments'],
    delays: ['Delay Analysis & Bottleneck Identification', 'Distinguishes system-detected inactivity from department-recorded delay reasons'],
    referrals: ['Referral & Responsibility Dispute Management', 'Inspect referral chains, repeated handoffs, and recorded explanations'],
    interdept: ['Interdepartmental Coordination & Dependencies', 'Track confirmed vs. proposed task dependencies and cooperation notes'],
    escalation: ['Escalation & Follow-up Queue', 'Send ordinary reminders or issue formal escalations with recorded reasons'],
    history: ['Complaint & Coordination History', 'Filterable audit timeline distinguishing departmental vs. coordination actions'],
    reports: ['Coordination Performance Reports', 'Cross-department resolution timelines, referral counts, and workload metrics'],
  };

  return (
    <DashboardShell
      roleTitle="Coordination Office"
      roleSubtitle="Officer Ayesha Noor • Central Oversight"
      roleIcon={IconGitMerge}
      navGroups={navGroups}
      activePage={page}
      onSelectPage={setPage}
      topbarTitle={pageTitles[page][0]}
      topbarSubtitle={pageTitles[page][1]}
      topbarRight={
        escalationNeedCount > 0 &&
        page !== 'escalation' && (
          <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setPage('escalation')}>
            <IconAlertTriangle size={14} /> Escalation Queue ({escalationNeedCount})
          </button>
        )
      }
    >
      {page === 'overview' && (
        <CoordinationOverview onNavigate={setPage} onOpenMonitor={openMonitorWithFilter} />
      )}
      {page === 'complaints' && <ComplaintCoordination onNavigate={setPage} />}
      {page === 'monitoring' && (
        <TaskMonitoring
          statusFilter={monitorFilter}
          onStatusFilterChange={setMonitorFilter}
          onNavigate={setPage}
        />
      )}
      {page === 'delays' && <DelayAnalysis onNavigate={setPage} />}
      {page === 'referrals' && <ReferralDisputes />}
      {page === 'interdept' && <InterdepartmentalCoord />}
      {page === 'escalation' && <EscalationFollowup />}
      {page === 'history' && <CoordinationHistory />}
      {page === 'reports' && <CoordinationReports />}
    </DashboardShell>
  );
}
