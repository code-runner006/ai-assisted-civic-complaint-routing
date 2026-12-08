import { useState } from 'react';
import { usePlatform } from '../../context/usePlatform';
import { DashboardShell } from '../../components/DashboardShell';
import {
  IconBarChart,
  IconClipboardCheck,
  IconFileText,
  IconHome,
  IconMessageSquare,
} from '../../components/Icons';
import { ReviewOverview } from './ReviewOverview';
import { IncomingComplaints } from './IncomingComplaints';
import { ComplaintWorkbench } from './ComplaintWorkbench';
import { ClarificationCenter } from './ClarificationCenter';
import { ReviewReports } from './ReviewReports';

export function ReviewLayout() {
  const { complaints } = usePlatform();
  const [page, setPage] = useState('overview'); // 'overview' | 'incoming' | 'workbench' | 'clarifications' | 'reports'
  const [incomingFilter, setIncomingFilter] = useState('All');
  const [selectedComplaintId, setSelectedComplaintId] = useState('CMP-2026-0148');

  const newCount = complaints.filter((c) => c.status === 'New').length;
  const aiReviewCount = complaints.filter((c) => c.status === 'Awaiting AI Review').length;
  const clarifCount = complaints.filter((c) => c.status === 'Clarification Requested').length;

  const openWorkbench = (complaintId) => {
    setSelectedComplaintId(complaintId);
    setPage('workbench');
  };

  const navigateFiltered = (statusFilter) => {
    setIncomingFilter(statusFilter);
    setPage('incoming');
  };

  const navGroups = [
    {
      label: 'Triage & Assessment',
      items: [
        { id: 'overview', label: 'Overview Dashboard', icon: IconHome },
        { id: 'incoming', label: 'Incoming Complaints', icon: IconFileText, count: newCount + aiReviewCount },
        { id: 'workbench', label: 'Review Workbench', icon: IconClipboardCheck },
        {
          id: 'clarifications',
          label: 'Clarification & Comms',
          icon: IconMessageSquare,
          count: clarifCount,
          alert: clarifCount > 0,
        },
      ],
    },
    {
      label: 'Analytics',
      items: [{ id: 'reports', label: 'Reports & Statistics', icon: IconBarChart }],
    },
  ];

  const pageTitles = {
    overview: ['Review Officer Overview', 'Screen citizen complaints, inspect AI recommendations, and dispatch departmental tasks'],
    incoming: ['Incoming Complaints Queue', 'Search, filter, and open complaints for preliminary screening and routing'],
    workbench: ['Complaint Review & Routing Workbench', `Active Case: ${selectedComplaintId}`],
    clarifications: ['Clarification & Citizen Communication', 'Manage requests for missing location or evidence details'],
    reports: ['Review Officer Reports & Statistics', 'Workload overview, screening durations, and complaint outcome trends'],
  };

  return (
    <DashboardShell
      roleTitle="Review Officer"
      roleSubtitle="Officer Tariq Mahmood • Central Intake"
      roleIcon={IconClipboardCheck}
      navGroups={navGroups}
      activePage={page}
      onSelectPage={setPage}
      topbarTitle={pageTitles[page][0]}
      topbarSubtitle={pageTitles[page][1]}
      topbarRight={
        page !== 'workbench' && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setPage('incoming')}>
            Open Review Queue ({newCount + aiReviewCount})
          </button>
        )
      }
    >
      {page === 'overview' && (
        <ReviewOverview onFilterQueue={navigateFiltered} onOpenWorkbench={openWorkbench} />
      )}
      {page === 'incoming' && (
        <IncomingComplaints
          stageFilter={incomingFilter}
          onStageFilterChange={setIncomingFilter}
          onOpenWorkbench={openWorkbench}
        />
      )}
      {page === 'workbench' && (
        <ComplaintWorkbench
          complaintId={selectedComplaintId}
          onSelectComplaint={setSelectedComplaintId}
          onBackToQueue={() => setPage('incoming')}
        />
      )}
      {page === 'clarifications' && (
        <ClarificationCenter onOpenWorkbench={openWorkbench} />
      )}
      {page === 'reports' && <ReviewReports />}
    </DashboardShell>
  );
}
