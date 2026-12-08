import { useState } from 'react';
import { DEPARTMENTS } from '../../data/seedData';
import { getDepartmentById, usePlatform } from '../../context/usePlatform';
import { DashboardShell } from '../../components/DashboardShell';
import {
  IconBarChart,
  IconBuilding,
  IconCheckSquare,
  IconFileText,
  IconHome,
  IconRepeat,
} from '../../components/Icons';
import { DepartmentOverview } from './DepartmentOverview';
import { IncomingTasks } from './IncomingTasks';
import { TaskWorkspace } from './TaskWorkspace';
import { DepartmentReferrals } from './DepartmentReferrals';
import { DepartmentReports } from './DepartmentReports';

export function DepartmentLayout() {
  const { tasks, activeDepartmentId, setActiveDepartmentId } = usePlatform();
  const [page, setPage] = useState('overview'); // 'overview' | 'tasks' | 'workspace' | 'referrals' | 'reports'
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const activeDept = getDepartmentById(activeDepartmentId);
  const deptTasks = tasks.filter((t) => t.departmentId === activeDepartmentId);
  const awaitingAck = deptTasks.filter((t) => t.status === 'Awaiting Acknowledgement' || t.status === 'Referred').length;
  const referralCount = tasks.filter(
    (t) =>
      (t.departmentId === activeDepartmentId && t.referralHistory.length > 0) ||
      t.referralHistory.some((r) => r.fromDepartmentId === activeDepartmentId || r.toDepartmentId === activeDepartmentId)
  ).length;

  const openTask = (taskId) => {
    setSelectedTaskId(taskId);
    setPage('workspace');
  };

  const navigateFiltered = (filter) => {
    setStatusFilter(filter);
    setPage('tasks');
  };

  const navGroups = [
    {
      label: 'Department Operations',
      items: [
        { id: 'overview', label: 'Department Overview', icon: IconHome },
        { id: 'tasks', label: 'Incoming Tasks', icon: IconFileText, count: deptTasks.length },
        { id: 'workspace', label: 'Task Workspace', icon: IconCheckSquare },
        {
          id: 'referrals',
          label: 'Referrals & Coordination',
          icon: IconRepeat,
          count: referralCount,
          alert: awaitingAck > 0,
        },
      ],
    },
    {
      label: 'Performance',
      items: [{ id: 'reports', label: 'Department Reports', icon: IconBarChart }],
    },
  ];

  const pageTitles = {
    overview: [`${activeDept.name} — Overview`, `Lead: ${activeDept.lead} • Viewing only tasks assigned to ${activeDept.code}`],
    tasks: [`${activeDept.shortName} — Incoming Tasks`, 'Search, filter, and open assigned departmental tasks'],
    workspace: ['Department Task Workspace', 'Acknowledge, record field progress, save drafts, or submit completion'],
    referrals: ['Referrals & Interdepartmental Coordination', 'Track tasks referred to or from your department'],
    reports: [`${activeDept.shortName} — Reports & Statistics`, 'Task-handling metrics, processing times, and delay causes'],
  };

  return (
    <DashboardShell
      roleTitle={activeDept.shortName}
      roleSubtitle={`${activeDept.code} • ${activeDept.lead}`}
      roleIcon={IconBuilding}
      navGroups={navGroups}
      activePage={page}
      onSelectPage={setPage}
      topbarTitle={pageTitles[page][0]}
      topbarSubtitle={pageTitles[page][1]}
      topbarRight={
        <div className="flex items-center gap-2 wrap">
          <label htmlFor="dept-switcher" className="text-xs font-semibold text-muted">
            Simulated Department:
          </label>
          <select
            id="dept-switcher"
            className="select"
            style={{ width: 255 }}
            value={activeDepartmentId}
            onChange={(e) => {
              setActiveDepartmentId(e.target.value);
              setSelectedTaskId(null);
            }}
          >
            {DEPARTMENTS.map((d) => {
              const count = tasks.filter((t) => t.departmentId === d.id && t.status !== 'Completed').length;
              return (
                <option key={d.id} value={d.id}>
                  {d.name} ({count} active)
                </option>
              );
            })}
          </select>
        </div>
      }
    >
      {page === 'overview' && (
        <DepartmentOverview
          deptTasks={deptTasks}
          activeDept={activeDept}
          onFilterTasks={navigateFiltered}
          onOpenTask={openTask}
        />
      )}
      {page === 'tasks' && (
        <IncomingTasks
          deptTasks={deptTasks}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onOpenTask={openTask}
        />
      )}
      {page === 'workspace' && (
        <TaskWorkspace
          deptTasks={deptTasks}
          taskId={selectedTaskId || deptTasks[0]?.id}
          onSelectTask={setSelectedTaskId}
          onBack={() => setPage('tasks')}
        />
      )}
      {page === 'referrals' && (
        <DepartmentReferrals activeDeptId={activeDepartmentId} onOpenTask={openTask} />
      )}
      {page === 'reports' && (
        <DepartmentReports deptTasks={deptTasks} activeDept={activeDept} />
      )}
    </DashboardShell>
  );
}
