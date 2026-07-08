import React from 'react';
import {
  BarChart3,
  BrainCircuit,
  Building2,
  CreditCard,
  FileText,
  HardDrive,
  Hospital,
  LayoutDashboard,
  LogOut,
  ScanLine,
  Settings,
  UploadCloud,
  UsersRound,
} from 'lucide-react';
import { serviceAccess } from '../../data/dashboardData.js';
import './DashboardSidebar.css';

const menu = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Patients', icon: UsersRound },
  { label: 'Reports', icon: FileText },
  { label: 'Billing', icon: CreditCard },
  { label: 'Settings', icon: Settings },
];

function DashboardSidebar({ role, onLogout, activeItem = 'Dashboard', onNavigate }) {
  const patientMenu = role === 'patient';
  const superAdminMenu = role === 'super_admin';
  const radiologistMenu = role === 'radiologist';
  const activeMenu = patientMenu
      ? [
          { label: 'Dashboard', icon: LayoutDashboard },
          { label: 'My Reports', icon: FileText },
          { label: 'Profile', icon: UsersRound },
          { label: 'Billing', icon: CreditCard },
          { label: 'Settings', icon: Settings },
          { label: 'Help', icon: BarChart3 },
        ]
    : superAdminMenu
      ? [
          { label: 'Dashboard', icon: LayoutDashboard },
          { label: 'Hospitals', icon: Hospital },
          { label: 'Hospital Admins', icon: Building2 },
          { label: 'Storage', icon: HardDrive },
          { label: 'Sales', icon: CreditCard },
          { label: 'Settings', icon: Settings },
        ]
    : radiologistMenu
      ? [
          { label: 'Dashboard', icon: LayoutDashboard },
          { label: 'Upload Scans', icon: UploadCloud },
          { label: 'Reports', icon: FileText },
          { label: 'Processed Cases', icon: ScanLine },
          { label: 'Patients', icon: UsersRound },
          { label: 'Billing', icon: CreditCard },
          { label: 'Settings', icon: Settings },
        ]
    : menu;

  return (
    <aside className="dashboard-sidebar">
      <div className="dashboard-brand">
        <span>
          <BrainCircuit size={22} />
        </span>
        <strong>Ai4Neuro</strong>
      </div>

      <nav className="dashboard-menu" aria-label="Dashboard navigation">
        {activeMenu.map((item, index) => {
          const Icon = item.icon;
          return (
            <button
              className={activeItem === item.label ? 'active' : ''}
              type="button"
              key={item.label}
              onClick={() => onNavigate?.(item.label)}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {!patientMenu && (
        <div className="service-access">
          <p>AI4Neuro Services</p>
          {serviceAccess.map((service) => (
            <button
              className={service.active ? 'service-pill active' : 'service-pill locked'}
              key={service.name}
              type="button"
              onClick={() => onNavigate?.(service.name)}
            >
              <span>{service.name}</span>
              <small>{service.status}</small>
            </button>
          ))}
        </div>
      )}

      <button className="logout-button" type="button" onClick={onLogout}>
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  );
}

export default DashboardSidebar;
