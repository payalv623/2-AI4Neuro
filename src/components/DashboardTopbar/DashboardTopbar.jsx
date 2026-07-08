import React from 'react';
import { Bell, Menu, Search } from 'lucide-react';
import './DashboardTopbar.css';

const panelCopy = {
  notifications: {
    title: 'Notifications',
    items: ['3 reports need review', '1 storage warning', 'PET access request pending'],
  },
  profile: {
    title: 'Profile',
    items: ['Account settings', 'Notification preferences', 'Sign out available from sidebar'],
  },
};

function DashboardTopbar({ content, activePanel, onTogglePanel, onOpenSidebar }) {
  const dropdown = activePanel ? panelCopy[activePanel] : null;

  return (
    <header className="dashboard-topbar">
      <button className="dashboard-sidebar-toggle" type="button" aria-label="Open dashboard menu" onClick={onOpenSidebar}>
        <Menu size={21} />
      </button>

      <label className="dashboard-search">
        <Search size={18} />
        <input placeholder="Search Patient / Patient ID / Scan ID" />
      </label>

      <div className="topbar-actions">
        <button type="button" aria-label="Notifications" onClick={() => onTogglePanel('notifications')}>
          <Bell size={19} />
          <span className="notification-dot" />
        </button>
        <button className="avatar" type="button" onClick={() => onTogglePanel('profile')} aria-label="Open profile">
          {content.roleLabel.slice(0, 2).toUpperCase()}
        </button>
      </div>

      {dropdown && (
        <div className={`topbar-dropdown topbar-dropdown-${activePanel}`}>
          <div className="topbar-dropdown-heading">
            <strong>{dropdown.title}</strong>
            <button type="button" onClick={() => onTogglePanel(activePanel)}>
              Close
            </button>
          </div>
          <div className="topbar-dropdown-list">
            {dropdown.items.map((item) => (
              <button type="button" key={item} onClick={() => onTogglePanel(activePanel)}>
                {item}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

export default DashboardTopbar;
