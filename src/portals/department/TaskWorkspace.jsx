import { useState } from 'react';
import { DEPARTMENTS } from '../../data/seedData';
import { formatDateTime, getDepartmentById, usePlatform } from '../../context/usePlatform';
import { PriorityBadge, StatusBadge } from '../../components/StatusBadge';
import { CivicMap } from '../../components/CivicMap';
import { Modal } from '../../components/Modal';
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconCheckCircle,
  IconEdit,
  IconHelpCircle,
  IconHistory,
  IconRepeat,
  IconSend,
  IconX,
} from '../../components/Icons';

export function TaskWorkspace({ deptTasks, taskId, onSelectTask, onBack }) {
  const { complaints } = usePlatform();
  const task = deptTasks.find((t) => t.id === taskId) || deptTasks[0];
  const parent = complaints.find((c) => c.id === task?.complaintId);

  if (!task || !parent) {
    return (
      <div className="card empty-state">
        <h3>No tasks currently assigned to this department</h3>
        <button type="button" className="btn btn-secondary mt-3" onClick={onBack}>
          Back to Incoming Tasks
        </button>
      </div>
    );
  }

  return (
    <TaskWorkspaceInner
      key={task.id}
      deptTasks={deptTasks}
      task={task}
      parent={parent}
      onSelectTask={onSelectTask}
      onBack={onBack}
    />
  );
}

function TaskWorkspaceInner({ deptTasks, task, parent, onSelectTask, onBack }) {
  const {
    acceptTask,
    rejectTask,
    departmentRequestClarification,
    referTask,
    saveTaskDraft,
    publishTaskProgress,
    submitTaskCompletion,
  } = usePlatform();

  const d = task.draftUpdate || {};
  const otherDept = DEPARTMENTS.find((dep) => dep.id !== task.departmentId);

  const [tab, setTab] = useState('details'); // 'details' | 'progress' | 'complete' | 'history'

  // Progress update form (supports Save Draft!)
  const [inspDate, setInspDate] = useState(d.inspectionDate ?? task.inspection.date ?? '');
  const [inspFindings, setInspFindings] = useState(d.inspectionFindings ?? task.inspection.findings ?? '');
  const [newAction, setNewAction] = useState(d.newAction ?? '');
  const [workInProgress, setWorkInProgress] = useState(d.workInProgress ?? task.workInProgress ?? '');
  const [pendingActivities, setPendingActivities] = useState(d.pendingActivities ?? task.pendingActivities ?? '');
  const [expectedDate, setExpectedDate] = useState(d.expectedCompletionDate ?? task.expectedCompletionDate ?? '');
  const [delayReason, setDelayReason] = useState(d.delayReason ?? task.recordedDelayReason ?? '');

  // Completion report form
  const [compSummary, setCompSummary] = useState('');
  const [compActions, setCompActions] = useState('');
  const [compFindings, setCompFindings] = useState('');
  const [compEvidence, setCompEvidence] = useState('Field Completion Photo & Supervisor Log Verified');
  const [compRemaining, setCompRemaining] = useState('');
  const [compPartialNote, setCompPartialNote] = useState('');
  const [compPreviewModal, setCompPreviewModal] = useState(false);

  // Action Modals
  const [rejectModal, setRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [clarifyModal, setClarifyModal] = useState(false);
  const [clarifyQuestion, setClarifyQuestion] = useState('');
  const [referModal, setReferModal] = useState(false);
  const [referDeptId, setReferDeptId] = useState(otherDept?.id || '');
  const [referReason, setReferReason] = useState('');
  const [referEvidence, setReferEvidence] = useState('');

  const canComplete = compSummary.trim().length >= 12 && compActions.trim().length >= 10;

  return (
    <div className="flex-col gap-3">
      {/* Top Selector */}
      <div className="flex items-center justify-between gap-2 wrap">
        <div className="flex items-center gap-2 wrap">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
            <IconArrowLeft size={14} /> Incoming Tasks
          </button>
          <select
            className="select"
            style={{ width: 290 }}
            value={task.id}
            onChange={(e) => onSelectTask(e.target.value)}
          >
            {deptTasks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.id} ({t.complaintId}) — {t.status}
              </option>
            ))}
          </select>
          <StatusBadge status={task.status} overdueDays={task.overdueDays} />
          <PriorityBadge priority={task.priority} />
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="stepper">
        {[
          { id: 'details', label: 'C. Task Details & Acknowledgement' },
          { id: 'progress', label: 'D. Processing & Progress Updates' },
          { id: 'complete', label: 'F. Completion & Submission' },
          { id: 'history', label: 'G. Task History & Activity' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            className={`step-pill ${tab === item.id ? 'active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Split Layout: Left Complaint Context + Right Departmental Action */}
      <div className="split-workbench">
        <aside className="card card-padded flex-col gap-3" style={{ position: 'sticky', top: 64 }}>
          <div className="flex justify-between items-center">
            <span className="mono font-bold" style={{ fontSize: 15 }}>
              {task.id}
            </span>
            <span className="mono text-xs text-muted">Complaint: {parent.id}</span>
          </div>

          <div
            style={{
              padding: 11,
              borderRadius: 8,
              background: 'var(--primary-soft)',
              border: '1px solid var(--primary-border)',
            }}
          >
            <div className="text-xs font-bold" style={{ color: 'var(--primary)', textTransform: 'uppercase' }}>
              Assigned Responsibility (Read-Only)
            </div>
            <div className="font-semibold text-sm mt-1">{task.assignedIssue}</div>
            <p className="text-sm mt-1">{task.assignedResponsibility}</p>
          </div>

          <div>
            <div className="text-xs font-bold text-muted" style={{ textTransform: 'uppercase' }}>
              Citizen Original Description
            </div>
            <p className="text-sm mt-1">{parent.description}</p>
          </div>

          <CivicMap coords={parent.coords} locationText={parent.location} height={155} />

          {task.officerInstructions && (
            <div className="text-xs" style={{ padding: 10, borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--border-light)' }}>
              <strong>Review Officer Instructions:</strong> {task.officerInstructions}
            </div>
          )}

          {task.dependencies.length > 0 && (
            <div className="callout callout-warning" style={{ fontSize: 12.5 }}>
              <IconAlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Interdepartmental Dependencies:</strong>
                {task.dependencies.map((d, i) => (
                  <div key={i} className="mt-1">
                    {d.departmentName} ({d.taskId}) — {d.note}
                  </div>
                ))}
              </div>
            </div>
          )}

          {task.escalations.length > 0 && (
            <div className="callout callout-danger" style={{ fontSize: 12.5 }}>
              <IconAlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Coordination Notices ({task.escalations.length}):</strong>
                {task.escalations.map((e) => (
                  <div key={e.id} className="mt-1">
                    [{e.type === 'escalation' ? 'FORMAL ESCALATION' : 'Reminder'}] {e.reason}
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        <section className="flex-col gap-4">
          {/* ==================== C. TASK DETAILS & ACKNOWLEDGEMENT ==================== */}
          {tab === 'details' && (
            <div className="card card-padded flex-col gap-4">
              <div>
                <h2 style={{ fontSize: 17 }}>C. Task Details &amp; Acknowledgement</h2>
                <p className="text-sm text-muted mt-1">
                  Review all supporting references and citizen photos before accepting, requesting clarification,
                  rejecting, or referring this task.
                </p>
              </div>

              <div className="grid-2">
                <div style={{ padding: 12, borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--border-light)' }}>
                  <div className="text-xs font-bold text-muted">SUPPORTING DOCUMENTS &amp; REFERENCES</div>
                  <div className="text-sm mt-1">{task.supportingRefs.join(', ') || 'None attached'}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--border-light)' }}>
                  <div className="text-xs font-bold text-muted">EXPECTED RESPONSE TIMEFRAME</div>
                  <div className="text-sm mt-1 font-semibold">{task.expectedTimeframe}</div>
                </div>
              </div>

              {parent.photos.length > 0 && (
                <div>
                  <div className="text-xs font-bold text-muted mb-2">ATTACHED CITIZEN PHOTOGRAPHS</div>
                  <div className="flex wrap gap-2">
                    {parent.photos.map((ph) => (
                      <img
                        key={ph.id}
                        src={ph.url}
                        alt={ph.name}
                        style={{ width: 220, height: 125, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border-medium)' }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {task.referralHistory.length > 0 && (
                <div className="callout callout-warning">
                  <IconRepeat size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Previous Referral History ({task.referralHistory.length}):</strong>
                    {task.referralHistory.map((r) => (
                      <div key={r.id} className="text-xs mt-1">
                        {getDepartmentById(r.fromDepartmentId).shortName} → {getDepartmentById(r.toDepartmentId).shortName}:{' '}
                        {r.reason}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {task.status !== 'Completed' && task.status !== 'Rejected' && (
                <div
                  className="flex items-center justify-between gap-2 wrap pt-3"
                  style={{ borderTop: '1px solid var(--border-light)' }}
                >
                  <div className="flex items-center gap-2 wrap">
                    <button type="button" className="btn btn-warning btn-sm" onClick={() => setClarifyModal(true)}>
                      <IconHelpCircle size={14} /> Request Clarification
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReferModal(true)}>
                      <IconRepeat size={14} /> Refer to Another Authority
                    </button>
                    <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setRejectModal(true)}>
                      <IconX size={14} /> Reject Task
                    </button>
                  </div>
                  {(task.status === 'Awaiting Acknowledgement' || task.status === 'Referred' || task.status === 'Awaiting Clarification') && (
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={() => {
                        acceptTask(task.id);
                        setTab('progress');
                      }}
                    >
                      <IconCheckCircle size={15} /> Accept Task &amp; Begin Processing
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ==================== D. TASK PROCESSING & PROGRESS UPDATES ==================== */}
          {tab === 'progress' && (
            <div className="card card-padded flex-col gap-4">
              <div className="flex justify-between items-start gap-2 wrap">
                <div>
                  <h2 style={{ fontSize: 17 }}>D. Task Processing &amp; Actual Work Performed</h2>
                  <p className="text-sm text-muted mt-1">
                    Separate from assigned responsibilities: record inspections, actual field actions, delays, or save
                    an incomplete draft.
                  </p>
                </div>
                {task.draftUpdate && <span className="badge badge-warning">Saved Draft Loaded</span>}
              </div>

              {task.actionsTaken.length > 0 && (
                <div style={{ padding: 12, borderRadius: 8, background: 'var(--success-soft)', border: '1px solid var(--success-border)' }}>
                  <div className="text-xs font-bold" style={{ color: 'var(--success)' }}>
                    PREVIOUSLY RECORDED ACTIONS ({task.actionsTaken.length})
                  </div>
                  <ul style={{ margin: '6px 0 0 18px', padding: 0 }} className="text-sm">
                    {task.actionsTaken.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid-2">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Inspection Date</label>
                  <input type="date" className="input" value={inspDate} onChange={(e) => setInspDate(e.target.value)} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Expected Completion Date</label>
                  <input type="date" className="input" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Inspection Findings</label>
                <textarea
                  className="textarea"
                  rows={2}
                  placeholder="What did your field team observe on site?"
                  value={inspFindings}
                  onChange={(e) => setInspFindings(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">New Action Taken by Department</label>
                <input
                  className="input"
                  placeholder="e.g., Installed perimeter safety barricades and pumped out standing water..."
                  value={newAction}
                  onChange={(e) => setNewAction(e.target.value)}
                />
              </div>

              <div className="grid-2">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Work Currently in Progress</label>
                  <input
                    className="input"
                    placeholder="Ongoing crew activity..."
                    value={workInProgress}
                    onChange={(e) => setWorkInProgress(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Pending Activities</label>
                  <input
                    className="input"
                    placeholder="Remaining steps..."
                    value={pendingActivities}
                    onChange={(e) => setPendingActivities(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Record Reason for Delay (Optional — marks task Delayed with transparent reason)</label>
                <textarea
                  className="textarea"
                  rows={2}
                  placeholder="Leave blank if proceeding on schedule, or explain material/permit/equipment bottleneck..."
                  value={delayReason}
                  onChange={(e) => setDelayReason(e.target.value)}
                />
              </div>

              <div className="flex justify-between items-center gap-2 wrap pt-3" style={{ borderTop: '1px solid var(--border-light)' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() =>
                    saveTaskDraft(task.id, {
                      inspectionDate: inspDate,
                      inspectionFindings: inspFindings,
                      newAction,
                      workInProgress,
                      pendingActivities,
                      expectedCompletionDate: expectedDate,
                      delayReason,
                    })
                  }
                >
                  <IconEdit size={14} /> Save Incomplete Draft
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    publishTaskProgress(task.id, {
                      inspectionDate: inspDate,
                      inspectionFindings: inspFindings,
                      newAction,
                      workInProgress,
                      pendingActivities,
                      expectedCompletionDate: expectedDate,
                      delayReason,
                    });
                    setNewAction('');
                  }}
                >
                  <IconSend size={14} /> Publish Progress Update
                </button>
              </div>
            </div>
          )}

          {/* ==================== F. TASK COMPLETION & SUBMISSION ==================== */}
          {tab === 'complete' && (
            <div className="card card-padded flex-col gap-4">
              <div>
                <h2 style={{ fontSize: 17 }}>F. Task Completion &amp; Submission</h2>
                <p className="text-sm text-muted mt-1">
                  Provide sufficient completion information, preview the completion report, and confirm before marking
                  the task as completed.
                </p>
              </div>

              {task.status === 'Completed' && task.completionReport ? (
                <div className="callout callout-success">
                  <IconCheckCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Task Already Completed ({formatDateTime(task.completionReport.submittedAt)})</strong>
                    <div className="mt-1">
                      <strong>Summary:</strong> {task.completionReport.summary}
                    </div>
                    <div className="mt-1">
                      <strong>Actions Taken:</strong> {task.completionReport.actionsTaken}
                    </div>
                    <div className="mt-1">
                      <strong>Evidence:</strong> {task.completionReport.evidenceRef}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">
                      Summary of Work Performed <span className="required-star">*</span>
                    </label>
                    <textarea
                      className="textarea"
                      rows={2}
                      placeholder="Summarize what was repaired, cleared, or restored..."
                      value={compSummary}
                      onChange={(e) => setCompSummary(e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">
                      Actions Taken to Address the Issue <span className="required-star">*</span>
                    </label>
                    <textarea
                      className="textarea"
                      rows={2}
                      placeholder="Detail concrete steps completed by the field crew..."
                      value={compActions}
                      onChange={(e) => setCompActions(e.target.value)}
                    />
                  </div>
                  <div className="grid-2">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Inspection Findings</label>
                      <input
                        className="input"
                        placeholder="Final post-repair check..."
                        value={compFindings}
                        onChange={(e) => setCompFindings(e.target.value)}
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Photographic / Documentary Evidence Ref</label>
                      <input className="input" value={compEvidence} onChange={(e) => setCompEvidence(e.target.value)} />
                    </div>
                  </div>
                  <div className="grid-2">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Remaining Work (If Any)</label>
                      <input
                        className="input"
                        placeholder="e.g., None, or handed over to PWD-R..."
                        value={compRemaining}
                        onChange={(e) => setCompRemaining(e.target.value)}
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Explanation If Not Fully Resolved</label>
                      <input
                        className="input"
                        placeholder="Optional explanation if partial..."
                        value={compPartialNote}
                        onChange={(e) => setCompPartialNote(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-3" style={{ borderTop: '1px solid var(--border-light)' }}>
                    <button
                      type="button"
                      className="btn btn-success"
                      disabled={!canComplete}
                      onClick={() => setCompPreviewModal(true)}
                    >
                      Preview Completion Report &amp; Submit
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ==================== G. TASK HISTORY & ACTIVITY RECORDS ==================== */}
          {tab === 'history' && (
            <div className="card card-padded flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <IconHistory size={18} style={{ color: 'var(--primary)' }} />
                  <h2 style={{ fontSize: 17 }}>G. Task History &amp; Activity Records</h2>
                </div>
                <StatusBadge status={task.status} overdueDays={task.overdueDays} />
              </div>

              <div className="timeline mt-2">
                {task.activityLog.map((log) => (
                  <div key={log.id} className="timeline-item">
                    <span
                      className={`timeline-dot ${
                        log.role === 'coordination'
                          ? 'warning'
                          : log.action.includes('Completed')
                          ? 'success'
                          : ''
                      }`}
                    />
                    <div className="flex items-center gap-2 wrap">
                      <span className="font-semibold text-sm">{log.action}</span>
                      <span className="text-xs text-muted">• {log.actor}</span>
                      <span className="text-xs text-muted mono">• {formatDateTime(log.timestamp)}</span>
                    </div>
                    <p className="text-sm text-muted mt-1">{log.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Modals: Reject, Clarify, Refer, Completion Preview */}
      <Modal
        isOpen={rejectModal}
        onClose={() => setRejectModal(false)}
        title={`Confirm Task Rejection — ${task.id}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setRejectModal(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={rejectReason.trim().length < 8}
              onClick={() => {
                rejectTask(task.id, rejectReason.trim());
                setRejectModal(false);
              }}
            >
              Confirm Reject Task
            </button>
          </>
        }
      >
        <div className="callout callout-danger mb-3">
          <IconAlertTriangle size={18} />
          <span>Rejecting a task returns an exception alert to Coordination and Review officers. A reason is required.</span>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">
            Recorded Rejection Reason <span className="required-star">*</span>
          </label>
          <textarea
            className="textarea"
            rows={3}
            placeholder="Explain why your department cannot execute this task..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </div>
      </Modal>

      <Modal
        isOpen={clarifyModal}
        onClose={() => setClarifyModal(false)}
        title={`Request Clarification — ${task.id}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setClarifyModal(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={clarifyQuestion.trim().length < 8}
              onClick={() => {
                departmentRequestClarification(task.id, clarifyQuestion.trim());
                setClarifyModal(false);
                setClarifyQuestion('');
              }}
            >
              Send Clarification Request
            </button>
          </>
        }
      >
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">
            Clarification Question <span className="required-star">*</span>
          </label>
          <textarea
            className="textarea"
            rows={3}
            placeholder="Specify missing site access, asset number, or scope clarification needed..."
            value={clarifyQuestion}
            onChange={(e) => setClarifyQuestion(e.target.value)}
          />
        </div>
      </Modal>

      <Modal
        isOpen={referModal}
        onClose={() => setReferModal(false)}
        title={`Confirm Interdepartmental Referral — ${task.id}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setReferModal(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-warning"
              disabled={!referDeptId || referReason.trim().length < 10}
              onClick={() => {
                referTask(task.id, {
                  toDepartmentId: referDeptId,
                  reason: referReason.trim(),
                  evidence: referEvidence.trim(),
                });
                setReferModal(false);
                setReferReason('');
                setReferEvidence('');
              }}
            >
              Confirm &amp; Refer Task
            </button>
          </>
        }
      >
        <div className="callout callout-warning mb-3">
          <IconRepeat size={18} />
          <span>
            <strong>System Referral Rule:</strong> Referrals require a recorded reason and supporting observation.
            Repeated referrals are automatically flagged to the Coordination Officer.
          </span>
        </div>
        <div className="form-group">
          <label className="form-label">Refer To Department</label>
          <select className="select" value={referDeptId} onChange={(e) => setReferDeptId(e.target.value)}>
            {DEPARTMENTS.filter((d) => d.id !== task.departmentId).map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.code})
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">
            Recorded Reason for Referral <span className="required-star">*</span>
          </label>
          <textarea
            className="textarea"
            rows={2}
            placeholder="Explain why another authority owns this responsibility..."
            value={referReason}
            onChange={(e) => setReferReason(e.target.value)}
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Supporting Evidence / Inspection Note</label>
          <input
            className="input"
            placeholder="e.g., Site visit #204 confirmed private feeder..."
            value={referEvidence}
            onChange={(e) => setReferEvidence(e.target.value)}
          />
        </div>
      </Modal>

      <Modal
        isOpen={compPreviewModal}
        onClose={() => setCompPreviewModal(false)}
        title={`Preview Completion Report — ${task.id}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setCompPreviewModal(false)}>
              Edit Report
            </button>
            <button
              type="button"
              className="btn btn-success"
              onClick={() => {
                submitTaskCompletion(task.id, {
                  summary: compSummary.trim(),
                  actionsTaken: compActions.trim(),
                  findings: compFindings.trim() || 'Verified on final inspection.',
                  evidenceRef: compEvidence.trim(),
                  remainingWork: compRemaining.trim() || 'None',
                  partialResolutionNote: compPartialNote.trim(),
                });
                setCompPreviewModal(false);
                setTab('history');
              }}
            >
              Confirm &amp; Mark Task Completed
            </button>
          </>
        }
      >
        <div className="flex-col gap-2 text-sm">
          <div>
            <strong>Summary:</strong> {compSummary}
          </div>
          <div>
            <strong>Actions Taken:</strong> {compActions}
          </div>
          <div>
            <strong>Inspection Findings:</strong> {compFindings || 'Verified on final inspection.'}
          </div>
          <div>
            <strong>Evidence Reference:</strong> {compEvidence}
          </div>
          <div>
            <strong>Remaining Work:</strong> {compRemaining || 'None'}
          </div>
          {compPartialNote && (
            <div>
              <strong>Partial Resolution Note:</strong> {compPartialNote}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
