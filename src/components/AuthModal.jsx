import { useState } from 'react';
import { DEPARTMENTS } from '../data/seedData';
import { usePlatform } from '../context/usePlatform';
import { Modal } from './Modal';
import {
  IconAlertTriangle,
  IconBuilding,
  IconClipboardCheck,
  IconGitMerge,
  IconShield,
  IconUser,
} from './Icons';

const ROLE_CARDS = [
  { id: 'citizen', label: 'Citizen', desc: 'Submit & track issues', Icon: IconUser },
  { id: 'review', label: 'Admin / Review Officer', desc: 'Screen, AI verify & assign', Icon: IconClipboardCheck },
  { id: 'department', label: 'Department Staff', desc: 'Inspect, update & resolve', Icon: IconBuilding },
  { id: 'coordination', label: 'Coordination Officer', desc: 'Monitor delays & disputes', Icon: IconGitMerge },
];

export function AuthModal() {
  const { authModal, closeAuthModal } = usePlatform();

  if (!authModal.open) return null;

  return (
    <Modal
      isOpen={authModal.open}
      onClose={closeAuthModal}
      title="Switch Role Account — Role-Based Access"
      size="lg"
    >
      <AuthModalBody
        key={`${authModal.tab}-${authModal.role}`}
        initialTab={authModal.tab}
        initialRole={authModal.role}
      />
    </Modal>
  );
}

function AuthModalBody({ initialTab, initialRole }) {
  const {
    accounts,
    currentUser,
    loginAccount,
    signupAccount,
    quickLoginAccount,
    logoutAccount,
    closeAuthModal,
  } = usePlatform();

  const [tab, setTab] = useState(initialTab || 'login');
  const [role, setRole] = useState(initialRole || 'citizen');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('demo123');
  const [departmentId, setDepartmentId] = useState(DEPARTMENTS[0].id);
  const [error, setError] = useState('');

  const matchingDemoAccounts = accounts.filter((a) => a.role === role);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (tab === 'login') {
      const res = loginAccount({ email, password, role });
      if (!res.ok) setError(res.error);
    } else {
      if (name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (!email.includes('@')) {
        setError('Please enter a valid email address.');
        return;
      }
      const res = signupAccount({ name, email, password, role, departmentId });
      if (!res.ok) setError(res.error);
    }
  };

  return (
    <div className="auth-split" style={{ margin: '-20px' }}>
      <div className="auth-visual-col">
        <div>
          <span className="badge badge-primary mb-3">
            <IconShield size={13} /> Role-Based Access Control
          </span>
          <h3 style={{ fontSize: 19, marginBottom: 8 }}>Switch Authenticated Role</h3>
          <p className="text-sm text-muted">
            Access to each dashboard requires signing in with an account for that role. Sign in below or register a
            new role account.
          </p>
        </div>

        <img
          src="/images/auth-portal.svg"
          alt="Illustration of citizen, review officer, department engineer, and coordinator collaborating around a city map"
          style={{ width: '100%', borderRadius: 12, border: '1px solid var(--border-medium)' }}
        />

        {currentUser && (
          <button
            type="button"
            className="btn btn-outline-danger btn-sm w-full"
            onClick={() => {
              logoutAccount();
              closeAuthModal();
            }}
          >
            Sign Out ({currentUser.name})
          </button>
        )}
      </div>

      <div style={{ padding: 26 }}>
        <div className="flex gap-2 mb-4">
          <button
            type="button"
            className={`btn btn-sm ${tab === 'login' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setTab('login');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'signup' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setTab('signup');
              setError('');
            }}
          >
            Create New Account
          </button>
        </div>

        <div className="form-group">
          <label className="form-label">Select Role</label>
          <div className="auth-role-grid">
            {ROLE_CARDS.map((rc) => {
              const selected = role === rc.id;
              return (
                <button
                  key={rc.id}
                  type="button"
                  className={`auth-role-card ${selected ? 'selected' : ''}`}
                  onClick={() => {
                    setRole(rc.id);
                    setError('');
                  }}
                >
                  <div className="flex items-center gap-2 font-bold" style={{ fontSize: 14, color: 'var(--text-primary)' }}>
                    <rc.Icon size={15} style={{ color: 'var(--primary)' }} />
                    <span>{rc.label}</span>
                  </div>
                  <span className="text-xs text-muted">{rc.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="callout callout-danger mb-3" style={{ padding: '10px 14px' }}>
            <IconAlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {tab === 'signup' && (
            <div className="form-group">
              <label className="form-label">
                Full Name <span className="required-star">*</span>
              </label>
              <input
                className="input"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          {tab === 'signup' && role === 'department' && (
            <div className="form-group">
              <label className="form-label">Assigned Department</label>
              <select
                className="select"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">
              Email Address <span className="required-star">*</span>
            </label>
            <input
              type="email"
              className="input"
              placeholder={matchingDemoAccounts[0]?.email || 'name@civicroute.gov'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Password <span className="required-star">*</span>
            </label>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span className="form-hint">Sample accounts use password: demo123</span>
          </div>

          <button type="submit" className="btn btn-primary w-full">
            {tab === 'login' ? `Sign In as ${ROLE_CARDS.find((r) => r.id === role)?.label}` : 'Create Account & Switch Workspace'}
          </button>
        </form>

        <div className="mt-4 pt-3" style={{ borderTop: '1px solid var(--border-light)' }}>
          <div className="text-xs font-bold text-muted mb-2" style={{ textTransform: 'uppercase' }}>
            Quick Demo Switch for Selected Role
          </div>
          <div className="flex wrap gap-2">
            {matchingDemoAccounts.map((acc) => (
              <button
                key={acc.id}
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => quickLoginAccount(acc)}
              >
                {acc.name} ({acc.badgeTitle})
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
