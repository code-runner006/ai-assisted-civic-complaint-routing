import {
  IconAlertOctagon,
  IconAlertTriangle,
  IconCheckCircle,
  IconClock,
  IconHelpCircle,
  IconInfo,
  IconRepeat,
  IconSparkles,
  IconX,
} from './Icons';

const STATUS_MAP = {
  New: { cls: 'badge-primary', Icon: IconInfo, label: 'New' },
  'Awaiting AI Review': { cls: 'badge-ai', Icon: IconSparkles, label: 'Awaiting AI Review' },
  'Awaiting Officer Decision': { cls: 'badge-warning', Icon: IconClock, label: 'Awaiting Decision' },
  'Clarification Requested': { cls: 'badge-warning', Icon: IconHelpCircle, label: 'Clarification Requested' },
  'Approved — Task Prep': { cls: 'badge-info', Icon: IconCheckCircle, label: 'Approved — Task Prep' },
  'In Progress': { cls: 'badge-info', Icon: IconClock, label: 'In Progress' },
  'Awaiting Acknowledgement': { cls: 'badge-warning', Icon: IconClock, label: 'Awaiting Acknowledgement' },
  Accepted: { cls: 'badge-primary', Icon: IconCheckCircle, label: 'Accepted' },
  'Awaiting Clarification': { cls: 'badge-warning', Icon: IconHelpCircle, label: 'Awaiting Clarification' },
  Referred: { cls: 'badge-warning', Icon: IconRepeat, label: 'Referred' },
  Delayed: { cls: 'badge-danger', Icon: IconAlertTriangle, label: 'Delayed' },
  Overdue: { cls: 'badge-danger', Icon: IconAlertOctagon, label: 'Overdue' },
  Completed: { cls: 'badge-success', Icon: IconCheckCircle, label: 'Completed' },
  Rejected: { cls: 'badge-danger', Icon: IconX, label: 'Rejected' },
  Duplicate: { cls: 'badge-neutral', Icon: IconRepeat, label: 'Duplicate' },
};

export function StatusBadge({ status, overdueDays = 0 }) {
  const cfg = STATUS_MAP[status] || { cls: 'badge-neutral', Icon: IconInfo, label: status };
  const Icon = cfg.Icon;
  return (
    <span className={`badge ${cfg.cls}`}>
      <Icon size={13} />
      <span>{cfg.label}</span>
      {overdueDays > 0 && status !== 'Completed' && (
        <span className="mono" style={{ marginLeft: 3, fontWeight: 700 }}>
          • {overdueDays}d overdue
        </span>
      )}
    </span>
  );
}

const PRIORITY_MAP = {
  Urgent: { cls: 'badge-danger', Icon: IconAlertOctagon },
  High: { cls: 'badge-warning', Icon: IconAlertTriangle },
  Medium: { cls: 'badge-info', Icon: IconInfo },
  Low: { cls: 'badge-neutral', Icon: IconClock },
};

export function PriorityBadge({ priority }) {
  if (!priority) return <span className="text-muted text-xs">Unassigned</span>;
  const cfg = PRIORITY_MAP[priority] || PRIORITY_MAP.Medium;
  const Icon = cfg.Icon;
  return (
    <span className={`badge ${cfg.cls}`}>
      <Icon size={12} />
      <span>{priority}</span>
    </span>
  );
}
