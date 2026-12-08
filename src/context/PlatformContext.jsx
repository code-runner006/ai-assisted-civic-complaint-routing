import { useState, useEffect, useCallback } from 'react';
import {
  INITIAL_ACCOUNTS,
  INITIAL_CITIZEN_PROFILE,
  INITIAL_COMPLAINTS,
  INITIAL_TASKS,
  INITIAL_NOTIFICATIONS,
} from '../data/seedData';
import { PlatformContext, getDepartmentById } from './usePlatform';

const STORAGE_KEY = 'civicroute_prototype_state_v1';

function generateAiDraftFromText(description, existingComplaints) {
  const text = description.toLowerCase();
  const issues = [];
  const suggestedAuthorities = [];
  const possibleDuplicates = [];

  const addIssueAndAuth = (title, plain, deptId, confidence, label, uncertainty, rationale, docRef, clauseRef, clauseText) => {
    const issueId = `iss-${Date.now()}-${issues.length + 1}`;
    issues.push({ id: issueId, title, plainExplanation: plain, source: 'ai' });
    const dept = getDepartmentById(deptId);
    suggestedAuthorities.push({
      id: `sug-${Date.now()}-${suggestedAuthorities.length + 1}`,
      issueId,
      departmentId: deptId,
      confidence,
      confidenceLabel: label,
      uncertaintyNote: uncertainty,
      rationale,
      jurisdiction: dept.jurisdiction,
      documentRef: docRef,
      clauseRef,
      clauseText,
      decision: 'pending',
      officerReason: '',
    });
  };

  if (/water|pipe|leak|sewer|drain|flood|manhole|standing water/.test(text)) {
    addIssueAndAuth(
      'Water supply or drainage infrastructure fault',
      'Potential pipe leak, sewer overflow, or blocked stormwater drain.',
      'dept-water',
      89,
      'High',
      'Verify on site whether surface pooling stems from a broken water main or blocked storm inlet.',
      'Keywords match potable water or stormwater/sewerage mandate.',
      'Municipal Water & Drainage Bylaws (2024)',
      'Section 11.3 / 14.2 — Water & Drainage Maintenance',
      'WSA inspects and repairs underground water lines, sewer trunks, and stormwater drains.'
    );
  }

  if (/light|pole|wire|electric|cable|power|shock|dark|lamp/.test(text)) {
    addIssueAndAuth(
      'Public lighting or electrical enclosure hazard',
      'Streetlight outage or exposed low-tension electrical equipment.',
      'dept-power',
      84,
      'High',
      'Confirm pole or cabinet belongs to municipal streetlighting rather than private telecom.',
      'Complaint references lighting poles, wiring, or power infrastructure.',
      'Civic Public Lighting & Electrical Code',
      'Clause 4.1 / 8.4 — Streetlight & Feeder Safety',
      'EPS repairs municipal lighting circuits and secures exposed feeder enclosures.'
    );
  }

  if (/road|pothole|asphalt|sinkhole|curb|pavement|footpath|sidewalk/.test(text)) {
    addIssueAndAuth(
      'Roadway surface or pedestrian pavement damage',
      'Damaged asphalt, sinkhole, or footpath curb needing civil repair.',
      'dept-roads',
      85,
      'High',
      'If caused by an underground pipe leak, road restoration depends on utility repair first.',
      'Structural roadbed and footpath surfaces are managed by PWD-R.',
      'Roadway Maintenance Code',
      'Clause 9.4 — Carriageway & Footpath Restoration',
      'PWD-R restores paved surfaces, curb ramps, and structural sub-bases.'
    );
  }

  if (/garbage|waste|trash|rubble|debris|tree|branch|stagnant|smell|dump/.test(text)) {
    addIssueAndAuth(
      'Solid waste accumulation or surface obstruction',
      'Dumped debris, garbage, or fallen vegetation obstructing public space.',
      'dept-waste',
      80,
      'High',
      'Mixed construction rubble or asphalt slabs may require PWD-R coordination.',
      'Surface sanitation and debris removal fall under PHWM.',
      'Urban Sanitation Ordinance',
      'Section 7.2 — Debris & Waste Removal',
      'PHWM clears dumped waste, fallen branches, and sanitation hazards.'
    );
  }

  if (/traffic|signal|crossing|parking|encroach|junction/.test(text)) {
    addIssueAndAuth(
      'Traffic control or pedestrian crossing safety issue',
      'Signal fault or obstruction affecting safe traffic/pedestrian movement.',
      'dept-traffic',
      74,
      'Medium',
      'Check if physical civil barrier or electrical signal controller is involved.',
      'Traffic signals and crossing enforcement fall under TME.',
      'Municipal Traffic Management Regulations',
      'Section 3.2 — Signal & Crossing Safety',
      'TME manages intersection controls and temporary traffic diversions.'
    );
  }

  if (issues.length === 0) {
    addIssueAndAuth(
      'General civic infrastructure & public safety issue',
      'Civic maintenance issue requiring human review to confirm responsible authority.',
      'dept-roads',
      58,
      'Low',
      'Low AI confidence — description lacks specific infrastructure keywords; officer verification required.',
      'Default fallback suggestion pending officer review.',
      'Civic Complaint Routing Charter',
      'Section 2.1 — Preliminary Triage',
      'Review Officer assigns jurisdiction when automated classification confidence is below 65%.'
    );
  }

  // Simple duplicate check against existing complaints
  existingComplaints.forEach((c) => {
    const words = description.toLowerCase().split(/\W+/).filter((w) => w.length > 4);
    const matches = words.filter((w) => c.description.toLowerCase().includes(w));
    if (matches.length >= 3 && possibleDuplicates.length < 2) {
      possibleDuplicates.push({
        complaintId: c.id,
        similarity: Math.min(89, 55 + matches.length * 6),
        reason: `Shared keywords (${matches.slice(0, 3).join(', ')}) with active complaint at ${c.location}.`,
      });
    }
  });

  return {
    generatedAt: new Date().toISOString(),
    issues,
    suggestedAuthorities,
    possibleDuplicates,
  };
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.complaints) && Array.isArray(parsed.tasks)) {
        return {
          accounts: INITIAL_ACCOUNTS,
          currentUser: null,
          ...parsed,
        };
      }
    }
  } catch {
    // fallback to seed
  }
  return {
    complaints: INITIAL_COMPLAINTS,
    tasks: INITIAL_TASKS,
    notifications: INITIAL_NOTIFICATIONS,
    citizenProfile: INITIAL_CITIZEN_PROFILE,
    isCitizenLoggedIn: false,
    accounts: INITIAL_ACCOUNTS,
    currentUser: null,
  };
}

export function PlatformProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [activeDepartmentId, setActiveDepartmentId] = useState(
    () => state.currentUser?.departmentId || 'dept-roads'
  );
  const [authModal, setAuthModal] = useState({ open: false, tab: 'login', role: 'citizen' });
  const [toasts, setToasts] = useState([]);

  const activeRole = state.currentUser?.role || null;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const addToast = useCallback((title, message, variant = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = {
      complaints: INITIAL_COMPLAINTS,
      tasks: INITIAL_TASKS,
      notifications: INITIAL_NOTIFICATIONS,
      citizenProfile: INITIAL_CITIZEN_PROFILE,
      isCitizenLoggedIn: Boolean(state.currentUser?.role === 'citizen'),
      accounts: INITIAL_ACCOUNTS,
      currentUser: state.currentUser,
    };
    setState(fresh);
    addToast('Demo Data Reset', 'All complaints, tasks, referrals, and timelines have been restored.', 'info');
  }, [state.currentUser, addToast]);

  // ==================== ROLE-BASED AUTHENTICATION ====================
  const openAuthModal = useCallback((tab = 'login', role = 'citizen') => {
    setAuthModal({ open: true, tab, role });
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModal((prev) => ({ ...prev, open: false }));
  }, []);

  const applyAuthenticatedSession = useCallback(
    (account) => {
      setState((prev) => ({
        ...prev,
        currentUser: account,
        isCitizenLoggedIn: account.role === 'citizen',
        citizenProfile:
          account.role === 'citizen'
            ? { ...prev.citizenProfile, name: account.name, email: account.email }
            : prev.citizenProfile,
      }));
      if (account.role === 'department' && account.departmentId) {
        setActiveDepartmentId(account.departmentId);
      }
      setAuthModal((prev) => ({ ...prev, open: false }));
      addToast('Signed In', `Authenticated as ${account.name} (${account.badgeTitle}).`, 'success');
    },
    [addToast]
  );

  const loginAccount = useCallback(
    ({ email, password, role }) => {
      const normalized = email.trim().toLowerCase();
      const match = state.accounts.find(
        (a) => a.email.toLowerCase() === normalized && a.role === role
      );
      if (!match) {
        return { ok: false, error: 'No account found for that email and selected role.' };
      }
      if (password && match.password !== password) {
        return { ok: false, error: 'Incorrect password. Demo accounts use "demo123".' };
      }
      applyAuthenticatedSession(match);
      return { ok: true };
    },
    [state.accounts, applyAuthenticatedSession]
  );

  const signupAccount = useCallback(
    ({ name, email, password, role, departmentId }) => {
      const normalized = email.trim().toLowerCase();
      if (state.accounts.some((a) => a.email.toLowerCase() === normalized && a.role === role)) {
        return { ok: false, error: 'An account with this email already exists for that role.' };
      }
      const roleLabels = {
        citizen: 'Verified Citizen',
        review: 'Admin / Review Officer',
        department: `Department Staff (${getDepartmentById(departmentId).code})`,
        coordination: 'Coordination Officer',
      };
      const newAccount = {
        id: `acc-${Date.now()}`,
        name: name.trim(),
        email: email.trim(),
        password: password || 'demo123',
        role,
        departmentId: role === 'department' ? departmentId : undefined,
        badgeTitle: roleLabels[role],
        staffId: role !== 'citizen' ? `ID-${Math.floor(100 + Math.random() * 899)}` : undefined,
      };
      setState((prev) => ({
        ...prev,
        accounts: [newAccount, ...prev.accounts],
      }));
      applyAuthenticatedSession(newAccount);
      return { ok: true };
    },
    [state.accounts, applyAuthenticatedSession]
  );

  const logoutAccount = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentUser: null,
      isCitizenLoggedIn: false,
    }));
    addToast('Signed Out', 'You have signed out. Please sign in to access a role portal.', 'info');
  }, [addToast]);

  const requestRoleChange = useCallback(
    (targetRole) => {
      if (state.currentUser?.role === targetRole) return;
      setAuthModal({ open: true, tab: 'login', role: targetRole });
    },
    [state.currentUser]
  );

  // ==================== CITIZEN ACTIONS ====================
  const submitComplaint = useCallback(
    ({ description, location, coords, category, photos }) => {
      const now = new Date().toISOString();
      const nextNum = 149 + Math.max(0, state.complaints.length - INITIAL_COMPLAINTS.length);
      const id = `CMP-2026-0${nextNum}`;
      const aiDraft = generateAiDraftFromText(description, state.complaints);

      const newComplaint = {
        id,
        citizenId: state.citizenProfile.id,
        citizenName: state.citizenProfile.name,
        category: category || 'General Civic Issue',
        description,
        location,
        coords: coords || { x: 50, y: 50 },
        locationClarity: location.length > 14 ? 'Clear — Address / map pin provided' : 'Needs verification',
        missingInfo: photos && photos.length > 0 ? [] : ['Optional photograph not attached'],
        submittedAt: now,
        updatedAt: now,
        status: 'New',
        priority: 'Medium',
        photos: photos || [],
        possibleDuplicates: aiDraft.possibleDuplicates,
        screening: {
          checklist: {
            descriptionClear: description.trim().length > 20,
            locationVerified: location.trim().length > 8,
            duplicateChecked: false,
            inJurisdiction: true,
          },
          officerNotes: '',
          decision: null,
          decisionReason: '',
        },
        aiAnalysis: {
          generatedAt: aiDraft.generatedAt,
          issues: aiDraft.issues,
          suggestedAuthorities: aiDraft.suggestedAuthorities,
        },
        selectedAuthorities: [],
        clarifications: [],
        history: [
          {
            id: `evt-${Date.now()}-1`,
            timestamp: now,
            actorType: 'citizen',
            actorName: state.citizenProfile.name,
            title: 'Complaint Submitted',
            detail: `Submitted complaint at "${location}".`,
          },
          {
            id: `evt-${Date.now()}-2`,
            timestamp: now,
            actorType: 'ai',
            actorName: 'AI Routing Assistant',
            title: 'Preliminary AI Issue & Authority Draft Ready',
            detail: `Identified ${aiDraft.issues.length} issue(s) and suggested ${aiDraft.suggestedAuthorities.length} authority option(s) for officer review.`,
          },
        ],
      };

      const newNotification = {
        id: `not-${Date.now()}`,
        complaintId: id,
        category: 'status_update',
        title: `Complaint ${id} Received`,
        message: 'Your complaint has been logged and queued for Review Officer preliminary screening.',
        timestamp: now,
        read: false,
      };

      setState((prev) => ({
        ...prev,
        complaints: [newComplaint, ...prev.complaints],
        notifications: [newNotification, ...prev.notifications],
      }));

      addToast('Complaint Submitted', `Tracking ID ${id} created and sent to Review Officer queue.`, 'success');
      return newComplaint;
    },
    [state.complaints, state.citizenProfile, addToast]
  );

  const submitClarificationResponse = useCallback(
    (complaintId, { message, photo }) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) => {
          if (c.id !== complaintId) return c;
          const nextClarifications = [
            ...c.clarifications,
            {
              id: `clr-${Date.now()}`,
              timestamp: now,
              senderRole: 'citizen',
              senderName: prev.citizenProfile.name,
              reason: 'Citizen Clarification Reply',
              message,
              attachments: photo ? [photo] : [],
            },
          ];
          return {
            ...c,
            updatedAt: now,
            photos: photo ? [...c.photos, photo] : c.photos,
            clarifications: nextClarifications,
            history: [
              ...c.history,
              {
                id: `evt-${Date.now()}`,
                timestamp: now,
                actorType: 'citizen',
                actorName: prev.citizenProfile.name,
                title: 'Citizen Provided Clarification',
                detail: message,
              },
            ],
          };
        }),
      }));
      addToast('Clarification Sent', `Your response for ${complaintId} has been sent to the Review Officer.`, 'success');
    },
    [addToast]
  );

  const markNotificationRead = useCallback((notificationId) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    addToast('Notifications Cleared', 'All notifications marked as read.', 'info');
  }, [addToast]);

  const updateCitizenProfile = useCallback(
    (updates) => {
      setState((prev) => ({
        ...prev,
        citizenProfile: { ...prev.citizenProfile, ...updates },
      }));
      addToast('Profile Saved', 'Your account details and notification preferences were updated.', 'success');
    },
    [addToast]
  );

  const toggleCitizenLogin = useCallback(
    (loggedIn) => {
      setState((prev) => ({ ...prev, isCitizenLoggedIn: loggedIn }));
      addToast(
        loggedIn ? 'Signed In' : 'Signed Out',
        loggedIn ? `Welcome back, ${state.citizenProfile.name}.` : 'You have signed out of the Citizen Portal.',
        'info'
      );
    },
    [state.citizenProfile.name, addToast]
  );

  // ==================== REVIEW OFFICER ACTIONS ====================
  const updateScreening = useCallback((complaintId, checklist, officerNotes) => {
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === complaintId
          ? {
              ...c,
              screening: {
                ...c.screening,
                checklist,
                officerNotes,
              },
            }
          : c
      ),
    }));
  }, []);

  const acceptScreening = useCallback(
    (complaintId, notes, priority) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) => {
          if (c.id !== complaintId) return c;
          return {
            ...c,
            status: 'Awaiting AI Review',
            priority: priority || c.priority,
            updatedAt: now,
            screening: {
              ...c.screening,
              officerNotes: notes ?? c.screening.officerNotes,
              decision: 'accepted',
              decisionReason: 'Passed preliminary screening checklist.',
            },
            history: [
              ...c.history,
              {
                id: `evt-${Date.now()}`,
                timestamp: now,
                actorType: 'officer',
                actorName: 'Officer Tariq Mahmood',
                title: 'Preliminary Screening Approved',
                detail: notes || 'Complaint accepted for AI Analysis & Authority Verification.',
              },
            ],
          };
        }),
        notifications: [
          {
            id: `not-${Date.now()}`,
            complaintId,
            category: 'status_update',
            title: 'Complaint Passed Review Screening',
            message: `${complaintId} passed initial screening and is undergoing authority assessment.`,
            timestamp: now,
            read: false,
          },
          ...prev.notifications,
        ],
      }));
      addToast('Screening Approved', `${complaintId} moved to AI Analysis & Responsibility Assessment.`, 'success');
    },
    [addToast]
  );

  const requestClarification = useCallback(
    (complaintId, { reason, message }) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) => {
          if (c.id !== complaintId) return c;
          return {
            ...c,
            status: 'Clarification Requested',
            updatedAt: now,
            screening: {
              ...c.screening,
              decision: 'clarification',
              decisionReason: reason,
            },
            clarifications: [
              ...c.clarifications,
              {
                id: `clr-${Date.now()}`,
                timestamp: now,
                senderRole: 'officer',
                senderName: 'Officer Tariq Mahmood',
                reason,
                message,
                attachments: [],
              },
            ],
            history: [
              ...c.history,
              {
                id: `evt-${Date.now()}`,
                timestamp: now,
                actorType: 'officer',
                actorName: 'Officer Tariq Mahmood',
                title: 'Clarification Requested from Citizen',
                detail: `${reason} — "${message}"`,
              },
            ],
          };
        }),
        notifications: [
          {
            id: `not-${Date.now()}`,
            complaintId,
            category: 'action_required',
            title: 'Additional Information Requested',
            message: `Review Officer requested clarification on ${complaintId}: ${reason}`,
            timestamp: now,
            read: false,
          },
          ...prev.notifications,
        ],
      }));
      addToast('Clarification Request Sent', `Citizen notified to provide missing details for ${complaintId}.`, 'warning');
    },
    [addToast]
  );

  const resumeFromClarification = useCallback(
    (complaintId) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) =>
          c.id === complaintId
            ? {
                ...c,
                status: 'Awaiting AI Review',
                updatedAt: now,
                history: [
                  ...c.history,
                  {
                    id: `evt-${Date.now()}`,
                    timestamp: now,
                    actorType: 'officer',
                    actorName: 'Officer Tariq Mahmood',
                    title: 'Review Resumed After Clarification',
                    detail: 'Clarification reviewed; complaint returned to AI Analysis & Authority Assessment.',
                  },
                ],
              }
            : c
        ),
      }));
      addToast('Review Resumed', `${complaintId} moved back to AI Analysis & Authority Assessment.`, 'success');
    },
    [addToast]
  );

  const markComplaintDuplicate = useCallback(
    (complaintId, duplicateOfId, reason) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) =>
          c.id === complaintId
            ? {
                ...c,
                status: 'Duplicate',
                updatedAt: now,
                screening: {
                  ...c.screening,
                  decision: 'duplicate',
                  decisionReason: `Marked duplicate of ${duplicateOfId}: ${reason}`,
                },
                history: [
                  ...c.history,
                  {
                    id: `evt-${Date.now()}`,
                    timestamp: now,
                    actorType: 'officer',
                    actorName: 'Officer Tariq Mahmood',
                    title: `Marked as Duplicate of ${duplicateOfId}`,
                    detail: reason,
                  },
                ],
              }
            : c
        ),
        notifications: [
          {
            id: `not-${Date.now()}`,
            complaintId,
            category: 'status_update',
            title: `Complaint Linked to Existing Case ${duplicateOfId}`,
            message: `${complaintId} was marked as a duplicate of ${duplicateOfId}. Reason: ${reason}`,
            timestamp: now,
            read: false,
          },
          ...prev.notifications,
        ],
      }));
      addToast('Marked as Duplicate', `${complaintId} linked to ${duplicateOfId}.`, 'info');
    },
    [addToast]
  );

  const rejectComplaint = useCallback(
    (complaintId, reason) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) =>
          c.id === complaintId
            ? {
                ...c,
                status: 'Rejected',
                updatedAt: now,
                screening: {
                  ...c.screening,
                  decision: 'rejected',
                  decisionReason: reason,
                },
                history: [
                  ...c.history,
                  {
                    id: `evt-${Date.now()}`,
                    timestamp: now,
                    actorType: 'officer',
                    actorName: 'Officer Tariq Mahmood',
                    title: 'Complaint Rejected',
                    detail: `Recorded reason: ${reason}`,
                  },
                ],
              }
            : c
        ),
        notifications: [
          {
            id: `not-${Date.now()}`,
            complaintId,
            category: 'status_update',
            title: `Complaint ${complaintId} Closed / Rejected`,
            message: `Reason recorded by Review Officer: ${reason}`,
            timestamp: now,
            read: false,
          },
          ...prev.notifications,
        ],
      }));
      addToast('Complaint Rejected', `${complaintId} rejected with recorded reason.`, 'warning');
    },
    [addToast]
  );

  const updateAiIssues = useCallback(
    (complaintId, updatedIssues, logDetail) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) =>
          c.id === complaintId
            ? {
                ...c,
                updatedAt: now,
                aiAnalysis: {
                  ...c.aiAnalysis,
                  issues: updatedIssues,
                },
                history: [
                  ...c.history,
                  {
                    id: `evt-${Date.now()}`,
                    timestamp: now,
                    actorType: 'officer',
                    actorName: 'Officer Tariq Mahmood',
                    title: 'Officer Modified Identified Issues',
                    detail: logDetail,
                  },
                ],
              }
            : c
        ),
      }));
      addToast('Issues Updated', 'Officer edits to identified issues saved.', 'success');
    },
    [addToast]
  );

  const decideSuggestedAuthority = useCallback(
    (complaintId, suggestionId, decision, officerReason = '') => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) => {
          if (c.id !== complaintId) return c;
          const targetSug = c.aiAnalysis.suggestedAuthorities.find((s) => s.id === suggestionId);
          const deptName = targetSug ? getDepartmentById(targetSug.departmentId).name : 'Authority';
          const updatedSugs = c.aiAnalysis.suggestedAuthorities.map((s) =>
            s.id === suggestionId ? { ...s, decision, officerReason } : s
          );
          return {
            ...c,
            updatedAt: now,
            aiAnalysis: {
              ...c.aiAnalysis,
              suggestedAuthorities: updatedSugs,
            },
            history: [
              ...c.history,
              {
                id: `evt-${Date.now()}`,
                timestamp: now,
                actorType: 'officer',
                actorName: 'Officer Tariq Mahmood',
                title: `AI Suggestion ${decision === 'approved' ? 'Approved' : 'Removed'}: ${deptName}`,
                detail: officerReason || `Officer ${decision} AI recommendation for ${deptName}.`,
              },
            ],
          };
        }),
      }));
      addToast(
        decision === 'approved' ? 'AI Suggestion Approved' : 'AI Suggestion Removed',
        'Officer decision recorded in audit history.',
        'info'
      );
    },
    [addToast]
  );

  const addManualAuthoritySuggestion = useCallback(
    (complaintId, { issueId, departmentId, reason }) => {
      const now = new Date().toISOString();
      const dept = getDepartmentById(departmentId);
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) => {
          if (c.id !== complaintId) return c;
          const newEntry = {
            id: `sug-man-${Date.now()}`,
            issueId,
            departmentId,
            confidence: null,
            confidenceLabel: 'Officer Added',
            uncertaintyNote: 'Manually added by Complaint Review Officer.',
            rationale: reason,
            jurisdiction: dept.jurisdiction,
            documentRef: 'Officer Authority Override Record',
            clauseRef: 'Manual Assignment',
            clauseText: reason,
            decision: 'approved',
            officerReason: reason,
            isManual: true,
          };
          return {
            ...c,
            updatedAt: now,
            aiAnalysis: {
              ...c.aiAnalysis,
              suggestedAuthorities: [...c.aiAnalysis.suggestedAuthorities, newEntry],
            },
            history: [
              ...c.history,
              {
                id: `evt-${Date.now()}`,
                timestamp: now,
                actorType: 'officer',
                actorName: 'Officer Tariq Mahmood',
                title: `Manually Added Authority: ${dept.name}`,
                detail: `Recorded reason: ${reason}`,
              },
            ],
          };
        }),
      }));
      addToast('Authority Added', `${dept.name} added with recorded reason.`, 'success');
    },
    [addToast]
  );

  const confirmVerifiedAuthorities = useCallback(
    (complaintId, selectedAuthorities, officerNote) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) =>
          c.id === complaintId
            ? {
                ...c,
                status: 'Approved — Task Prep',
                updatedAt: now,
                selectedAuthorities,
                history: [
                  ...c.history,
                  {
                    id: `evt-${Date.now()}`,
                    timestamp: now,
                    actorType: 'officer',
                    actorName: 'Officer Tariq Mahmood',
                    title: 'Responsible Authorities Verified',
                    detail: `Confirmed ${selectedAuthorities.length} authority/authorities. ${officerNote || ''}`,
                  },
                ],
              }
            : c
        ),
      }));
      addToast('Authorities Confirmed', 'Proceed to prepare departmental tasks.', 'success');
    },
    [addToast]
  );

  const forwardDepartmentTasks = useCallback(
    (complaintId, draftTasks) => {
      const now = new Date().toISOString();
      const targetComplaint = state.complaints.find((c) => c.id === complaintId);
      if (!targetComplaint) return [];

      let nextTaskNum = 409 + Math.max(0, state.tasks.length - INITIAL_TASKS.length);
      const createdTasks = draftTasks.map((dt) => {
        const taskId = `TSK-${nextTaskNum++}`;
        const dept = getDepartmentById(dt.departmentId);
        return {
          id: taskId,
          complaintId,
          departmentId: dt.departmentId,
          assignedIssue: dt.assignedIssue,
          assignedResponsibility: dt.assignedResponsibility,
          officerInstructions: dt.officerInstructions || '',
          supportingRefs: dt.supportingRefs || [],
          priority: dt.priority || targetComplaint.priority || 'Medium',
          expectedTimeframe: dt.expectedTimeframe || '3 days',
          expectedCompletionDate: dt.expectedCompletionDate || '2026-12-12',
          dependencies: dt.dependencies || [],
          status: 'Awaiting Acknowledgement',
          receivedAt: now,
          acknowledgedAt: null,
          lastActivityAt: now,
          timeInCurrentStage: 'Just forwarded (0h)',
          isOverdue: false,
          overdueDays: 0,
          systemInactivityNote: null,
          recordedDelayReason: '',
          inspection: { date: '', findings: '' },
          actionsTaken: [],
          workInProgress: '',
          pendingActivities: 'Departmental acknowledgement and inspection.',
          draftUpdate: null,
          referralHistory: [],
          escalations: [],
          completionReport: null,
          activityLog: [
            {
              id: `tlog-${Date.now()}-${taskId}`,
              timestamp: now,
              actor: 'Review Officer Tariq Mahmood',
              role: 'officer',
              action: 'Task Forwarded',
              detail: `Forwarded from ${complaintId} to ${dept.name}.`,
            },
          ],
        };
      });

      const deptListStr = createdTasks
        .map((t) => `${getDepartmentById(t.departmentId).shortName} (${t.id})`)
        .join(', ');

      setState((prev) => ({
        ...prev,
        tasks: [...createdTasks, ...prev.tasks],
        complaints: prev.complaints.map((c) =>
          c.id === complaintId
            ? {
                ...c,
                status: 'In Progress',
                updatedAt: now,
                history: [
                  ...c.history,
                  {
                    id: `evt-${Date.now()}`,
                    timestamp: now,
                    actorType: 'officer',
                    actorName: 'Officer Tariq Mahmood',
                    title: `Approved & Forwarded ${createdTasks.length} Task(s)`,
                    detail: `Dispatched to: ${deptListStr}.`,
                  },
                ],
              }
            : c
        ),
        notifications: [
          {
            id: `not-${Date.now()}`,
            complaintId,
            category: 'status_update',
            title: `Tasks Assigned to ${createdTasks.length} Department(s)`,
            message: `Your complaint ${complaintId} was approved and assigned to ${deptListStr}.`,
            timestamp: now,
            read: false,
          },
          ...prev.notifications,
        ],
      }));

      addToast('Tasks Forwarded', `Dispatched ${createdTasks.length} task(s): ${deptListStr}.`, 'success');
      return createdTasks;
    },
    [state.complaints, state.tasks.length, addToast]
  );

  // ==================== DEPARTMENT ACTIONS ====================
  const acceptTask = useCallback(
    (taskId) => {
      const now = new Date().toISOString();
      const target = state.tasks.find((t) => t.id === taskId);
      if (!target) return;
      const dept = getDepartmentById(target.departmentId);

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: 'Accepted',
                acknowledgedAt: now,
                lastActivityAt: now,
                isOverdue: false,
                overdueDays: 0,
                systemInactivityNote: null,
                timeInCurrentStage: 'Accepted (Just now)',
                activityLog: [
                  ...t.activityLog,
                  {
                    id: `tlog-${Date.now()}`,
                    timestamp: now,
                    actor: `${dept.lead} (${dept.code})`,
                    role: 'department',
                    action: 'Task Accepted',
                    detail: `${dept.name} acknowledged and accepted responsibility.`,
                  },
                ],
              }
            : t
        ),
        complaints: prev.complaints.map((c) =>
          c.id === target.complaintId
            ? {
                ...c,
                updatedAt: now,
                history: [
                  ...c.history,
                  {
                    id: `evt-${Date.now()}`,
                    timestamp: now,
                    actorType: 'department',
                    actorName: dept.name,
                    title: `Task ${taskId} Accepted`,
                    detail: `${dept.name} acknowledged task and scheduled site inspection.`,
                  },
                ],
              }
            : c
        ),
        notifications: [
          {
            id: `not-${Date.now()}`,
            complaintId: target.complaintId,
            category: 'status_update',
            title: `${dept.shortName} Accepted Task ${taskId}`,
            message: `${dept.name} accepted responsibility for "${target.assignedIssue}".`,
            timestamp: now,
            read: false,
          },
          ...prev.notifications,
        ],
      }));
      addToast('Task Accepted', `${taskId} acknowledged by ${dept.shortName}.`, 'success');
    },
    [state.tasks, addToast]
  );

  const rejectTask = useCallback(
    (taskId, reason) => {
      const now = new Date().toISOString();
      const target = state.tasks.find((t) => t.id === taskId);
      if (!target) return;
      const dept = getDepartmentById(target.departmentId);

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: 'Rejected',
                lastActivityAt: now,
                recordedDelayReason: `Rejected by department: ${reason}`,
                activityLog: [
                  ...t.activityLog,
                  {
                    id: `tlog-${Date.now()}`,
                    timestamp: now,
                    actor: `${dept.lead} (${dept.code})`,
                    role: 'department',
                    action: 'Task Rejected',
                    detail: `Recorded reason: ${reason}`,
                  },
                ],
              }
            : t
        ),
        complaints: prev.complaints.map((c) =>
          c.id === target.complaintId
            ? {
                ...c,
                updatedAt: now,
                history: [
                  ...c.history,
                  {
                    id: `evt-${Date.now()}`,
                    timestamp: now,
                    actorType: 'department',
                    actorName: dept.name,
                    title: `Task ${taskId} Rejected by Department`,
                    detail: `Recorded reason: ${reason}`,
                  },
                ],
              }
            : c
        ),
        notifications: [
          {
            id: `not-${Date.now()}`,
            complaintId: target.complaintId,
            category: 'status_update',
            title: `${dept.shortName} Rejected Task ${taskId}`,
            message: `${dept.name} rejected ${taskId}. Reason: ${reason}`,
            timestamp: now,
            read: false,
          },
          ...prev.notifications,
        ],
      }));
      addToast('Task Rejected', `${taskId} marked as rejected with recorded reason.`, 'warning');
    },
    [state.tasks, addToast]
  );

  const departmentRequestClarification = useCallback(
    (taskId, question) => {
      const now = new Date().toISOString();
      const target = state.tasks.find((t) => t.id === taskId);
      if (!target) return;
      const dept = getDepartmentById(target.departmentId);

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: 'Awaiting Clarification',
                lastActivityAt: now,
                timeInCurrentStage: 'Awaiting Clarification',
                activityLog: [
                  ...t.activityLog,
                  {
                    id: `tlog-${Date.now()}`,
                    timestamp: now,
                    actor: `${dept.lead} (${dept.code})`,
                    role: 'department',
                    action: 'Clarification Requested',
                    detail: question,
                  },
                ],
              }
            : t
        ),
        complaints: prev.complaints.map((c) =>
          c.id === target.complaintId
            ? {
                ...c,
                updatedAt: now,
                history: [
                  ...c.history,
                  {
                    id: `evt-${Date.now()}`,
                    timestamp: now,
                    actorType: 'department',
                    actorName: dept.name,
                    title: `Department Requested Clarification (${taskId})`,
                    detail: question,
                  },
                ],
              }
            : c
        ),
      }));
      addToast('Clarification Requested', `Question logged on ${taskId}.`, 'info');
    },
    [state.tasks, addToast]
  );

  const referTask = useCallback(
    (taskId, { toDepartmentId, reason, evidence }) => {
      const now = new Date().toISOString();
      const target = state.tasks.find((t) => t.id === taskId);
      if (!target) return;
      const fromDept = getDepartmentById(target.departmentId);
      const toDept = getDepartmentById(toDepartmentId);

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const nextReferrals = [
            ...t.referralHistory,
            {
              id: `ref-${Date.now()}`,
              timestamp: now,
              fromDepartmentId: t.departmentId,
              toDepartmentId,
              reason,
              evidence: evidence || 'Departmental assessment note',
              status: 'Awaiting receiving department decision',
              response: '',
            },
          ];
          return {
            ...t,
            departmentId: toDepartmentId,
            status: 'Referred',
            lastActivityAt: now,
            timeInCurrentStage: `Referred to ${toDept.shortName}`,
            referralHistory: nextReferrals,
            activityLog: [
              ...t.activityLog,
              {
                id: `tlog-${Date.now()}`,
                timestamp: now,
                actor: `${fromDept.lead} (${fromDept.code})`,
                role: 'department',
                action: `Referred to ${toDept.shortName}`,
                detail: `Reason: ${reason}`,
              },
            ],
          };
        }),
        complaints: prev.complaints.map((c) =>
          c.id === target.complaintId
            ? {
                ...c,
                updatedAt: now,
                history: [
                  ...c.history,
                  {
                    id: `evt-${Date.now()}`,
                    timestamp: now,
                    actorType: 'department',
                    actorName: fromDept.name,
                    title: `Task ${taskId} Referred to ${toDept.name}`,
                    detail: `Reason: ${reason}`,
                  },
                ],
              }
            : c
        ),
        notifications: [
          {
            id: `not-${Date.now()}`,
            complaintId: target.complaintId,
            category: 'status_update',
            title: `Task ${taskId} Referred to ${toDept.shortName}`,
            message: `${fromDept.name} referred ${taskId} to ${toDept.name}. Reason: ${reason}`,
            timestamp: now,
            read: false,
          },
          ...prev.notifications,
        ],
      }));
      addToast('Task Referred', `${taskId} transferred to ${toDept.name} with recorded reason.`, 'warning');
    },
    [state.tasks, addToast]
  );

  const saveTaskDraft = useCallback(
    (taskId, draftUpdate) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, draftUpdate } : t)),
      }));
      addToast('Draft Saved', `Incomplete progress update saved for ${taskId}. You can return anytime.`, 'info');
    },
    [addToast]
  );

  const publishTaskProgress = useCallback(
    (taskId, payload) => {
      const now = new Date().toISOString();
      const target = state.tasks.find((t) => t.id === taskId);
      if (!target) return;
      const dept = getDepartmentById(target.departmentId);
      const hasDelay = Boolean(payload.delayReason && payload.delayReason.trim());

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const nextActions =
            payload.newAction && payload.newAction.trim()
              ? [...t.actionsTaken, payload.newAction.trim()]
              : t.actionsTaken;
          return {
            ...t,
            status: hasDelay ? 'Delayed' : 'In Progress',
            lastActivityAt: now,
            timeInCurrentStage: hasDelay ? 'Delayed — Reason Recorded' : 'In Progress (Updated today)',
            inspection: {
              date: payload.inspectionDate || t.inspection.date,
              findings: payload.inspectionFindings || t.inspection.findings,
            },
            actionsTaken: nextActions,
            workInProgress: payload.workInProgress ?? t.workInProgress,
            pendingActivities: payload.pendingActivities ?? t.pendingActivities,
            expectedCompletionDate: payload.expectedCompletionDate || t.expectedCompletionDate,
            recordedDelayReason: payload.delayReason ?? t.recordedDelayReason,
            draftUpdate: null,
            activityLog: [
              ...t.activityLog,
              {
                id: `tlog-${Date.now()}`,
                timestamp: now,
                actor: `${dept.lead} (${dept.code})`,
                role: 'department',
                action: hasDelay ? 'Progress & Delay Reason Updated' : 'Progress Update Recorded',
                detail: payload.newAction || payload.workInProgress || payload.delayReason || 'Updated task progress.',
              },
            ],
          };
        }),
        complaints: prev.complaints.map((c) =>
          c.id === target.complaintId
            ? {
                ...c,
                updatedAt: now,
                history: [
                  ...c.history,
                  {
                    id: `evt-${Date.now()}`,
                    timestamp: now,
                    actorType: 'department',
                    actorName: dept.name,
                    title: hasDelay ? `Delay Recorded on ${taskId}` : `Work Progress Updated (${taskId})`,
                    detail: hasDelay
                      ? `Recorded delay: ${payload.delayReason}`
                      : payload.newAction || payload.workInProgress || 'Inspection and work update published.',
                  },
                ],
              }
            : c
        ),
      }));
      addToast('Progress Published', `Update saved and visible in Citizen Tracking & Coordination Monitor.`, 'success');
    },
    [state.tasks, addToast]
  );

  const submitTaskCompletion = useCallback(
    (taskId, report) => {
      const now = new Date().toISOString();
      const target = state.tasks.find((t) => t.id === taskId);
      if (!target) return;
      const dept = getDepartmentById(target.departmentId);

      setState((prev) => {
        const nextTasks = prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: 'Completed',
                lastActivityAt: now,
                isOverdue: false,
                overdueDays: 0,
                systemInactivityNote: null,
                timeInCurrentStage: 'Completed',
                pendingActivities: report.remainingWork || 'None',
                draftUpdate: null,
                completionReport: {
                  ...report,
                  submittedAt: now,
                  submittedBy: `${dept.lead} (${dept.code})`,
                },
                activityLog: [
                  ...t.activityLog,
                  {
                    id: `tlog-${Date.now()}`,
                    timestamp: now,
                    actor: `${dept.lead} (${dept.code})`,
                    role: 'department',
                    action: 'Completion Report Submitted',
                    detail: report.summary,
                  },
                ],
              }
            : t
        );

        const siblingTasks = nextTasks.filter((t) => t.complaintId === target.complaintId);
        const allDone = siblingTasks.length > 0 && siblingTasks.every((t) => t.status === 'Completed');

        const nextNotifications = [
          {
            id: `not-${Date.now()}`,
            complaintId: target.complaintId,
            category: allDone ? 'resolution' : 'status_update',
            title: allDone ? `Complaint ${target.complaintId} Resolved` : `${dept.shortName} Completed ${taskId}`,
            message: allDone
              ? `All departmental tasks for ${target.complaintId} are complete: ${report.summary}`
              : `${dept.name} submitted completion report for ${taskId}: ${report.summary}`,
            timestamp: now,
            read: false,
          },
          ...prev.notifications,
        ];

        return {
          ...prev,
          tasks: nextTasks,
          notifications: nextNotifications,
          complaints: prev.complaints.map((c) => {
            if (c.id !== target.complaintId) return c;
            return {
              ...c,
              status: allDone ? 'Completed' : c.status,
              updatedAt: now,
              resolutionSummary: allDone
                ? siblingTasks
                    .map((st) => `${getDepartmentById(st.departmentId).name}: ${st.completionReport?.summary || 'Completed'}`)
                    .join(' | ')
                : c.resolutionSummary,
              history: [
                ...c.history,
                {
                  id: `evt-${Date.now()}`,
                  timestamp: now,
                  actorType: 'department',
                  actorName: dept.name,
                  title: allDone ? `Task ${taskId} Completed — Complaint Resolved` : `Task ${taskId} Completed`,
                  detail: report.summary,
                },
              ],
            };
          }),
        };
      });
      addToast('Task Marked Completed', `Completion report submitted for ${taskId}.`, 'success');
    },
    [state.tasks, addToast]
  );

  // ==================== COORDINATION OFFICER ACTIONS ====================
  const sendFollowUpOrEscalation = useCallback(
    (taskId, { type, reason }) => {
      const now = new Date().toISOString();
      const target = state.tasks.find((t) => t.id === taskId);
      if (!target) return;
      const isEscalation = type === 'escalation';

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                escalations: [
                  ...t.escalations,
                  {
                    id: `esc-${Date.now()}`,
                    type,
                    timestamp: now,
                    issuedBy: 'Coordination Officer Ayesha Noor',
                    reason,
                    response: '',
                  },
                ],
                activityLog: [
                  ...t.activityLog,
                  {
                    id: `tlog-${Date.now()}`,
                    timestamp: now,
                    actor: 'Coordination Officer Ayesha Noor',
                    role: 'coordination',
                    action: isEscalation ? 'FORMAL ESCALATION ISSUED' : 'Ordinary Reminder Sent',
                    detail: reason,
                  },
                ],
              }
            : t
        ),
        complaints: prev.complaints.map((c) =>
          c.id === target.complaintId
            ? {
                ...c,
                updatedAt: now,
                history: [
                  ...c.history,
                  {
                    id: `evt-${Date.now()}`,
                    timestamp: now,
                    actorType: 'coordination',
                    actorName: 'Coordination Officer Ayesha Noor',
                    title: isEscalation ? `Formal Escalation on ${taskId}` : `Follow-up Reminder on ${taskId}`,
                    detail: reason,
                  },
                ],
              }
            : c
        ),
      }));

      addToast(
        isEscalation ? 'Formal Escalation Recorded' : 'Reminder Sent',
        `${isEscalation ? 'Formal escalation' : 'Follow-up reminder'} logged on ${taskId}.`,
        isEscalation ? 'warning' : 'info'
      );
    },
    [state.tasks, addToast]
  );

  const addCoordinationNote = useCallback(
    (complaintId, taskId, note) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        tasks: taskId
          ? prev.tasks.map((t) =>
              t.id === taskId
                ? {
                    ...t,
                    activityLog: [
                      ...t.activityLog,
                      {
                        id: `tlog-${Date.now()}`,
                        timestamp: now,
                        actor: 'Coordination Officer Ayesha Noor',
                        role: 'coordination',
                        action: 'Coordination Note',
                        detail: note,
                      },
                    ],
                  }
                : t
            )
          : prev.tasks,
        complaints: prev.complaints.map((c) =>
          c.id === complaintId
            ? {
                ...c,
                updatedAt: now,
                history: [
                  ...c.history,
                  {
                    id: `evt-${Date.now()}`,
                    timestamp: now,
                    actorType: 'coordination',
                    actorName: 'Coordination Officer Ayesha Noor',
                    title: taskId ? `Coordination Note (${taskId})` : 'Interdepartmental Coordination Note',
                    detail: note,
                  },
                ],
              }
            : c
        ),
      }));
      addToast('Coordination Note Saved', 'Note recorded in coordination timeline.', 'success');
    },
    [addToast]
  );

  const resolveReferralDispute = useCallback(
    (taskId, { assignedDepartmentId, note }) => {
      const now = new Date().toISOString();
      const target = state.tasks.find((t) => t.id === taskId);
      if (!target) return;
      const dept = getDepartmentById(assignedDepartmentId);

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                departmentId: assignedDepartmentId,
                status: 'Awaiting Acknowledgement',
                lastActivityAt: now,
                timeInCurrentStage: `Assigned by Coordination (${dept.shortName})`,
                activityLog: [
                  ...t.activityLog,
                  {
                    id: `tlog-${Date.now()}`,
                    timestamp: now,
                    actor: 'Coordination Officer Ayesha Noor',
                    role: 'coordination',
                    action: `Dispute Directed to ${dept.shortName}`,
                    detail: note,
                  },
                ],
              }
            : t
        ),
        complaints: prev.complaints.map((c) =>
          c.id === target.complaintId
            ? {
                ...c,
                updatedAt: now,
                history: [
                  ...c.history,
                  {
                    id: `evt-${Date.now()}`,
                    timestamp: now,
                    actorType: 'coordination',
                    actorName: 'Coordination Officer Ayesha Noor',
                    title: `Referral Dispute Assigned to ${dept.name}`,
                    detail: note,
                  },
                ],
              }
            : c
        ),
      }));
      addToast('Dispute Directed', `${taskId} assigned to ${dept.name} for acknowledgement.`, 'success');
    },
    [state.tasks, addToast]
  );

  const toggleDependencyType = useCallback(
    (taskId, depIndex) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const nextDeps = t.dependencies.map((d, idx) =>
            idx === depIndex ? { ...d, type: d.type === 'confirmed' ? 'proposed' : 'confirmed' } : d
          );
          return { ...t, dependencies: nextDeps };
        }),
      }));
      addToast('Dependency Status Updated', 'Updated dependency verification tag (Confirmed vs Proposed).', 'info');
    },
    [addToast]
  );

  const value = {
    complaints: state.complaints,
    tasks: state.tasks,
    notifications: state.notifications,
    citizenProfile: state.citizenProfile,
    isCitizenLoggedIn: state.isCitizenLoggedIn,
    accounts: state.accounts,
    currentUser: state.currentUser,
    authModal,
    openAuthModal,
    closeAuthModal,
    loginAccount,
    signupAccount,
    quickLoginAccount: applyAuthenticatedSession,
    logoutAccount,
    requestRoleChange,
    activeRole,
    activeDepartmentId,
    setActiveDepartmentId,
    toasts,
    addToast,
    dismissToast,
    resetDemoData,
    // Citizen
    submitComplaint,
    submitClarificationResponse,
    markNotificationRead,
    markAllNotificationsRead,
    updateCitizenProfile,
    toggleCitizenLogin,
    // Review Officer
    updateScreening,
    acceptScreening,
    requestClarification,
    resumeFromClarification,
    markComplaintDuplicate,
    rejectComplaint,
    updateAiIssues,
    decideSuggestedAuthority,
    addManualAuthoritySuggestion,
    confirmVerifiedAuthorities,
    forwardDepartmentTasks,
    // Department
    acceptTask,
    rejectTask,
    departmentRequestClarification,
    referTask,
    saveTaskDraft,
    publishTaskProgress,
    submitTaskCompletion,
    // Coordination Officer
    sendFollowUpOrEscalation,
    addCoordinationNote,
    resolveReferralDispute,
    toggleDependencyType,
  };

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}
