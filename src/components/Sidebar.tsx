import React from 'react';
import { 
  BarChart3, 
  Hotel, 
  MessageSquare, 
  ClipboardCheck, 
  UserCheck, 
  ShieldCheck
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedRole: string;
  setSelectedRole: (role: string) => void;
}

export const ROLES = [
  { id: 'manager', name: 'Regional Manager', focus: 'Sanitation audits, staff training progress, and compliance trends.' },
  { id: 'marketing', name: 'Marketing Exec', focus: 'Rating improvement trends and customer success stories for promotions.' },
  { id: 'sales', name: 'Sales Representative', focus: 'Hotel amenities, star ratings, and sanitation certifications for client pitches.' },
  { id: 'reception', name: 'Receptionist', focus: 'Recent reviews, unresolved complaints, and daily cleaning status.' },
  { id: 'admin', name: 'Hotel Administrator', focus: 'Housekeeper staffing levels, response logs, and compliance schedules.' }
];

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  selectedRole, 
  setSelectedRole 
}) => {
  const currentRole = ROLES.find(r => r.id === selectedRole) || ROLES[0];

  const menuItems = [
    { id: 'overview', name: 'Overview Dashboard', icon: BarChart3 },
    { id: 'portfolio', name: 'Property Portfolio', icon: Hotel },
    { id: 'reviews', name: 'Reviews & Reputation', icon: MessageSquare },
    { id: 'operations', name: 'Operations & Audits', icon: ClipboardCheck },
  ];

  return (
    <aside className="sidebar-container">
      <div className="logo-section">
        <div className="logo-icon-wrapper">
          <ShieldCheck className="logo-icon" />
        </div>
        <div>
          <h2 className="logo-title">AuraStay</h2>
        </div>
      </div>

      <nav className="nav-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              id={`nav-tab-${item.id}`}
            >
              <Icon size={18} />
              <span>{item.name}</span>
              {activeTab === item.id && <span className="active-indicator" />}
            </button>
          );
        })}
      </nav>

      <div className="role-selector-section glass-card">
        <div className="role-header">
          <UserCheck size={16} className="text-primary" />
          <span>Active Role View</span>
        </div>
        <select 
          id="role-view-selector"
          value={selectedRole} 
          onChange={(e) => setSelectedRole(e.target.value)}
          className="form-select role-select"
        >
          {ROLES.map(role => (
            <option key={role.id} value={role.id}>{role.name}</option>
          ))}
        </select>
        <div className="role-focus-info">
          <p className="role-focus-text">
            <strong>Key Focus:</strong> {currentRole.focus}
          </p>
        </div>
      </div>

      

      <style>{`
        .sidebar-container {
          background: rgba(4, 6, 17, 0.95);
          border-right: 1px solid var(--border-color);
          padding: 24px 16px;
          display: flex;
          flex-direction: column;
          gap: 32px;
          height: 100vh;
          position: sticky;
          top: 0;
          overflow-y: auto;
        }

        .logo-section {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px;
        }

        .logo-icon-wrapper {
          background: linear-gradient(135deg, var(--primary) 0%, var(--info) 100%);
          width: 38px;
          height: 38px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 15px rgba(99, 102, 241, 0.4);
        }

        .logo-icon {
          color: #fff;
          width: 22px;
          height: 22px;
        }

        .logo-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #fff;
          line-height: 1.1;
        }

        .logo-subtitle {
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          color: var(--text-secondary);
        }

        .nav-menu {
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          color: var(--text-secondary);
          background: transparent;
          border: none;
          border-radius: var(--radius-sm);
          font-family: var(--font-sans);
          font-size: 0.9rem;
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-fast);
          position: relative;
          text-align: left;
          width: 100%;
        }

        .nav-item:hover {
          color: #fff;
          background: rgba(255, 255, 255, 0.03);
        }

        .nav-item.active {
          color: #fff;
          background: var(--primary-glow);
          font-weight: 600;
        }

        .active-indicator {
          position: absolute;
          left: 0;
          top: 25%;
          height: 50%;
          width: 4px;
          background: var(--primary);
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
        }

        .role-selector-section {
          padding: 16px;
          border-radius: var(--radius-md);
          background: rgba(255, 255, 255, 0.02);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .role-header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-secondary);
        }

        .role-select {
          background: rgba(6, 8, 20, 0.8);
          border-color: var(--border-color);
          font-weight: 500;
        }

        .role-focus-info {
          font-size: 0.75rem;
          color: var(--text-secondary);
          line-height: 1.4;
          background: rgba(255, 255, 255, 0.02);
          padding: 8px;
          border-radius: var(--radius-sm);
          border-left: 2px solid var(--primary);
        }

        .role-focus-text {
          margin: 0;
        }

        .footer-credits {
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 8px;
        }

        .credits-flex {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.7rem;
          font-weight: 600;
          color: var(--text-muted);
        }

        .version-tag {
          font-size: 0.65rem;
          color: var(--text-muted);
        }
      `}</style>
    </aside>
  );
};
