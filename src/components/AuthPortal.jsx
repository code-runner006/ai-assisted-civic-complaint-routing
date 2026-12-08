import { useState } from 'react';
import { DEPARTMENTS } from '../data/seedData';
import { usePlatform } from '../context/usePlatform';
import {
  IconAlertTriangle,
  IconBuilding,
  IconClipboardCheck,
  IconGitMerge,
  IconShield,
  IconUser,
} from './Icons';

const ROLE_CARDS = [
  {
    id: 'citizen',
    label: 'Citizen',
    desc: 'Report issues & track progress',
    Icon: IconUser,
  },
  {
    id: 'review',
    label: 'Admin / Review Officer',
    desc: 'Screen, AI verify & assign tasks',
    Icon: IconClipboardCheck,
  },
  {
    id: 'department',
    label: 'Department Staff',
    desc: 'Inspect, update & complete',
    Icon: IconBuilding,
  },
  {
    id: 'coordination',
    label: 'Coordination Officer',
    desc: 'Monitor delays & disputes',
    Icon: IconGitMerge,
  },
];

export function AuthPortal() {
  const { accounts, loginAccount, signupAccount, quickLoginAccount } = usePlatform();

  const [tab, setTab] = useState('login'); // 'login' | 'signup'
  const [role, setRole] = useState('citizen');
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
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(155deg, #f6f1e7 0%, #efe7d6 55%, #e3d7c1 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 20px',
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 1080,
          overflow: 'hidden',
          boxShadow: 'var(--shadow-lg)',
          border: '1px solid var(--border-medium)',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          }}
        >
          {/* Left Brand & Visual Panel */}
          <div
            style={{
              background: 'linear-gradient(145deg, #273426 0%, #3d4f3b 65%, #5b4d2a 100%)',
              color: '#f6f1e7',
              padding: '36px 34px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 24,
            }}
          >
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="portal-logo-icon">
                  <IconShield size={21} />
                </span>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#fcfaf5' }}>CivicRoute</div>
                  <div className="text-xs" style={{ color: '#d6be82' }}>
                    Role-Based Access Control
                  </div>
                </div>
              </div>

              <h1 style={{ fontSize: 27, lineHeight: 1.25, color: '#fcfaf5', marginBottom: 12 }}>
                AI-Assisted Civic Complaint Routing &amp; Delay Visibility
              </h1>
              <p style={{ fontSize: 15, color: '#efe7d6', lineHeight: 1.6 }}>
                Sign in or create an account for your specific role. Each account accesses only its authorized
                dashboard—keeping citizen reports, officer reviews, departmental work, and cross-agency oversight
                clearly separated.
              </p>
            </div>

            <div className="hero-visual-frame">
              <img
                src="/images/hero1.jpg"
                alt="Civic complaints submission, review, and resolution blocks"
                style={{ height: 220 }}
              />
            </div>

            <div
              style={{
                padding: '14px 16px',
                borderRadius: 10,
                background: 'rgba(246, 241, 231, 0.1)',
                border: '1px solid rgba(214, 190, 130, 0.35)',
                fontSize: 13.5,
                color: '#efe7d6',
              }}
            >
              <strong>Frontend Prototype Notice:</strong> Uses realistic simulated sample data across four role-based
              interfaces.
            </div>
          </div>

          {/* Right Auth Form Panel */}
          <div style={{ padding: '36px 34px', background: '#ffffff' }}>
            <div className="flex items-center justify-between gap-3 wrap mb-4">
              <h2 style={{ fontSize: 22 }}>
                {tab === 'login' ? 'Sign In to Your Workspace' : 'Create a Role Account'}
              </h2>
              <div className="flex gap-2">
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
                  Sign Up
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Select Your Role</label>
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
                      <div
                        className="flex items-center gap-2 font-bold"
                        style={{ fontSize: 14.5, color: 'var(--text-primary)' }}
                      >
                        <rc.Icon size={16} style={{ color: 'var(--primary)' }} />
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
                <IconAlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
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

              <button type="submit" className="btn btn-primary btn-lg w-full">
                {tab === 'login'
                  ? `Sign In as ${ROLE_CARDS.find((r) => r.id === role)?.label}`
                  : 'Create Account & Enter Workspace'}
              </button>
            </form>

            {/* 1-Click Demo Credentials for Each Role */}
            <div className="mt-4 pt-3" style={{ borderTop: '1px solid var(--border-light)' }}>
              <div className="text-xs font-bold text-muted mb-2" style={{ textTransform: 'uppercase' }}>
                Quick Sign In — Sample {ROLE_CARDS.find((r) => r.id === role)?.label} Account(s)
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
      </div>
    </div>
  );
}
