import { usePlatform } from '../context/usePlatform';
import { IconUser } from './Icons';

export function DashboardShell({
  roleTitle,
  roleSubtitle,
  roleIcon: RoleIcon,
  navGroups = [],
  activePage,
  onSelectPage,
  sidebarFooter,
  topbarTitle,
  topbarSubtitle,
  topbarRight,
  children,
}) {
  const { currentUser, openAuthModal, activeRole } = usePlatform();

  return (
    <div className="dash-shell">
      <aside className="dash-sidebar" aria-label={`${roleTitle} navigation`}>
        <div className="dash-sidebar-header">
          <div className="dash-role-title">
            {RoleIcon && <RoleIcon size={20} style={{ color: 'var(--primary)' }} />}
            <span>{roleTitle}</span>
          </div>
          {roleSubtitle && <div className="dash-role-subtitle">{roleSubtitle}</div>}
        </div>

        <nav className="flex-col gap-3" style={{ flex: 1 }}>
          {navGroups.map((group) => (
            <div key={group.label} className="dash-nav-group">
              <div className="dash-nav-label">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`dash-nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => onSelectPage(item.id)}
                  >
                    <span className="dash-nav-item-left">
                      {Icon && <Icon size={17} />}
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span className={`dash-nav-count ${item.alert ? 'alert' : ''}`}>{item.count}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 14 }} className="flex-col gap-2">
          {sidebarFooter}
          <button
            type="button"
            className="btn btn-secondary btn-sm w-full"
            onClick={() => openAuthModal('login', activeRole)}
          >
            <IconUser size={15} />
            <span>{currentUser ? `${currentUser.name.split(' ')[0]} (Account)` : 'Role Login / Sign Up'}</span>
          </button>
        </div>
      </aside>

      <div className="dash-content-wrap">
        <header className="dash-topbar">
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700 }}>{topbarTitle}</h1>
            {topbarSubtitle && <p className="text-sm text-muted mt-1">{topbarSubtitle}</p>}
          </div>
          {topbarRight && <div className="flex items-center gap-3 wrap">{topbarRight}</div>}
        </header>

        <main className="dash-main">{children}</main>
      </div>
    </div>
  );
}
