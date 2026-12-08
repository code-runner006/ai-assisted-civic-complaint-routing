import { useState } from 'react';
import { usePlatform } from '../../context/usePlatform';
import { IconCheckCircle, IconLogOut, IconUser } from '../../components/Icons';

export function CitizenProfile({ onLoggedOut }) {
  const { citizenProfile, updateCitizenProfile, toggleCitizenLogin, logoutAccount, addToast } = usePlatform();

  const [name, setName] = useState(citizenProfile.name);
  const [email, setEmail] = useState(citizenProfile.email);
  const [phone, setPhone] = useState(citizenProfile.phone);
  const [ward, setWard] = useState(citizenProfile.ward);
  const [prefs, setPrefs] = useState(citizenProfile.notifications);

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateCitizenProfile({ name, email, phone, ward, notifications: prefs });
    setSavedMsg('Profile details and notification preferences saved.');
    setTimeout(() => setSavedMsg(''), 4000);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (newPass.length < 6) {
      addToast('Validation Error', 'New password must be at least 6 characters.', 'warning');
      return;
    }
    setCurrPass('');
    setNewPass('');
    addToast('Password Changed', 'Your account password has been updated.', 'success');
  };

  return (
    <div style={{ maxWidth: 820, margin: '0 auto' }} className="flex-col gap-4">
      <div className="page-header">
        <div>
          <h1 className="page-title">Citizen Profile &amp; Settings</h1>
          <p className="page-subtitle">Manage your contact details, password, and notification preferences.</p>
        </div>
        <button
          type="button"
          className="btn btn-outline-danger"
          onClick={() => {
            toggleCitizenLogin(false);
            logoutAccount();
            onLoggedOut();
          }}
        >
          <IconLogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>

      {savedMsg && (
        <div className="callout callout-success">
          <IconCheckCircle size={18} />
          <span>{savedMsg}</span>
        </div>
      )}

      <form className="card card-padded" onSubmit={handleSaveProfile}>
        <div className="flex items-center gap-2 mb-4">
          <IconUser size={18} style={{ color: 'var(--primary)' }} />
          <h2 style={{ fontSize: 16 }}>Account &amp; Contact Information</h2>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Neighborhood / Ward</label>
            <input className="input" value={ward} onChange={(e) => setWard(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
        </div>

        <div className="divider" />

        <h3 style={{ fontSize: 15 }} className="mb-3">
          Notification Preferences
        </h3>
        <div className="flex-col gap-2 mb-4">
          {[
            { key: 'emailUpdates', label: 'Email updates when complaint passes review or tasks are assigned' },
            { key: 'clarificationAlerts', label: 'Immediate alerts when officers request clarification' },
            { key: 'smsUrgent', label: 'SMS notifications for task referrals or recorded delays' },
            { key: 'resolutionSummary', label: 'Final resolution report summary upon completion' },
          ].map((opt) => (
            <label key={opt.key} className="flex items-center gap-2 text-sm" style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={Boolean(prefs[opt.key])}
                onChange={(e) => setPrefs((p) => ({ ...p, [opt.key]: e.target.checked }))}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>

        <button type="submit" className="btn btn-primary">
          Save Profile &amp; Preferences
        </button>
      </form>

      <form className="card card-padded" onSubmit={handlePasswordChange}>
        <h2 style={{ fontSize: 16 }} className="mb-3">
          Change Password
        </h2>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input
              className="input"
              type="password"
              value={currPass}
              onChange={(e) => setCurrPass(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">New Password (min 6 chars)</label>
            <input
              className="input"
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              required
            />
          </div>
        </div>
        <button type="submit" className="btn btn-secondary">
          Update Password
        </button>
      </form>
    </div>
  );
}
