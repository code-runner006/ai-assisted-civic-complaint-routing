import { usePlatform } from '../context/usePlatform';
import {
  IconBuilding,
  IconClipboardCheck,
  IconGitMerge,
  IconLogOut,
  IconRefresh,
  IconShield,
  IconUser,
} from './Icons';

const ROLES = [
  { id: 'citizen', label: '1. Citizen', Icon: IconUser },
  { id: 'review', label: '2. Admin / Review', Icon: IconClipboardCheck },
  { id: 'department', label: '3. Department', Icon: IconBuilding },
  { id: 'coordination', label: '4. Coordination', Icon: IconGitMerge },
];

export function RoleSwitcherBar() {
  const {
    activeRole,
    requestRoleChange,
    resetDemoData,
    complaints,
    tasks,
    currentUser,
    openAuthModal,
    logoutAccount,
  } = usePlatform();

  if (!currentUser) return null;

  const newReviewCount = complaints.filter(
    (c) => c.status === 'New' || c.status === 'Awaiting AI Review'
  ).length;
  const overdueTaskCount = tasks.filter(
    (t) => (t.isOverdue || t.status === 'Referred' || t.status === 'Delayed') && t.status !== 'Completed'
  ).length;

  return (
    <div className="proto-switcher-bar" role="navigation" aria-label="Role access bar">
      <div className="proto-switcher-brand">
        <IconShield size={19} style={{ color: '#D6BE82' }} />
        <strong style={{ color: '#F6F1E7', fontSize: 15 }}>CivicRoute</strong>
        <span className="proto-pill-tag">{currentUser.badgeTitle}</span>
      </div>

      <div className="proto-role-tabs">
        {ROLES.map(({ id, label, Icon }) => {
          const isActive = activeRole === id;
          return (
            <button
              key={id}
              type="button"
              className={`proto-role-btn ${isActive ? 'active' : ''}`}
              onClick={() => requestRoleChange(id)}
              title={
                isActive
                  ? `Active workspace: ${label}`
                  : `Sign in to switch to ${label}`
              }
              style={{ opacity: isActive ? 1 : 0.65 }}
            >
              <Icon size={15} />
              <span>{label}</span>
              {id === 'review' && newReviewCount > 0 && (
                <span
                  style={{
                    background: isActive ? 'rgba(34,26,14,0.18)' : 'rgba(214,190,130,0.22)',
                    color: isActive ? '#1a2219' : '#F6F1E7',
                    borderRadius: 999,
                    padding: '0 7px',
                    fontSize: 12,
                  }}
                >
                  {newReviewCount}
                </span>
              )}
              {id === 'coordination' && overdueTaskCount > 0 && (
                <span
                  style={{
                    background: isActive ? 'rgba(34,26,14,0.2)' : 'rgba(239,68,68,0.32)',
                    color: isActive ? '#1a2219' : '#fecaca',
                    borderRadius: 999,
                    padding: '0 7px',
                    fontSize: 12,
                  }}
                >
                  {overdueTaskCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="proto-actions">
        <button
          type="button"
          className="proto-auth-btn"
          onClick={() => openAuthModal('login', activeRole)}
          title="Switch role or create account"
        >
          <IconUser size={14} />
          <span>{currentUser.name}</span>
        </button>

        <button
          type="button"
          className="proto-reset-btn"
          onClick={logoutAccount}
          title="Sign out"
        >
          <IconLogOut size={14} />
          <span>Sign Out</span>
        </button>

        <button type="button" className="proto-reset-btn" onClick={resetDemoData} title="Restore initial sample dataset">
          <IconRefresh size={14} />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
