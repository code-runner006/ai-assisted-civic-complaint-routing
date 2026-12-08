import { useMemo, useState } from 'react';
import { DEPARTMENTS } from '../../data/seedData';
import { formatDateTime, getDepartmentById, usePlatform } from '../../context/usePlatform';
import { PriorityBadge, StatusBadge } from '../../components/StatusBadge';
import { CivicMap } from '../../components/CivicMap';
import { Modal } from '../../components/Modal';
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconArrowRight,
  IconBookOpen,
  IconCheckCircle,
  IconEdit,
  IconEye,
  IconHelpCircle,
  IconHistory,
  IconPlusCircle,
  IconRepeat,
  IconSend,
  IconSparkles,
  IconTrash,
  IconX,
} from '../../components/Icons';

const STEPS = [
  { id: 'screening', num: 1, label: 'C. Screening & Review' },
  { id: 'ai', num: 2, label: 'D. AI Analysis' },
  { id: 'verify', num: 3, label: 'E. Authority Decision' },
  { id: 'tasks', num: 4, label: 'F. Task Preparation' },
  { id: 'forward', num: 5, label: 'G. Final Review & Forward' },
  { id: 'history', num: 6, label: 'H. History & Audit' },
];

function inferInitialStep(c) {
  if (!c) return 'screening';
  if (c.status === 'New' || c.status === 'Clarification Requested') return 'screening';
  if (c.status === 'Awaiting AI Review') return 'ai';
  if (c.status === 'Approved — Task Prep') return 'tasks';
  if (c.status === 'In Progress' || c.status === 'Completed') return 'history';
  return 'screening';
}

export function ComplaintWorkbench({ complaintId, onSelectComplaint, onBackToQueue }) {
  const { complaints } = usePlatform();
  const complaint = complaints.find((c) => c.id === complaintId) || complaints[0];

  if (!complaint) {
    return (
      <div className="card empty-state">
        <p>No complaint selected.</p>
      </div>
    );
  }

  return (
    <ComplaintWorkbenchInner
      key={complaint.id}
      complaint={complaint}
      complaints={complaints}
      onSelectComplaint={onSelectComplaint}
      onBackToQueue={onBackToQueue}
    />
  );
}

function ComplaintWorkbenchInner({ complaint, complaints, onSelectComplaint, onBackToQueue }) {
  const {
    tasks,
    updateScreening,
    acceptScreening,
    requestClarification,
    markComplaintDuplicate,
    rejectComplaint,
    updateAiIssues,
    decideSuggestedAuthority,
    addManualAuthoritySuggestion,
    confirmVerifiedAuthorities,
    forwardDepartmentTasks,
  } = usePlatform();

  const [step, setStep] = useState(() => inferInitialStep(complaint));
  const [photoPreview, setPhotoPreview] = useState(null);
  const [dupCompareTarget, setDupCompareTarget] = useState(null);

  // Screening state
  const [checklist, setChecklist] = useState(complaint.screening.checklist);
  const [screeningNotes, setScreeningNotes] = useState(complaint.screening.officerNotes || '');
  const [priority, setPriority] = useState(complaint.priority || 'Medium');

  // Modals (Screening & AI overrides)
  const [clarifyModal, setClarifyModal] = useState(false);
  const [clarifyReason, setClarifyReason] = useState('');
  const [clarifyMsg, setClarifyMsg] = useState('');

  const [dupModal, setDupModal] = useState(false);
  const [dupTargetId, setDupTargetId] = useState('');
  const [dupReason, setDupReason] = useState('');

  const [rejectModal, setRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const [removeSugModal, setRemoveSugModal] = useState(null); // suggestion object
  const [removeReason, setRemoveReason] = useState('');

  const [manualAuthModal, setManualAuthModal] = useState(false);
  const [manualDeptId, setManualDeptId] = useState(DEPARTMENTS[0].id);
  const [manualIssueId, setManualIssueId] = useState('');
  const [manualReason, setManualReason] = useState('');

  const [expandedClauseId, setExpandedClauseId] = useState(null);
  const [editingIssueId, setEditingIssueId] = useState(null);
  const [editIssueTitle, setEditIssueTitle] = useState('');
  const [editIssuePlain, setEditIssuePlain] = useState('');
  const [newIssueTitle, setNewIssueTitle] = useState('');

  // Authority verification state
  const [officerAssessmentNote, setOfficerAssessmentNote] = useState('');

  // Task preparation edits keyed by departmentId
  const [taskEditsByDept, setTaskEditsByDept] = useState({});
  const [previewTask, setPreviewTask] = useState(null);
  const [forwardConfirmModal, setForwardConfirmModal] = useState(false);
  const [forwardResultDepts, setForwardResultDepts] = useState(null);

  const approvedSuggestions = useMemo(
    () => complaint.aiAnalysis.suggestedAuthorities.filter((s) => s.decision === 'approved'),
    [complaint.aiAnalysis.suggestedAuthorities]
  );
  const approvedDeptIds = useMemo(
    () => Array.from(new Set(approvedSuggestions.map((s) => s.departmentId))),
    [approvedSuggestions]
  );

  const draftTasks = useMemo(
    () =>
      approvedDeptIds.map((deptId) => {
        const sugsForDept = approvedSuggestions.filter((s) => s.departmentId === deptId);
        const linkedIssue = complaint.aiAnalysis.issues.find((i) => i.id === sugsForDept[0]?.issueId);
        const overrides = taskEditsByDept[deptId] || {};
        return {
          departmentId: deptId,
          assignedIssue: linkedIssue ? linkedIssue.title : complaint.category,
          assignedResponsibility: '',
          officerInstructions: '',
          supportingRefs: sugsForDept.map((s) => `${s.documentRef} (${s.clauseRef})`),
          priority: complaint.priority || 'Medium',
          expectedTimeframe: '3 days',
          expectedCompletionDate: '2026-12-12',
          dependsOnDeptId: '',
          ...overrides,
        };
      }),
    [approvedDeptIds, approvedSuggestions, complaint.aiAnalysis.issues, complaint.category, complaint.priority, taskEditsByDept]
  );

  const updateDraftTaskField = (deptId, field, value) => {
    setTaskEditsByDept((prev) => ({
      ...prev,
      [deptId]: {
        ...(prev[deptId] || {}),
        [field]: value,
      },
    }));
  };

  const existingForwardTasks = tasks.filter((t) => t.complaintId === complaint.id);

  // Detect potential jurisdiction overlaps between selected departments
  const hasWaterAndRoads = approvedDeptIds.includes('dept-water') && approvedDeptIds.includes('dept-roads');
  const hasWasteAndRoads = approvedDeptIds.includes('dept-waste') && approvedDeptIds.includes('dept-roads');
  const hasUncertaintyFlags = approvedSuggestions.some((s) => s.confidence !== null && s.confidence < 80);

  const tasksValid =
    draftTasks.length > 0 &&
    draftTasks.every((t) => t.assignedIssue.trim().length > 4 && t.assignedResponsibility.trim().length >= 12);

  return (
    <div className="flex-col gap-3">
      {/* Top Bar: Switch Case + Back */}
      <div className="flex items-center justify-between gap-3 wrap">
        <div className="flex items-center gap-2 wrap">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onBackToQueue}>
            <IconArrowLeft size={14} />
            <span>Incoming Queue</span>
          </button>
          <select
            className="select"
            style={{ width: 260 }}
            value={complaint.id}
            onChange={(e) => onSelectComplaint(e.target.value)}
            aria-label="Select complaint to review"
          >
            {complaints.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id} — {c.status}
              </option>
            ))}
          </select>
          <StatusBadge status={complaint.status} />
          <PriorityBadge priority={complaint.priority} />
        </div>
      </div>

      {/* Stepper */}
      <div className="stepper" role="tablist" aria-label="Review workflow steps">
        {STEPS.map((s) => {
          const active = step === s.id;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`step-pill ${active ? 'active' : ''}`}
              onClick={() => setStep(s.id)}
            >
              <span>{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split Workbench (Pinned Complaint Context on Left -> Reduces Memory Load!) */}
      <div className="split-workbench">
        {/* LEFT STICKY REFERENCE PANEL */}
        <aside className="card card-padded flex-col gap-3" style={{ position: 'sticky', top: 64 }}>
          <div className="flex items-center justify-between gap-2">
            <span className="mono font-bold" style={{ fontSize: 15, color: 'var(--civic-navy)' }}>
              {complaint.id}
            </span>
            <span className="text-xs text-muted">{formatDateTime(complaint.submittedAt)}</span>
          </div>

          <div>
            <div className="text-xs font-bold text-muted" style={{ textTransform: 'uppercase' }}>
              Original Citizen Description
            </div>
            <p className="text-sm mt-1" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
              {complaint.description}
            </p>
          </div>

          <div
            style={{
              padding: 10,
              borderRadius: 8,
              background: complaint.locationClarity.startsWith('Unclear') ? 'var(--warning-soft)' : 'var(--bg-subtle)',
              border: `1px solid ${complaint.locationClarity.startsWith('Unclear') ? 'var(--warning-border)' : 'var(--border-light)'}`,
            }}
          >
            <div className="text-xs font-bold text-muted" style={{ textTransform: 'uppercase' }}>
              Submitted Location &amp; Clarity
            </div>
            <div className="text-sm font-semibold mt-1">{complaint.location}</div>
            <div className="text-xs mt-1" style={{ color: complaint.locationClarity.startsWith('Unclear') ? 'var(--warning)' : 'var(--success)' }}>
              {complaint.locationClarity}
            </div>
          </div>

          <CivicMap coords={complaint.coords} locationText={complaint.location} height={155} />

          <div>
            <div className="text-xs font-bold text-muted mb-1" style={{ textTransform: 'uppercase' }}>
              Attached Photographs ({complaint.photos.length})
            </div>
            {complaint.photos.length === 0 ? (
              <div className="text-xs text-muted">No photographs uploaded by citizen.</div>
            ) : (
              <div className="flex wrap gap-2">
                {complaint.photos.map((ph) => (
                  <button
                    key={ph.id}
                    type="button"
                    onClick={() => setPhotoPreview(ph)}
                    style={{
                      border: '1px solid var(--border-medium)',
                      borderRadius: 8,
                      padding: 0,
                      overflow: 'hidden',
                      cursor: 'pointer',
                      background: '#fff',
                      width: 110,
                    }}
                    title="Click to enlarge photo"
                  >
                    <img src={ph.url} alt={ph.name} style={{ width: '100%', height: 68, objectFit: 'cover', display: 'block' }} />
                    <div className="text-xs text-muted" style={{ padding: '3px 6px', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <IconEye size={11} /> Preview
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="text-xs text-muted" style={{ borderTop: '1px solid var(--border-light)', paddingTop: 8 }}>
            Citizen: <strong>{complaint.citizenName}</strong>
          </div>
        </aside>

        {/* RIGHT ACTIVE WORKFLOW STAGE */}
        <section className="flex-col gap-4">
          {/* ==================== STEP C: PRELIMINARY SCREENING ==================== */}
          {step === 'screening' && (
            <div className="card card-padded flex-col gap-4">
              <div>
                <h2 style={{ fontSize: 17 }}>C. Complaint Screening &amp; Review</h2>
                <p className="text-sm text-muted mt-1">
                  Verify location clarity, check possible duplicate complaints, and decide whether to proceed, request
                  clarification, mark duplicate, or reject.
                </p>
              </div>

              {/* Missing Info Indicators */}
              {complaint.missingInfo && complaint.missingInfo.length > 0 && (
                <div className="callout callout-warning">
                  <IconAlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Missing / Unclear Information Detected:</strong>
                    <ul style={{ margin: '4px 0 0 18px', padding: 0 }}>
                      {complaint.missingInfo.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Possible Duplicate Matches */}
              <div
                style={{
                  padding: 14,
                  borderRadius: 10,
                  border: '1px solid var(--border-medium)',
                  background: 'var(--bg-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <strong className="text-sm flex items-center gap-2">
                    <IconRepeat size={15} style={{ color: 'var(--warning)' }} />
                    <span>Possible Duplicate Complaint Matches ({complaint.possibleDuplicates.length})</span>
                  </strong>
                </div>
                {complaint.possibleDuplicates.length === 0 ? (
                  <p className="text-xs text-muted">No closely matching active complaints detected nearby.</p>
                ) : (
                  <div className="flex-col gap-2">
                    {complaint.possibleDuplicates.map((dup) => {
                      const target = complaints.find((c) => c.id === dup.complaintId);
                      return (
                        <div
                          key={dup.complaintId}
                          style={{
                            padding: 10,
                            borderRadius: 8,
                            background: '#fff',
                            border: '1px solid var(--warning-border)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 10,
                            flexWrap: 'wrap',
                          }}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="mono font-bold text-sm">{dup.complaintId}</span>
                              <span className="badge badge-warning">{dup.similarity}% similarity</span>
                              {target && <StatusBadge status={target.status} />}
                            </div>
                            <div className="text-xs text-muted mt-1">{dup.reason}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            {target && (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => setDupCompareTarget(target)}
                              >
                                Compare Side-by-Side
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-warning btn-sm"
                              onClick={() => {
                                setDupTargetId(dup.complaintId);
                                setDupModal(true);
                              }}
                            >
                              Mark as Duplicate
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Preliminary Screening Checklist */}
              <div>
                <h3 style={{ fontSize: 14.5 }} className="mb-2">
                  Preliminary Screening Checklist
                </h3>
                <div className="flex-col gap-2">
                  {[
                    { key: 'descriptionClear', label: 'Complaint description clearly states the civic problem' },
                    { key: 'locationVerified', label: 'Submitted location is specific enough for field dispatch' },
                    { key: 'duplicateChecked', label: 'Checked against possible duplicate complaints' },
                    { key: 'inJurisdiction', label: 'Falls within municipal complaint platform scope' },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center gap-2 text-sm" style={{ cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={Boolean(checklist[item.key])}
                        onChange={(e) => {
                          const next = { ...checklist, [item.key]: e.target.checked };
                          setChecklist(next);
                          updateScreening(complaint.id, next, screeningNotes);
                        }}
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Assign Initial Priority</label>
                  <select className="select" value={priority} onChange={(e) => setPriority(e.target.value)}>
                    <option value="Urgent">Urgent (Immediate safety hazard)</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Screening Notes</label>
                  <input
                    className="input"
                    placeholder="Optional officer notes..."
                    value={screeningNotes}
                    onChange={(e) => setScreeningNotes(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 wrap pt-3" style={{ borderTop: '1px solid var(--border-light)' }}>
                <div className="flex items-center gap-2 wrap">
                  <button
                    type="button"
                    className="btn btn-warning btn-sm"
                    onClick={() => setClarifyModal(true)}
                  >
                    <IconHelpCircle size={14} />
                    <span>Request Clarification</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setDupTargetId(complaint.possibleDuplicates[0]?.complaintId || 'CMP-2026-0141');
                      setDupModal(true);
                    }}
                  >
                    <IconRepeat size={14} />
                    <span>Mark as Duplicate</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => setRejectModal(true)}
                  >
                    <IconX size={14} />
                    <span>Reject Complaint</span>
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    acceptScreening(complaint.id, screeningNotes, priority);
                    setStep('ai');
                  }}
                >
                  <IconCheckCircle size={15} />
                  <span>Accept for AI &amp; Authority Assessment</span>
                  <IconArrowRight size={15} />
                </button>
              </div>
            </div>
          )}

          {/* ==================== STEP D: AI ANALYSIS & RESPONSIBILITY ASSESSMENT ==================== */}
          {step === 'ai' && (
            <div className="flex-col gap-4">
              <div className="callout callout-ai">
                <IconSparkles size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>AI Recommendation Notice (User Control):</strong> Items shaded in lavender are{' '}
                  <strong>AI-generated suggestions</strong>. You must inspect the confidence, uncertainty notes, and
                  legal clauses before approving, modifying, or manually overriding them. Any manual addition or removal
                  requires a recorded reason.
                </div>
              </div>

              {/* Identified Issues (Editable by Officer) */}
              <div className="card card-padded">
                <div className="flex items-center justify-between gap-2 mb-3 wrap">
                  <h2 style={{ fontSize: 16 }}>Identified Issues Within Complaint</h2>
                  <div className="flex items-center gap-2">
                    <input
                      className="input"
                      style={{ width: 230, padding: '5px 10px' }}
                      placeholder="Add another issue manually..."
                      value={newIssueTitle}
                      onChange={(e) => setNewIssueTitle(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={!newIssueTitle.trim()}
                      onClick={() => {
                        const updated = [
                          ...complaint.aiAnalysis.issues,
                          {
                            id: `iss-off-${Date.now()}`,
                            title: newIssueTitle.trim(),
                            plainExplanation: 'Issue added manually by Review Officer.',
                            source: 'officer',
                          },
                        ];
                        updateAiIssues(complaint.id, updated, `Added issue: "${newIssueTitle.trim()}"`);
                        setNewIssueTitle('');
                      }}
                    >
                      <IconPlusCircle size={14} /> Add Issue
                    </button>
                  </div>
                </div>

                <div className="flex-col gap-2">
                  {complaint.aiAnalysis.issues.map((iss) => (
                    <div
                      key={iss.id}
                      style={{
                        padding: 12,
                        borderRadius: 8,
                        background: iss.source === 'ai' ? 'var(--ai-soft)' : 'var(--primary-soft)',
                        border: iss.source === 'ai' ? '1px dashed #a78bfa' : '1px solid var(--primary-border)',
                      }}
                    >
                      {editingIssueId === iss.id ? (
                        <div className="flex-col gap-2">
                          <input
                            className="input"
                            value={editIssueTitle}
                            onChange={(e) => setEditIssueTitle(e.target.value)}
                          />
                          <input
                            className="input"
                            value={editIssuePlain}
                            onChange={(e) => setEditIssuePlain(e.target.value)}
                            placeholder="Plain language explanation for citizen..."
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => {
                                const updated = complaint.aiAnalysis.issues.map((item) =>
                                  item.id === iss.id
                                    ? { ...item, title: editIssueTitle, plainExplanation: editIssuePlain, source: 'officer' }
                                    : item
                                );
                                updateAiIssues(complaint.id, updated, `Edited issue to "${editIssueTitle}"`);
                                setEditingIssueId(null);
                              }}
                            >
                              Save Correction
                            </button>
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditingIssueId(null)}>
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <div className="flex items-center gap-2 wrap">
                              <span className={`badge ${iss.source === 'ai' ? 'badge-ai' : 'badge-primary'}`}>
                                {iss.source === 'ai' ? 'AI-Identified Issue' : 'Officer Edited/Added'}
                              </span>
                              <span className="font-semibold text-sm">{iss.title}</span>
                            </div>
                            <div className="text-xs text-muted mt-1">{iss.plainExplanation}</div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => {
                                setEditingIssueId(iss.id);
                                setEditIssueTitle(iss.title);
                                setEditIssuePlain(iss.plainExplanation);
                              }}
                            >
                              <IconEdit size={13} /> Edit
                            </button>
                            {complaint.aiAnalysis.issues.length > 1 && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                style={{ color: 'var(--danger)' }}
                                onClick={() => {
                                  const updated = complaint.aiAnalysis.issues.filter((i) => i.id !== iss.id);
                                  updateAiIssues(complaint.id, updated, `Removed issue "${iss.title}"`);
                                }}
                              >
                                <IconTrash size={13} />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggested Authorities with Confidence, Uncertainty & Supporting Documents */}
              <div className="card card-padded">
                <div className="flex items-center justify-between gap-2 mb-3 wrap">
                  <div>
                    <h2 style={{ fontSize: 16 }}>Suggested Authorities &amp; Legal References</h2>
                    <p className="text-xs text-muted mt-1">
                      Review each recommendation below, inspect supporting clauses, or manually add an authority.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setManualIssueId(complaint.aiAnalysis.issues[0]?.id || '');
                      setManualReason('');
                      setManualAuthModal(true);
                    }}
                  >
                    <IconPlusCircle size={14} />
                    <span>Manually Add Authority</span>
                  </button>
                </div>

                <div className="flex-col gap-3">
                  {complaint.aiAnalysis.suggestedAuthorities.map((sug) => {
                    const dept = getDepartmentById(sug.departmentId);
                    const linkedIssue = complaint.aiAnalysis.issues.find((i) => i.id === sug.issueId);
                    const isClauseOpen = expandedClauseId === sug.id;
                    return (
                      <div
                        key={sug.id}
                        style={{
                          padding: 15,
                          borderRadius: 10,
                          background: sug.isManual ? '#f8fafc' : 'var(--ai-soft)',
                          border:
                            sug.decision === 'approved'
                              ? '2px solid var(--success)'
                              : sug.decision === 'removed'
                              ? '1px solid var(--border-medium)'
                              : '1px dashed #a78bfa',
                          opacity: sug.decision === 'removed' ? 0.65 : 1,
                        }}
                      >
                        <div className="flex justify-between items-start gap-3 wrap">
                          <div style={{ flex: 1 }}>
                            <div className="flex items-center gap-2 wrap mb-1">
                              {sug.isManual ? (
                                <span className="badge badge-primary">Officer Manual Addition</span>
                              ) : (
                                <span className="badge badge-ai">
                                  <IconSparkles size={12} /> AI Suggestion • {sug.confidence}% ({sug.confidenceLabel})
                                </span>
                              )}
                              {sug.decision === 'approved' && (
                                <span className="badge badge-success">
                                  <IconCheckCircle size={12} /> Officer Approved
                                </span>
                              )}
                              {sug.decision === 'removed' && (
                                <span className="badge badge-danger">
                                  <IconX size={12} /> Officer Removed
                                </span>
                              )}
                            </div>

                            <h3 style={{ fontSize: 15.5, marginTop: 4 }}>{dept.name}</h3>
                            {linkedIssue && (
                              <div className="text-xs text-muted mt-1">
                                <strong>For Issue:</strong> {linkedIssue.title}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {sug.decision !== 'approved' && (
                              <button
                                type="button"
                                className="btn btn-success btn-sm"
                                onClick={() => decideSuggestedAuthority(complaint.id, sug.id, 'approved', 'Verified jurisdiction match')}
                              >
                                <IconCheckCircle size={13} /> Approve
                              </button>
                            )}
                            {sug.decision !== 'removed' && (
                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => {
                                  setRemoveSugModal(sug);
                                  setRemoveReason('');
                                }}
                              >
                                <IconTrash size={13} /> Remove
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 text-sm">
                          <div>
                            <strong>Why suggested:</strong> {sug.rationale}
                          </div>
                          <div className="mt-1">
                            <strong>Relevant jurisdiction:</strong> {sug.jurisdiction}
                          </div>
                        </div>

                        {/* Uncertainty Indicator */}
                        {sug.uncertaintyNote && (
                          <div
                            className="mt-2 text-xs"
                            style={{
                              padding: '7px 10px',
                              borderRadius: 6,
                              background: 'rgba(255,255,255,0.75)',
                              border: '1px solid var(--border-light)',
                              color: sug.confidence && sug.confidence < 80 ? 'var(--warning)' : 'var(--text-secondary)',
                            }}
                          >
                            <strong>Confidence &amp; Uncertainty Note:</strong> {sug.uncertaintyNote}
                          </div>
                        )}

                        {/* Supporting Government Document & Clause */}
                        <div className="mt-2 flex items-center justify-between gap-2 wrap">
                          <div className="text-xs flex items-center gap-1" style={{ color: 'var(--civic-navy)' }}>
                            <IconBookOpen size={13} />
                            <span>
                              <strong>Reference:</strong> {sug.documentRef} — {sug.clauseRef}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ fontSize: 12 }}
                            onClick={() => setExpandedClauseId(isClauseOpen ? null : sug.id)}
                          >
                            {isClauseOpen ? 'Hide Clause Text' : 'Inspect Clause Text'}
                          </button>
                        </div>

                        {isClauseOpen && (
                          <div
                            className="mt-2 text-xs"
                            style={{
                              padding: 10,
                              background: '#ffffff',
                              borderRadius: 6,
                              borderLeft: '3px solid var(--civic-navy)',
                            }}
                          >
                            “{sug.clauseText}”
                          </div>
                        )}

                        {sug.officerReason && sug.decision !== 'pending' && (
                          <div className="mt-2 text-xs text-muted">
                            <strong>Recorded Officer Reason:</strong> {sug.officerReason}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center mt-4 pt-3" style={{ borderTop: '1px solid var(--border-light)' }}>
                  <span className="text-xs text-muted">
                    {approvedDeptIds.length} authority/authorities currently approved for verification.
                  </span>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={approvedDeptIds.length === 0}
                    onClick={() => setStep('verify')}
                  >
                    <span>Proceed to Authority Decision</span>
                    <IconArrowRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== STEP E: AUTHORITY VERIFICATION & DECISION ==================== */}
          {step === 'verify' && (
            <div className="card card-padded flex-col gap-4">
              <div>
                <h2 style={{ fontSize: 17 }}>E. Authority Verification &amp; Final Selection</h2>
                <p className="text-sm text-muted mt-1">
                  Compare selected authorities side-by-side, inspect potential jurisdiction overlaps, and record your
                  verification decision.
                </p>
              </div>

              {(hasWaterAndRoads || hasWasteAndRoads || hasUncertaintyFlags) && (
                <div className="callout callout-warning">
                  <IconAlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div className="text-sm">
                    <strong>Potential Overlap / Unresolved Jurisdiction Warning:</strong>
                    <ul style={{ margin: '4px 0 0 18px', padding: 0 }}>
                      {hasWaterAndRoads && (
                        <li>
                          Both <strong>Water &amp; Sanitation</strong> and <strong>Municipal Roads</strong> are
                          selected: define clearly which crew handles sub-surface pipe repair vs. surface asphalt
                          restoration to prevent task referrals.
                        </li>
                      )}
                      {hasWasteAndRoads && (
                        <li>
                          Both <strong>Health &amp; Waste</strong> and <strong>Municipal Roads</strong> are selected:
                          specify whether debris includes broken asphalt slabs vs. solid waste.
                        </li>
                      )}
                      {hasUncertaintyFlags && (
                        <li>
                          At least one AI suggestion had confidence below 80% — confirm ownership details in your task
                          instructions.
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              )}

              {approvedDeptIds.length === 0 ? (
                <div className="callout callout-danger">
                  <span>No authorities are currently approved. Return to Step D to approve or add at least one authority.</span>
                </div>
              ) : (
                <div className="grid-2">
                  {approvedDeptIds.map((deptId) => {
                    const dept = getDepartmentById(deptId);
                    const sugs = approvedSuggestions.filter((s) => s.departmentId === deptId);
                    return (
                      <div
                        key={deptId}
                        style={{
                          padding: 14,
                          borderRadius: 10,
                          border: '1px solid var(--border-medium)',
                          background: 'var(--bg-subtle)',
                        }}
                        className="flex-col gap-2"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className="badge badge-primary">{dept.code}</span>
                            <h3 style={{ fontSize: 15, marginTop: 6 }}>{dept.name}</h3>
                          </div>
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => {
                              setRemoveSugModal(sugs[0]);
                              setRemoveReason('');
                            }}
                          >
                            Remove
                          </button>
                        </div>
                        <div className="text-xs text-muted">
                          <strong>Jurisdiction:</strong> {dept.jurisdiction}
                        </div>
                        <div className="text-xs">
                          <strong>Supporting Evidence:</strong>{' '}
                          {sugs.map((s) => `${s.documentRef} (${s.clauseRef})`).join('; ')}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Officer Verification &amp; Final Decision Assessment</label>
                <textarea
                  className="textarea"
                  rows={2}
                  placeholder="Record rationale for the verified authorities and how any overlaps are separated..."
                  value={officerAssessmentNote}
                  onChange={(e) => setOfficerAssessmentNote(e.target.value)}
                />
              </div>

              <div className="flex justify-between items-center pt-3" style={{ borderTop: '1px solid var(--border-light)' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setStep('ai')}>
                  <IconArrowLeft size={14} /> Back to AI Assessment
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={approvedDeptIds.length === 0}
                  onClick={() => {
                    const selected = approvedDeptIds.map((deptId) => {
                      const dept = getDepartmentById(deptId);
                      const sugs = approvedSuggestions.filter((s) => s.departmentId === deptId);
                      return {
                        departmentId: deptId,
                        jurisdiction: dept.jurisdiction,
                        evidence: sugs.map((s) => `${s.documentRef} ${s.clauseRef}`).join(', '),
                        officerDecisionReason: officerAssessmentNote || 'Officer verified jurisdiction.',
                      };
                    });
                    confirmVerifiedAuthorities(complaint.id, selected, officerAssessmentNote);
                    setStep('tasks');
                  }}
                >
                  <span>Confirm Authorities &amp; Prepare Tasks</span>
                  <IconArrowRight size={15} />
                </button>
              </div>
            </div>
          )}

          {/* ==================== STEP F: TASK PREPARATION & ASSIGNMENT ==================== */}
          {step === 'tasks' && (
            <div className="flex-col gap-4">
              <div className="card card-padded">
                <h2 style={{ fontSize: 17 }}>F. Task Preparation &amp; Assignment</h2>
                <p className="text-sm text-muted mt-1">
                  Prepare a separate, actionable task for each verified department. Tasks cannot be forwarded until
                  expected responsibility (min 12 chars) is clearly defined.
                </p>
              </div>

              {draftTasks.length === 0 ? (
                <div className="callout callout-warning">
                  <span>Please verify at least one authority in Step E before preparing tasks.</span>
                </div>
              ) : (
                draftTasks.map((task, idx) => {
                  const dept = getDepartmentById(task.departmentId);
                  const respMissing = task.assignedResponsibility.trim().length < 12;
                  return (
                    <div key={task.departmentId} className="card card-padded flex-col gap-3">
                      <div className="flex justify-between items-center gap-2 wrap">
                        <div className="flex items-center gap-2">
                          <span className="badge badge-primary">Task {idx + 1}</span>
                          <h3 style={{ fontSize: 15.5 }}>{dept.name}</h3>
                        </div>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setPreviewTask({ ...task, deptName: dept.name })}
                        >
                          <IconEye size={13} /> Preview Task Card
                        </button>
                      </div>

                      <div className="grid-2">
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">
                            Specific Issue Assigned <span className="required-star">*</span>
                          </label>
                          <input
                            className="input"
                            value={task.assignedIssue}
                            onChange={(e) => updateDraftTaskField(task.departmentId, 'assignedIssue', e.target.value)}
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">Priority &amp; Proposed Timeframe</label>
                          <div className="flex gap-2">
                            <select
                              className="select"
                              value={task.priority}
                              onChange={(e) => updateDraftTaskField(task.departmentId, 'priority', e.target.value)}
                            >
                              <option value="Urgent">Urgent</option>
                              <option value="High">High</option>
                              <option value="Medium">Medium</option>
                              <option value="Low">Low</option>
                            </select>
                            <input
                              className="input"
                              value={task.expectedTimeframe}
                              onChange={(e) => updateDraftTaskField(task.departmentId, 'expectedTimeframe', e.target.value)}
                              placeholder="e.g., 48 hours"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">
                          Clearly Defined Responsibility &amp; Expected Action <span className="required-star">*</span>
                        </label>
                        <textarea
                          className={`textarea ${respMissing ? 'error' : ''}`}
                          rows={2}
                          placeholder="Example: Inspect and isolate underground pipe leak at 42 Crescent Rd, then notify PWD-R once ready for asphalt backfill."
                          value={task.assignedResponsibility}
                          onChange={(e) => updateDraftTaskField(task.departmentId, 'assignedResponsibility', e.target.value)}
                        />
                        {respMissing && (
                          <span className="form-error">Required: Describe the specific action expected from {dept.shortName} (at least 12 characters).</span>
                        )}
                      </div>

                      <div className="grid-2">
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">Officer Instructions / Safety Notes</label>
                          <input
                            className="input"
                            placeholder="Any safety warnings or site access instructions..."
                            value={task.officerInstructions}
                            onChange={(e) => updateDraftTaskField(task.departmentId, 'officerInstructions', e.target.value)}
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">Dependency on Another Department (Optional)</label>
                          <select
                            className="select"
                            value={task.dependsOnDeptId}
                            onChange={(e) => updateDraftTaskField(task.departmentId, 'dependsOnDeptId', e.target.value)}
                          >
                            <option value="">No prerequisite dependency</option>
                            {draftTasks
                              .filter((other) => other.departmentId !== task.departmentId)
                              .map((other) => (
                                <option key={other.departmentId} value={other.departmentId}>
                                  Depends on: {getDepartmentById(other.departmentId).name}
                                </option>
                              ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              <div className="flex justify-between items-center">
                <button type="button" className="btn btn-secondary" onClick={() => setStep('verify')}>
                  <IconArrowLeft size={14} /> Back to Authority Decision
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!tasksValid}
                  onClick={() => setStep('forward')}
                >
                  <span>Proceed to Final Review &amp; Forwarding</span>
                  <IconArrowRight size={15} />
                </button>
              </div>
            </div>
          )}

          {/* ==================== STEP G: FINAL REVIEW & FORWARDING ==================== */}
          {step === 'forward' && (
            <div className="card card-padded flex-col gap-4">
              <div>
                <h2 style={{ fontSize: 17 }}>G. Final Review &amp; Forwarding</h2>
                <p className="text-sm text-muted mt-1">
                  Perform a final check of all prepared departmental tasks before dispatching them.
                </p>
              </div>

              {forwardResultDepts ? (
                <div className="callout callout-success">
                  <IconCheckCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Tasks Approved &amp; Forwarded Successfully!</strong>
                    <p className="mt-1">
                      The following departments have received their tasks in the Department Dashboard and are now
                      monitored by the Coordination Officer:
                    </p>
                    <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                      {forwardResultDepts.map((t) => (
                        <li key={t.id}>
                          <strong className="mono">{t.id}</strong> → {getDepartmentById(t.departmentId).name} (
                          {t.assignedIssue})
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <>
                  {!tasksValid && (
                    <div className="callout callout-danger">
                      <IconAlertTriangle size={18} />
                      <span>
                        One or more tasks are missing required responsibility descriptions. Return to Task Preparation
                        to complete them before forwarding.
                      </span>
                    </div>
                  )}

                  <div className="flex-col gap-3">
                    {draftTasks.map((dt) => {
                      const dept = getDepartmentById(dt.departmentId);
                      return (
                        <div
                          key={dt.departmentId}
                          style={{
                            padding: 14,
                            borderRadius: 9,
                            background: 'var(--bg-subtle)',
                            border: '1px solid var(--border-medium)',
                          }}
                        >
                          <div className="flex justify-between items-center gap-2 wrap">
                            <strong style={{ fontSize: 15 }}>{dept.name}</strong>
                            <PriorityBadge priority={dt.priority} />
                          </div>
                          <div className="text-sm mt-2">
                            <strong>Issue:</strong> {dt.assignedIssue}
                          </div>
                          <div className="text-sm mt-1">
                            <strong>Expected Responsibility:</strong> {dt.assignedResponsibility || '—'}
                          </div>
                          <div className="text-xs text-muted mt-2">
                            Timeframe: {dt.expectedTimeframe} • References: {dt.supportingRefs.join(', ') || 'None'}
                            {dt.dependsOnDeptId && ` • Depends on: ${getDepartmentById(dt.dependsOnDeptId).shortName}`}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {existingForwardTasks.length > 0 && (
                    <div className="callout callout-info">
                      <span>
                        Note: {existingForwardTasks.length} task(s) have already been forwarded for this complaint (
                        {existingForwardTasks.map((t) => t.id).join(', ')}).
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-3" style={{ borderTop: '1px solid var(--border-light)' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => setStep('tasks')}>
                      <IconArrowLeft size={14} /> Return to Task Preparation
                    </button>
                    <button
                      type="button"
                      className="btn btn-success btn-lg"
                      disabled={!tasksValid}
                      onClick={() => setForwardConfirmModal(true)}
                    >
                      <IconSend size={16} />
                      <span>Approve &amp; Forward {draftTasks.length} Task(s)</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ==================== STEP H: COMPLAINT HISTORY & REVIEW RECORDS ==================== */}
          {step === 'history' && (
            <div className="card card-padded flex-col gap-4">
              <div className="flex items-center gap-2">
                <IconHistory size={18} style={{ color: 'var(--primary)' }} />
                <div>
                  <h2 style={{ fontSize: 17 }}>H. Complaint History &amp; Review Audit Records</h2>
                  <p className="text-xs text-muted">
                    Clearly distinguishes AI-generated recommendations from actions performed by human officers and
                    departments.
                  </p>
                </div>
              </div>

              <div className="timeline">
                {complaint.history.map((evt) => (
                  <div key={evt.id} className="timeline-item">
                    <span
                      className={`timeline-dot ${
                        evt.actorType === 'ai'
                          ? 'ai'
                          : evt.actorType === 'coordination'
                          ? 'warning'
                          : evt.title.includes('Completed')
                          ? 'success'
                          : ''
                      }`}
                    />
                    <div className="flex items-center gap-2 wrap">
                      <span
                        className={`badge ${
                          evt.actorType === 'ai'
                            ? 'badge-ai'
                            : evt.actorType === 'officer'
                            ? 'badge-primary'
                            : evt.actorType === 'coordination'
                            ? 'badge-warning'
                            : 'badge-neutral'
                        }`}
                      >
                        {evt.actorType === 'ai'
                          ? 'AI System'
                          : evt.actorType === 'officer'
                          ? 'Human Officer'
                          : evt.actorType === 'department'
                          ? 'Department'
                          : evt.actorType === 'coordination'
                          ? 'Coordination'
                          : 'Citizen'}
                      </span>
                      <span className="font-semibold text-sm">{evt.title}</span>
                      <span className="text-xs text-muted mono">{formatDateTime(evt.timestamp)}</span>
                    </div>
                    <p className="text-sm text-muted mt-1">{evt.detail}</p>
                    <div className="text-xs text-muted mt-1">Actor: {evt.actorName}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ==================== MODALS FOR ERROR PREVENTION & CONFIRMATION ==================== */}
      {/* Enlarged Photo Preview */}
      <Modal
        isOpen={Boolean(photoPreview)}
        onClose={() => setPhotoPreview(null)}
        title={photoPreview?.name || 'Photograph Preview'}
        size="lg"
      >
        {photoPreview && (
          <img
            src={photoPreview.url}
            alt={photoPreview.name}
            style={{ width: '100%', borderRadius: 8, maxHeight: '68vh', objectFit: 'contain' }}
          />
        )}
      </Modal>

      {/* Side-by-side Duplicate Comparison */}
      <Modal
        isOpen={Boolean(dupCompareTarget)}
        onClose={() => setDupCompareTarget(null)}
        title={`Compare ${complaint.id} vs ${dupCompareTarget?.id}`}
        size="lg"
        footer={
          <button type="button" className="btn btn-secondary" onClick={() => setDupCompareTarget(null)}>
            Close Comparison
          </button>
        }
      >
        {dupCompareTarget && (
          <div className="grid-2">
            <div style={{ padding: 12, borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--border-light)' }}>
              <div className="mono font-bold">{complaint.id} (Current)</div>
              <div className="text-xs text-muted mt-1">{complaint.location}</div>
              <p className="text-sm mt-2">{complaint.description}</p>
            </div>
            <div style={{ padding: 12, borderRadius: 8, background: 'var(--warning-soft)', border: '1px solid var(--warning-border)' }}>
              <div className="mono font-bold">{dupCompareTarget.id} (Existing)</div>
              <div className="text-xs text-muted mt-1">{dupCompareTarget.location}</div>
              <p className="text-sm mt-2">{dupCompareTarget.description}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* Request Clarification Modal */}
      <Modal
        isOpen={clarifyModal}
        onClose={() => setClarifyModal(false)}
        title={`Request Clarification — ${complaint.id}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setClarifyModal(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!clarifyReason.trim() || !clarifyMsg.trim()}
              onClick={() => {
                requestClarification(complaint.id, { reason: clarifyReason.trim(), message: clarifyMsg.trim() });
                setClarifyModal(false);
                setClarifyReason('');
                setClarifyMsg('');
              }}
            >
              Send Clarification Request
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">
            Reason Clarification Is Needed <span className="required-star">*</span>
          </label>
          <input
            className="input"
            placeholder="e.g., Location description is too broad"
            value={clarifyReason}
            onChange={(e) => setClarifyReason(e.target.value)}
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">
            Question / Instructions for Citizen <span className="required-star">*</span>
          </label>
          <textarea
            className="textarea"
            rows={3}
            placeholder="Ask clearly for the nearest landmark, pole ID, or clarifying photograph..."
            value={clarifyMsg}
            onChange={(e) => setClarifyMsg(e.target.value)}
          />
        </div>
      </Modal>

      {/* Mark Duplicate Confirmation Modal */}
      <Modal
        isOpen={dupModal}
        onClose={() => setDupModal(false)}
        title="Confirm Marking Complaint as Duplicate"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDupModal(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-warning"
              disabled={!dupTargetId.trim() || !dupReason.trim()}
              onClick={() => {
                markComplaintDuplicate(complaint.id, dupTargetId.trim(), dupReason.trim());
                setDupModal(false);
              }}
            >
              Confirm Mark as Duplicate
            </button>
          </>
        }
      >
        <div className="callout callout-warning mb-3">
          <IconAlertTriangle size={18} />
          <span>Marking a complaint as duplicate closes separate task routing and links it to the original case.</span>
        </div>
        <div className="form-group">
          <label className="form-label">Original Complaint ID</label>
          <input className="input mono" value={dupTargetId} onChange={(e) => setDupTargetId(e.target.value)} />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">
            Recorded Reason <span className="required-star">*</span>
          </label>
          <textarea
            className="textarea"
            rows={2}
            placeholder="Explain why this duplicates the selected complaint..."
            value={dupReason}
            onChange={(e) => setDupReason(e.target.value)}
          />
        </div>
      </Modal>

      {/* Reject Complaint Confirmation Modal */}
      <Modal
        isOpen={rejectModal}
        onClose={() => setRejectModal(false)}
        title={`Confirm Rejection — ${complaint.id}`}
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
                rejectComplaint(complaint.id, rejectReason.trim());
                setRejectModal(false);
              }}
            >
              Confirm Reject Complaint
            </button>
          </>
        }
      >
        <div className="callout callout-danger mb-3">
          <IconAlertTriangle size={18} />
          <span>Rejecting a complaint notifies the citizen and halts routing. A recorded reason is mandatory.</span>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">
            Recorded Rejection Reason <span className="required-star">*</span>
          </label>
          <textarea
            className="textarea"
            rows={3}
            placeholder="e.g., Outside municipal jurisdiction (private residential interior fault)..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </div>
      </Modal>

      {/* Remove Suggested Authority (Reason Required!) */}
      <Modal
        isOpen={Boolean(removeSugModal)}
        onClose={() => setRemoveSugModal(null)}
        title="Record Reason for Removing Authority"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setRemoveSugModal(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={removeReason.trim().length < 6}
              onClick={() => {
                decideSuggestedAuthority(complaint.id, removeSugModal.id, 'removed', removeReason.trim());
                setRemoveSugModal(null);
              }}
            >
              Confirm Removal
            </button>
          </>
        }
      >
        <p className="text-sm text-muted mb-3">
          A recorded reason is required whenever an officer removes or changes an AI-suggested authority.
        </p>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">
            Reason for Removal <span className="required-star">*</span>
          </label>
          <textarea
            className="textarea"
            rows={2}
            placeholder="Explain why this department is not responsible..."
            value={removeReason}
            onChange={(e) => setRemoveReason(e.target.value)}
          />
        </div>
      </Modal>

      {/* Manual Add Authority (Reason Required!) */}
      <Modal
        isOpen={manualAuthModal}
        onClose={() => setManualAuthModal(false)}
        title="Manually Add Responsible Authority"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setManualAuthModal(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={manualReason.trim().length < 8}
              onClick={() => {
                addManualAuthoritySuggestion(complaint.id, {
                  issueId: manualIssueId,
                  departmentId: manualDeptId,
                  reason: manualReason.trim(),
                });
                setManualAuthModal(false);
              }}
            >
              Add Authority
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Department / Authority</label>
          <select className="select" value={manualDeptId} onChange={(e) => setManualDeptId(e.target.value)}>
            {DEPARTMENTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.code})
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Linked Issue</label>
          <select className="select" value={manualIssueId} onChange={(e) => setManualIssueId(e.target.value)}>
            {complaint.aiAnalysis.issues.map((i) => (
              <option key={i.id} value={i.id}>
                {i.title}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">
            Recorded Reason for Manual Addition <span className="required-star">*</span>
          </label>
          <textarea
            className="textarea"
            rows={2}
            placeholder="Explain why this authority must be included..."
            value={manualReason}
            onChange={(e) => setManualReason(e.target.value)}
          />
        </div>
      </Modal>

      {/* Preview Departmental Task Modal */}
      <Modal
        isOpen={Boolean(previewTask)}
        onClose={() => setPreviewTask(null)}
        title={`Department Task Preview — ${previewTask?.deptName}`}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setPreviewTask(null)}>
            Close Preview
          </button>
        }
      >
        {previewTask && (
          <div className="flex-col gap-3">
            <div className="flex justify-between items-center">
              <span className="mono font-bold">{complaint.id}</span>
              <PriorityBadge priority={previewTask.priority} />
            </div>
            <div>
              <div className="text-xs text-muted font-bold">ASSIGNED ISSUE</div>
              <div className="font-semibold mt-1">{previewTask.assignedIssue}</div>
            </div>
            <div>
              <div className="text-xs text-muted font-bold">EXPECTED RESPONSIBILITY</div>
              <div className="text-sm mt-1">{previewTask.assignedResponsibility || 'Not yet entered'}</div>
            </div>
            <div>
              <div className="text-xs text-muted font-bold">LOCATION &amp; CITIZEN DETAILS</div>
              <div className="text-sm mt-1">{complaint.location}</div>
            </div>
            <div>
              <div className="text-xs text-muted font-bold">OFFICER INSTRUCTIONS &amp; REFERENCES</div>
              <div className="text-sm mt-1">{previewTask.officerInstructions || 'None'}</div>
              <div className="text-xs text-muted mt-1">{previewTask.supportingRefs.join(', ')}</div>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Final Forwarding Modal */}
      <Modal
        isOpen={forwardConfirmModal}
        onClose={() => setForwardConfirmModal(false)}
        title="Confirm Final Task Forwarding"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setForwardConfirmModal(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-success"
              onClick={() => {
                const formatted = draftTasks.map((dt) => ({
                  ...dt,
                  dependencies: dt.dependsOnDeptId
                    ? [
                        {
                          taskId: 'Linked Task',
                          departmentName: getDepartmentById(dt.dependsOnDeptId).name,
                          type: 'confirmed',
                          note: `Sequenced after ${getDepartmentById(dt.dependsOnDeptId).shortName}.`,
                        },
                      ]
                    : [],
                }));
                const created = forwardDepartmentTasks(complaint.id, formatted);
                setForwardResultDepts(created);
                setForwardConfirmModal(false);
              }}
            >
              Confirm &amp; Dispatch Tasks
            </button>
          </>
        }
      >
        <p className="text-sm">
          You are about to forward <strong>{draftTasks.length}</strong> task(s) for complaint{' '}
          <strong className="mono">{complaint.id}</strong> to:
        </p>
        <ul style={{ margin: '10px 0 0 18px', padding: 0 }} className="text-sm">
          {draftTasks.map((dt) => (
            <li key={dt.departmentId} style={{ marginBottom: 4 }}>
              <strong>{getDepartmentById(dt.departmentId).name}</strong> — {dt.assignedIssue}
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  );
}
