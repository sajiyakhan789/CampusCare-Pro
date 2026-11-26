import React from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Clock3,
  Heart,
  HelpCircle,
  LifeBuoy,
  MapPin,
  MessageSquare,
  PhoneCall,
  Plus,
  Shield,
  ShieldAlert,
  Sparkles,
  Ticket,
  Users,
  Wifi,
  Wrench
} from 'lucide-react';
import { BulletinPost, DashboardStats, Helpline, SupportRequest } from '../types';

interface OverviewTabProps {
  stats: DashboardStats;
  requests: SupportRequest[];
  bulletins: BulletinPost[];
  helplines: Helpline[];
  onSelectTab: (tab: string) => void;
  onOpenTicketModal: () => void;
  onOpenNoticeModal: () => void;
  onOpenHelplineModal: () => void;
  onSelectTicket: (req: SupportRequest) => void;
  isAdmin: boolean;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  stats,
  requests,
  bulletins,
  helplines,
  onSelectTab,
  onOpenTicketModal,
  onOpenNoticeModal,
  onOpenHelplineModal,
  onSelectTicket,
  isAdmin,
}) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const urgentNotice = bulletins.find(b => b.priority === 'Urgent' || b.category.includes('Urgent'));
  const recentRequests = requests.slice(0, 4);
  const upcomingEvents = bulletins.slice(0, 3);

  const getCategoryIcon = (category: string) => {
    if (category.includes('Wi-Fi')) return <Wifi size={15} />;
    if (category.includes('Hostel')) return <Building2 size={15} />;
    if (category.includes('Classroom')) return <BookOpen size={15} />;
    return <Wrench size={15} />;
  };

  return (
    <div className="overview-container">
      {/* Hero Welcome Banner */}
      <section className="overview-hero">
        <div className="hero-content">
          <div className="hero-tag">
            <Sparkles size={14} className="sparkle-icon" />
            <span>CAMPUS OPERATIONS & COMMUNITY PLATFORM</span>
          </div>
          <h1 className="hero-title">
            {getGreeting()}, <span className="highlight-text">Campus Member</span>
          </h1>
          <p className="hero-subtitle">
            Welcome to the centralized student support desk, official bulletin board, and live campus community chat.
          </p>

          <div className="hero-quick-actions">
            <button className="hero-btn primary" onClick={onOpenTicketModal}>
              <Plus size={16} />
              <span>Report an Issue</span>
            </button>
            <button className="hero-btn secondary" onClick={() => onSelectTab('bulletin')}>
              <Calendar size={16} />
              <span>Campus Notices & Events</span>
            </button>
            <button className="hero-btn tertiary" onClick={() => onSelectTab('community')}>
              <MessageSquare size={16} />
              <span>Join Community Chat</span>
            </button>
            <button className="hero-btn emergency" onClick={onOpenHelplineModal}>
              <PhoneCall size={16} />
              <span>Emergency SOS</span>
            </button>
          </div>
        </div>

        <div className="hero-badge-art">
          <div className="orbit-circle circle-1">
            <LifeBuoy size={28} className="orbit-icon" />
          </div>
          <div className="orbit-circle circle-2">
            <Users size={22} className="orbit-icon" />
          </div>
          <div className="orbit-center">
            <Shield size={38} />
            <span>Care 24/7</span>
          </div>
        </div>
      </section>

      {/* Urgent Alert Banner (if any) */}
      {urgentNotice && (
        <section className="urgent-banner">
          <div className="urgent-banner-icon">
            <ShieldAlert size={22} />
          </div>
          <div className="urgent-banner-text">
            <div className="urgent-tag">CAMPUS URGENT BROADCAST</div>
            <h4>{urgentNotice.title}</h4>
            <p>{urgentNotice.content.slice(0, 160)}...</p>
          </div>
          <button className="urgent-cta-btn" onClick={() => onSelectTab('bulletin')}>
            <span>Read Details</span>
            <ArrowRight size={15} />
          </button>
        </section>
      )}

      {/* Stats KPI Grid */}
      <section className="stats-kpi-grid">
        <div className="kpi-card tone-indigo" onClick={() => onSelectTab('tickets')}>
          <div className="kpi-top">
            <span className="kpi-label">TOTAL REQUESTS</span>
            <div className="kpi-icon-wrap"><Ticket size={18} /></div>
          </div>
          <div className="kpi-value">{stats.total}</div>
          <div className="kpi-footer">
            <span>All campus support cases</span>
            <ArrowUpRight size={14} />
          </div>
        </div>

        <div className="kpi-card tone-amber" onClick={() => onSelectTab('tickets')}>
          <div className="kpi-top">
            <span className="kpi-label">AWAITING RESPONSE</span>
            <div className="kpi-icon-wrap"><Clock3 size={18} /></div>
          </div>
          <div className="kpi-value">{stats.submitted}</div>
          <div className="kpi-footer">
            <span>Needs staff assignment</span>
            <span className="kpi-pill alert">Pending</span>
          </div>
        </div>

        <div className="kpi-card tone-blue" onClick={() => onSelectTab('tickets')}>
          <div className="kpi-top">
            <span className="kpi-label">IN PROGRESS</span>
            <div className="kpi-icon-wrap"><Activity size={18} /></div>
          </div>
          <div className="kpi-value">{stats.in_progress}</div>
          <div className="kpi-footer">
            <span>Technicians on duty</span>
            <span className="kpi-pill active">Resolving</span>
          </div>
        </div>

        <div className="kpi-card tone-emerald" onClick={() => onSelectTab('tickets')}>
          <div className="kpi-top">
            <span className="kpi-label">RESOLVED TICKETS</span>
            <div className="kpi-icon-wrap"><CheckCircle2 size={18} /></div>
          </div>
          <div className="kpi-value">{stats.resolved}</div>
          <div className="kpi-footer">
            <span>Closed successfully</span>
            <span className="kpi-pill success">Fixed</span>
          </div>
        </div>

        <div className="kpi-card tone-purple" onClick={() => onSelectTab('bulletin')}>
          <div className="kpi-top">
            <span className="kpi-label">OFFICIAL NOTICES</span>
            <div className="kpi-icon-wrap"><Calendar size={18} /></div>
          </div>
          <div className="kpi-value">{stats.total_announcements}</div>
          <div className="kpi-footer">
            <span>Events & circulars</span>
            <ArrowUpRight size={14} />
          </div>
        </div>

        <div className="kpi-card tone-rose" onClick={() => onSelectTab('community')}>
          <div className="kpi-top">
            <span className="kpi-label">COMMUNITY MESSAGES</span>
            <div className="kpi-icon-wrap"><MessageSquare size={18} /></div>
          </div>
          <div className="kpi-value">{stats.total_messages}</div>
          <div className="kpi-footer">
            <span>Active student chat</span>
            <span className="kpi-pill live">Live</span>
          </div>
        </div>
      </section>

      {/* Main Dual Columns Section */}
      <div className="overview-dual-grid">
        {/* Left Column: Recent Support Issues */}
        <section className="overview-panel">
          <div className="panel-header">
            <div>
              <div className="panel-kicker">SUPPORT DESK</div>
              <h3 className="panel-title">Recent Campus Requests</h3>
            </div>
            <button className="panel-more-btn" onClick={() => onSelectTab('tickets')}>
              <span>View all ({requests.length})</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="overview-tickets-list">
            {recentRequests.length === 0 ? (
              <div className="empty-widget">
                <Ticket size={32} />
                <p>No recent requests logged.</p>
              </div>
            ) : (
              recentRequests.map(item => (
                <div
                  key={item.id}
                  className="overview-ticket-item"
                  onClick={() => onSelectTicket(item)}
                >
                  <div className="item-left">
                    <span className="item-category-icon">
                      {getCategoryIcon(item.category)}
                    </span>
                    <div className="item-info">
                      <div className="item-title-row">
                        <span className="item-id">CC-{String(item.id).padStart(4, '0')}</span>
                        <strong className="item-title">{item.title}</strong>
                      </div>
                      <div className="item-meta-row">
                        <span className="item-loc">
                          <MapPin size={12} />
                          {item.location}
                        </span>
                        <span className="item-dot">•</span>
                        <span className="item-reporter">By {item.reporter_name}</span>
                      </div>
                    </div>
                  </div>

                  <div className="item-right">
                    <span className={`badge-priority priority-${item.priority.toLowerCase()}`}>
                      {item.priority}
                    </span>
                    <span className={`badge-status status-${item.status.toLowerCase().replace(' ', '-')}`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Right Column: Upcoming Bulletins & Events */}
        <section className="overview-panel">
          <div className="panel-header">
            <div>
              <div className="panel-kicker">CAMPUS PULSE</div>
              <h3 className="panel-title">Official Bulletins & Events</h3>
            </div>
            <button className="panel-more-btn" onClick={() => onSelectTab('bulletin')}>
              <span>All Bulletins</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="overview-bulletin-list">
            {upcomingEvents.length === 0 ? (
              <div className="empty-widget">
                <Calendar size={32} />
                <p>No announcements yet.</p>
              </div>
            ) : (
              upcomingEvents.map(post => (
                <div key={post.id} className={`overview-bulletin-card ${post.is_pinned ? 'is-pinned' : ''}`}>
                  <div className="bulletin-header-row">
                    <span className={`bulletin-category-pill cat-${post.category.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
                      {post.category}
                    </span>
                    {post.is_pinned && <span className="pinned-badge">📌 Pinned</span>}
                  </div>
                  <h4 className="bulletin-card-title">{post.title}</h4>
                  <p className="bulletin-card-excerpt">
                    {post.content.slice(0, 140)}...
                  </p>

                  <div className="bulletin-card-footer">
                    {post.event_date && (
                      <span className="event-date-pill">
                        <Calendar size={13} />
                        {post.event_date}
                      </span>
                    )}
                    <span className="author-tag">By {post.author}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Emergency Helplines Quick Banner */}
      <section className="overview-helpline-strip">
        <div className="helpline-left">
          <div className="sos-icon-box">
            <PhoneCall size={22} />
          </div>
          <div>
            <h4>Campus Emergency Response & Helplines</h4>
            <p>Immediate 24/7 medical response, security gate, hostel wardens, and student counseling.</p>
          </div>
        </div>
        <div className="helpline-right">
          <div className="helpline-samples">
            <span className="quick-num">Ambulance: <strong>+91 98765 11001</strong></span>
            <span className="quick-num">Security Gate: <strong>+91 98765 11002</strong></span>
          </div>
          <button className="view-helplines-btn" onClick={onOpenHelplineModal}>
            <span>All Helplines & SOS</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </section>
    </div>
  );
};
