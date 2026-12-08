import { useState } from 'react';
import { usePlatform } from '../../context/usePlatform';
import {
  IconBell,
  IconFileText,
  IconHome,
  IconPlusCircle,
  IconShield,
  IconUser,
} from '../../components/Icons';
import { CitizenHome } from './CitizenHome';
import { SubmitComplaint } from './SubmitComplaint';
import { MyComplaints } from './MyComplaints';
import { ComplaintTracking } from './ComplaintTracking';
import { CitizenNotifications } from './CitizenNotifications';
import { CitizenProfile } from './CitizenProfile';

export function CitizenLayout() {
  const {
    notifications,
    citizenProfile,
    isCitizenLoggedIn,
    currentUser,
    openAuthModal,
  } = usePlatform();

  const [page, setPage] = useState('home'); // 'home' | 'submit' | 'complaints' | 'tracking' | 'notifications' | 'profile'
  const [selectedComplaintId, setSelectedComplaintId] = useState('CMP-2026-0142');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const openComplaint = (id) => {
    setSelectedComplaintId(id);
    setPage('tracking');
  };

  return (
    <div className="citizen-shell">
      <header className="citizen-header">
        <div className="citizen-header-inner">
          <div className="portal-logo" style={{ cursor: 'pointer' }} onClick={() => setPage('home')}>
            <span className="portal-logo-icon">
              <IconShield size={20} />
            </span>
            <div>
              <div>CivicRoute Citizen Portal</div>
              <div className="text-xs text-muted" style={{ fontWeight: 500 }}>
                Transparent Complaint Routing &amp; Delay Visibility
              </div>
            </div>
          </div>

          <nav className="citizen-nav" aria-label="Citizen portal navigation">
            <button
              type="button"
              className={`citizen-nav-link ${page === 'home' ? 'active' : ''}`}
              onClick={() => setPage('home')}
            >
              <IconHome size={16} />
              <span>Home</span>
            </button>
            <button
              type="button"
              className={`citizen-nav-link ${page === 'submit' ? 'active' : ''}`}
              onClick={() => setPage('submit')}
            >
              <IconPlusCircle size={16} />
              <span>Report a Complaint</span>
            </button>
            <button
              type="button"
              className={`citizen-nav-link ${page === 'complaints' || page === 'tracking' ? 'active' : ''}`}
              onClick={() => setPage('complaints')}
            >
              <IconFileText size={16} />
              <span>My Complaints</span>
            </button>
            <button
              type="button"
              className={`citizen-nav-link ${page === 'notifications' ? 'active' : ''}`}
              onClick={() => setPage('notifications')}
            >
              <IconBell size={16} />
              <span>Notifications</span>
              {unreadCount > 0 && (
                <span
                  style={{
                    background: 'var(--danger)',
                    color: '#fff',
                    borderRadius: 999,
                    padding: '1px 7px',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {isCitizenLoggedIn || currentUser?.role === 'citizen' ? (
              <button
                type="button"
                className={`citizen-nav-link ${page === 'profile' ? 'active' : ''}`}
                onClick={() => setPage('profile')}
              >
                <IconUser size={16} />
                <span>{(currentUser?.role === 'citizen' ? currentUser.name : citizenProfile.name).split(' ')[0]}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2" style={{ marginLeft: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => openAuthModal('login', 'citizen')}
                >
                  Login
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => openAuthModal('signup', 'citizen')}
                >
                  Sign Up
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="citizen-main">
        {page === 'home' && (
          <CitizenHome
            onNavigate={setPage}
            onOpenComplaint={openComplaint}
          />
        )}
        {page === 'submit' && (
          <SubmitComplaint onSuccessTrack={openComplaint} onCancel={() => setPage('home')} />
        )}
        {page === 'complaints' && (
          <MyComplaints onOpenComplaint={openComplaint} onNewComplaint={() => setPage('submit')} />
        )}
        {page === 'tracking' && (
          <ComplaintTracking
            complaintId={selectedComplaintId}
            onBack={() => setPage('complaints')}
          />
        )}
        {page === 'notifications' && <CitizenNotifications onOpenComplaint={openComplaint} />}
        {page === 'profile' && <CitizenProfile onLoggedOut={() => setPage('home')} />}
      </main>
    </div>
  );
}
