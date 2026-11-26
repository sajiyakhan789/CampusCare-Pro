import React, { useEffect, useState } from 'react';
import { BulletinPost, DashboardStats, Helpline, SupportRequest } from './types';
import {
  fetchBulletin,
  fetchDashboardStats,
  fetchHealth,
  fetchHelplines,
  fetchRequests,
} from './api';
import { Navbar } from './components/Navbar';
import { OverviewTab } from './components/OverviewTab';
import { TicketsTab } from './components/TicketsTab';
import { BulletinTab } from './components/BulletinTab';
import { CommunityTab } from './components/CommunityTab';
import { NewTicketModal } from './components/NewTicketModal';
import { NewNoticeModal } from './components/NewNoticeModal';
import { HelplineModal } from './components/HelplineModal';
import { AlertCircle, CheckCircle2, Info, LifeBuoy, X } from 'lucide-react';

const INITIAL_STATS: DashboardStats = {
  total: 0,
  submitted: 0,
  in_progress: 0,
  resolved: 0,
  urgent: 0,
  total_announcements: 0,
  total_messages: 0,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return localStorage.getItem('cc_role_mode') === 'admin';
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('cc_theme') === 'dark';
  });

  const [requests, setRequests] = useState<SupportRequest[]>([]);
  const [bulletins, setBulletins] = useState<BulletinPost[]>([]);
  const [helplines, setHelplines] = useState<Helpline[]>([]);
  const [stats, setStats] = useState<DashboardStats>(INITIAL_STATS);

  const [loading, setLoading] = useState<boolean>(true);
  const [apiOnline, setApiOnline] = useState<boolean>(false);

  // Modals state
  const [isTicketModalOpen, setIsTicketModalOpen] = useState<boolean>(false);
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState<boolean>(false);
  const [isHelplineModalOpen, setIsHelplineModalOpen] = useState<boolean>(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportRequest | null>(null);

  // Toast notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Persist role mode
  useEffect(() => {
    localStorage.setItem('cc_role_mode', isAdmin ? 'admin' : 'student');
  }, [isAdmin]);

  // Persist theme
  useEffect(() => {
    localStorage.setItem('cc_theme', darkMode ? 'dark' : 'light');
    if (darkMode) {
      document.documentElement.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark-mode');
    }
  }, [darkMode]);

  // Refresh data from API
  const refreshData = async () => {
    try {
      const [reqData, bulData, statData, hlData] = await Promise.all([
        fetchRequests(),
        fetchBulletin(),
        fetchDashboardStats(),
        fetchHelplines().catch(() => []),
      ]);
      setRequests(reqData);
      setBulletins(bulData);
      setStats(statData);
      if (hlData.length) setHelplines(hlData);
      setApiOnline(true);
    } catch {
      setApiOnline(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refreshData();
    const pollInterval = setInterval(() => {
      void refreshData();
    }, 12000);
    return () => clearInterval(pollInterval);
  }, []);

  const handleSelectTicketFromOverview = (ticket: SupportRequest) => {
    setSelectedTicket(ticket);
    setActiveTab('tickets');
  };

  return (
    <div className={`app-root ${darkMode ? 'dark-mode' : ''}`}>
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isAdmin={isAdmin}
        setIsAdmin={setIsAdmin}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        apiOnline={apiOnline}
        onOpenTicketModal={() => setIsTicketModalOpen(true)}
        onOpenHelplineModal={() => setIsHelplineModalOpen(true)}
        pendingCount={stats.submitted + stats.in_progress}
      />

      {/* Offline API Warning Banner */}
      {!apiOnline && (
        <div className="offline-alert-banner">
          <div className="banner-inner">
            <AlertCircle size={18} />
            <div>
              <strong>FastAPI Backend Disconnected</strong>
              <span>
                Running in local view. Make sure the backend server is running at <code>http://127.0.0.1:8000</code>.
              </span>
            </div>
            <button className="btn-retry-banner" onClick={() => void refreshData()}>
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {/* Global Toast Alert */}
      {toast && (
        <div className={`toast-notification toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle2 size={17} />}
          {toast.type === 'error' && <AlertCircle size={17} />}
          {toast.type === 'info' && <Info size={17} />}
          <span className="toast-text">{toast.message}</span>
          <button className="toast-close-btn" onClick={() => setToast(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="main-viewport">
        {activeTab === 'overview' && (
          <OverviewTab
            stats={stats}
            requests={requests}
            bulletins={bulletins}
            helplines={helplines}
            onSelectTab={setActiveTab}
            onOpenTicketModal={() => setIsTicketModalOpen(true)}
            onOpenNoticeModal={() => setIsNoticeModalOpen(true)}
            onOpenHelplineModal={() => setIsHelplineModalOpen(true)}
            onSelectTicket={handleSelectTicketFromOverview}
            isAdmin={isAdmin}
          />
        )}

        {activeTab === 'tickets' && (
          <TicketsTab
            requests={requests}
            loading={loading}
            onRefresh={refreshData}
            onOpenNewTicketModal={() => setIsTicketModalOpen(true)}
            isAdmin={isAdmin}
            selectedTicket={selectedTicket}
            setSelectedTicket={setSelectedTicket}
            showToast={showToast}
          />
        )}

        {activeTab === 'bulletin' && (
          <BulletinTab
            bulletins={bulletins}
            loading={loading}
            onRefresh={refreshData}
            onOpenNewNoticeModal={() => setIsNoticeModalOpen(true)}
            isAdmin={isAdmin}
            showToast={showToast}
          />
        )}

        {activeTab === 'community' && (
          <CommunityTab
            isAdmin={isAdmin}
            showToast={showToast}
          />
        )}
      </main>

      {/* Modals */}
      <NewTicketModal
        isOpen={isTicketModalOpen}
        onClose={() => setIsTicketModalOpen(false)}
        onSuccess={refreshData}
        showToast={showToast}
      />

      <NewNoticeModal
        isOpen={isNoticeModalOpen}
        onClose={() => setIsNoticeModalOpen(false)}
        onSuccess={refreshData}
        showToast={showToast}
        isAdmin={isAdmin}
      />

      <HelplineModal
        isOpen={isHelplineModalOpen}
        onClose={() => setIsHelplineModalOpen(false)}
        helplines={helplines}
        showToast={showToast}
      />

      {/* Global Footer */}
      <footer className="campus-footer">
        <div className="footer-container">
          <div className="footer-left">
            <div className="footer-brand">
              <LifeBuoy size={18} />
              <strong>CampusCare Pro</strong>
            </div>
            <p>Integrated Campus Support Desk, University Bulletin & Community Ecosystem.</p>
          </div>

          <div className="footer-meta">
            <span className="version-pill">API v2.0.0</span>
            <span className="dot">•</span>
            <span>FastAPI + SQLite + React TypeScript</span>
            <span className="dot">•</span>
            <span>24/7 Campus Response</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
