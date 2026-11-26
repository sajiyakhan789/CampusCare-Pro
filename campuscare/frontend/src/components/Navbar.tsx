import React from 'react';
import {
  Activity,
  AlertOctagon,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  HelpCircle,
  LayoutDashboard,
  LifeBuoy,
  MessageSquare,
  Moon,
  PhoneCall,
  Plus,
  Shield,
  ShieldAlert,
  Sun,
  Ticket,
  UserCheck,
  Users
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isAdmin: boolean;
  setIsAdmin: (val: boolean | ((prev: boolean) => boolean)) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean | ((prev: boolean) => boolean)) => void;
  apiOnline: boolean;
  onOpenTicketModal: () => void;
  onOpenHelplineModal: () => void;
  pendingCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  isAdmin,
  setIsAdmin,
  darkMode,
  setDarkMode,
  apiOnline,
  onOpenTicketModal,
  onOpenHelplineModal,
  pendingCount,
}) => {
  return (
    <header className="navbar-root">
      <div className="nav-container">
        {/* Brand Area */}
        <div className="nav-brand" onClick={() => setActiveTab('overview')}>
          <div className="brand-logo-wrap">
            <LifeBuoy className="brand-logo-icon" size={24} />
            <span className="brand-pulse-dot" />
          </div>
          <div className="brand-text-block">
            <div className="brand-title">
              Campus<span>Care</span>
              <span className="brand-badge">PRO</span>
            </div>
            <span className="brand-subtitle">Smart University Hub</span>
          </div>
        </div>

        {/* Center Tab Navigation */}
        <nav className="nav-tabs" aria-label="Main Navigation">
          <button
            className={`nav-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <LayoutDashboard size={17} />
            <span>Overview</span>
          </button>

          <button
            className={`nav-tab-btn ${activeTab === 'tickets' ? 'active' : ''}`}
            onClick={() => setActiveTab('tickets')}
          >
            <Ticket size={17} />
            <span>Support Desk</span>
            {pendingCount > 0 && <span className="tab-counter-badge">{pendingCount}</span>}
          </button>

          <button
            className={`nav-tab-btn ${activeTab === 'bulletin' ? 'active' : ''}`}
            onClick={() => setActiveTab('bulletin')}
          >
            <Calendar size={17} />
            <span>Bulletin Board</span>
            <span className="tab-glow-dot" />
          </button>

          <button
            className={`nav-tab-btn ${activeTab === 'community' ? 'active' : ''}`}
            onClick={() => setActiveTab('community')}
          >
            <MessageSquare size={17} />
            <span>Community Chat</span>
          </button>
        </nav>

        {/* Right Action Tools */}
        <div className="nav-actions">
          {/* Emergency SOS Button */}
          <button
            className="sos-button"
            onClick={onOpenHelplineModal}
            title="Campus 24/7 Emergency Helplines"
          >
            <PhoneCall size={15} />
            <span>SOS Helplines</span>
          </button>

          {/* Quick Submit Ticket */}
          <button
            className="nav-primary-action"
            onClick={onOpenTicketModal}
            title="Create Support Ticket"
          >
            <Plus size={16} />
            <span className="hide-on-mobile">New Ticket</span>
          </button>

          {/* Role Toggle Switcher */}
          <div className="role-switch-wrap">
            <button
              className={`role-toggle-btn ${isAdmin ? 'admin-active' : 'student-active'}`}
              onClick={() => setIsAdmin(prev => !prev)}
              title={isAdmin ? "Switching to Student Mode" : "Switching to Staff/Admin Mode"}
            >
              {isAdmin ? (
                <>
                  <Shield size={14} className="role-icon" />
                  <span className="role-label">Staff / Admin</span>
                </>
              ) : (
                <>
                  <UserCheck size={14} className="role-icon" />
                  <span className="role-label">Student View</span>
                </>
              )}
            </button>
          </div>

          {/* Dark / Light Mode Toggle */}
          <button
            className="theme-toggle-btn"
            onClick={() => setDarkMode(prev => !prev)}
            aria-label="Toggle Theme"
          >
            {darkMode ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {/* Connection Status indicator */}
          <div
            className={`system-status-indicator ${apiOnline ? 'status-online' : 'status-offline'}`}
            title={apiOnline ? "Connected to FastAPI Backend & SQLite" : "API Offline: Check backend"}
          >
            <span className="status-dot" />
            <span className="status-label hide-on-mobile">
              {apiOnline ? "Live" : "Offline"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
