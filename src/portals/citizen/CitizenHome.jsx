import { formatDateOnly, usePlatform } from '../../context/usePlatform';
import { StatusBadge } from '../../components/StatusBadge';
import {
  IconArrowRight,
  IconBell,
  IconCheckCircle,
  IconClock,
  IconFileText,
  IconHelpCircle,
  IconMapPin,
  IconPlusCircle,
  IconShield,
  IconSparkles,
} from '../../components/Icons';

export function CitizenHome({ onNavigate, onOpenComplaint }) {
  const { complaints, notifications, citizenProfile, currentUser, openAuthModal } = usePlatform();
  const recent = complaints.filter((c) => c.citizenId === citizenProfile.id).slice(0, 3);
  const actionRequired = notifications.filter((n) => !n.read && n.category === 'action_required');
  const displayName = currentUser?.role === 'citizen' ? currentUser.name : citizenProfile.name;

  return (
    <div className="flex-col gap-4">
      {/* Action-Required Alert if Clarification is Waiting */}
      {actionRequired.length > 0 && (
        <div className="callout callout-warning">
          <IconBell size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1 }}>
            <strong>Action Requested:</strong> {actionRequired[0].message}
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onOpenComplaint(actionRequired[0].complaintId)}
          >
            Reply Now
          </button>
        </div>
      )}

      {/* Hero Welcome Banner with Custom Warm Civic Illustration */}
      <section className="citizen-hero">
        <div>
          <div
            className="text-xs font-bold"
            style={{ color: '#ECDCAB', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}
          >
            Central Civic Complaint Coordination
          </div>
          <h1>
            {currentUser ? `Welcome, ${displayName}` : 'Report Civic Issues & Track Every Department'}
          </h1>
          <p>
            Submit neighborhood infrastructure, sanitation, water, or streetlighting issues in one place. See which
            authorities are assigned, what work they have actually completed, and where any delays are occurring.
          </p>
          <div className="flex items-center gap-3 wrap mt-4">
            <button
              type="button"
              className="btn btn-gold btn-lg"
              onClick={() => onNavigate('submit')}
            >
              <IconPlusCircle size={19} />
              <span>Report a Complaint</span>
            </button>
            <button
              type="button"
              className="btn btn-lg"
              style={{
                background: 'rgba(252, 252, 247, 0.14)',
                color: '#FCFCF7',
                borderColor: 'rgba(236, 220, 171, 0.45)',
              }}
              onClick={() => onNavigate('complaints')}
            >
              <IconFileText size={18} />
              <span>My Complaints ({complaints.filter((c) => c.citizenId === citizenProfile.id).length})</span>
            </button>
          </div>
        </div>

        <div className="hero-visual-frame">
          <img
            src="/images/hero1.jpg"
            alt="Civic complaints submission, review, and resolution blocks"
          />
        </div>
      </section>

      {/* How the Platform Works — Spacious 4-Step Cards */}
      <section className="card card-padded">
        <div className="mb-4">
          <h2 style={{ fontSize: 21 }}>How This Platform Works</h2>
          <p className="text-sm text-muted mt-1">
            Four transparent steps from your submission to verified departmental resolution.
          </p>
        </div>
        <div className="grid-2">
          {[
            {
              step: 'Step 1',
              title: 'Submit Complaint & Pin Location',
              desc: 'Describe the issue in plain words, pin the spot on the map or enter the address, and optionally attach a photo.',
              Icon: IconMapPin,
            },
            {
              step: 'Step 2',
              title: 'Officer & AI-Assisted Authority Routing',
              desc: 'A human Review Officer screens your report, checks AI-suggested departments, and assigns clear responsibilities.',
              Icon: IconSparkles,
            },
            {
              step: 'Step 3',
              title: 'Live Task Progress & Delay Visibility',
              desc: 'Track each department separately—see what they were asked to do, actions actually taken, and any recorded delays.',
              Icon: IconClock,
            },
            {
              step: 'Step 4',
              title: 'Completion Report & Resolution',
              desc: 'Departments submit inspection findings and proof of completion before your complaint is marked resolved.',
              Icon: IconCheckCircle,
            },
          ].map((item) => (
            <div
              key={item.step}
              style={{
                display: 'flex',
                gap: 16,
                padding: 20,
                borderRadius: 12,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-light)',
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: 'var(--primary-soft)',
                  border: '1px solid var(--primary-border)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <item.Icon size={21} />
              </div>
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--primary)', textTransform: 'uppercase' }}>
                  {item.step}
                </div>
                <div className="font-bold" style={{ fontSize: 16, marginTop: 2 }}>
                  {item.title}
                </div>
                <p className="text-sm text-muted mt-1">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Engaging Field Crew & Role Access Visual Strip */}
      <section className="visual-banner-card">
        <img
          src="/images/civic-field-crew.svg"
          alt="Municipal field crew inspecting repaired street crossing and lighting"
        />
        <div style={{ padding: 26 }} className="flex flex-col justify-between gap-3">
          <div>
            <span className="badge badge-primary mb-2">
              <IconShield size={13} /> Role-Based Municipal Coordination
            </span>
            <h2 style={{ fontSize: 20 }}>Accountable Coordination Across Every Municipal Team</h2>
            <p className="text-sm text-muted mt-2">
              Each stage of your complaint is handled inside a dedicated role-based workspace—from Review Officer
              screening and AI verification to Departmental repair and Coordination Office delay tracking.
            </p>
          </div>
          <div className="flex items-center gap-3 wrap">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => openAuthModal('login', 'review')}>
              Switch Role Account
            </button>
          </div>
        </div>
      </section>

      {/* Recent My Complaints + Help & Contact */}
      <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.8fr) minmax(0, 1fr)' }}>
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">
              <IconFileText size={19} style={{ color: 'var(--primary)' }} />
              <span>My Recent Complaints</span>
            </h2>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('complaints')}>
              <span>View All</span>
              <IconArrowRight size={15} />
            </button>
          </div>
          <div className="card-body flex-col gap-3">
            {recent.length === 0 ? (
              <div className="empty-state">
                <p>You have not submitted any complaints yet.</p>
                <button type="button" className="btn btn-primary btn-sm mt-3" onClick={() => onNavigate('submit')}>
                  Report Your First Complaint
                </button>
              </div>
            ) : (
              recent.map((c) => (
                <div
                  key={c.id}
                  style={{
                    padding: 18,
                    borderRadius: 10,
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 16,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div className="flex items-center gap-2 wrap mb-2">
                      <span className="mono font-bold text-sm" style={{ color: 'var(--civic-navy)' }}>
                        {c.id}
                      </span>
                      <StatusBadge status={c.status} />
                      <span className="text-xs text-muted">Submitted {formatDateOnly(c.submittedAt)}</span>
                    </div>
                    <div className="font-semibold" style={{ color: 'var(--text-primary)', fontSize: 15 }}>
                      {c.description.slice(0, 110)}
                      {c.description.length > 110 ? '…' : ''}
                    </div>
                    <div className="text-xs text-muted mt-2 flex items-center gap-1">
                      <IconMapPin size={14} />
                      <span>{c.location}</span>
                    </div>
                  </div>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => onOpenComplaint(c.id)}>
                    Track Progress
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        <aside className="card card-padded flex-col gap-3">
          <div className="flex items-center gap-2">
            <IconHelpCircle size={20} style={{ color: 'var(--primary)' }} />
            <h2 style={{ fontSize: 18 }}>Help &amp; Contact Information</h2>
          </div>
          <p className="text-sm text-muted">
            Need assistance submitting a report or checking an urgent safety hazard?
          </p>
          <div
            style={{
              padding: 16,
              borderRadius: 10,
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-light)',
            }}
            className="flex-col gap-2 text-sm"
          >
            <div>
              <strong>Civic Helpline:</strong> <span className="mono">1199 / +92-51-555-0100</span>
            </div>
            <div>
              <strong>Support Desk:</strong> <span className="mono">help@civicroute.demo</span>
            </div>
            <div>
              <strong>Hours:</strong> Mon–Sat, 8:00 AM – 8:00 PM
            </div>
          </div>
          <div className="callout callout-info text-sm">
            <div>
              <strong>Emergency Note:</strong> For active fire, gas leak, or life-threatening electrical shocks, call
              emergency services immediately before filing an online report.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
