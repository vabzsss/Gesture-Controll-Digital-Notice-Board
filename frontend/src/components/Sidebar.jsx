import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileText, PlusCircle, Monitor } from 'lucide-react';

export const Sidebar = () => {
  const navItems = [
    {
      to: '/admin/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      end: true
    },
    {
      to: '/admin/notices',
      label: 'Manage Notices',
      icon: FileText,
      end: true
    },
    {
      to: '/admin/notices/new',
      label: 'Add New Notice',
      icon: PlusCircle,
      end: true
    },
    {
      to: '/',
      label: 'Public Display',
      icon: Monitor,
      isExternal: true
    }
  ];

  return (
    <aside className="admin-sidebar">
      <div className="sidebar-section-title">MAIN NAVIGATION</div>
      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          if (item.isExternal) {
            return (
              <a
                key={item.label}
                href={item.to}
                target="_blank"
                rel="noopener noreferrer"
                className="sidebar-link external"
              >
                <Icon size={18} className="sidebar-icon" />
                <span className="sidebar-text">{item.label}</span>
              </a>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={18} className="sidebar-icon" />
              <span className="sidebar-text">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        {/* <div className="sidebar-status-box">
          <span className="pulse-indicator"></span>
          <span className="sidebar-status-text">Socket.io Live Sync</span>
        </div> */}
      </div>
    </aside>
  );
};

export default Sidebar;

