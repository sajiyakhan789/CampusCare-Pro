import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Download,
  Filter,
  Layers,
  LifeBuoy,
  Loader2,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  Send,
  Shield,
  SlidersHorizontal,
  Trash2,
  User,
  Wifi,
  Wrench,
  X
} from 'lucide-react';
import { Priority, Status, SupportRequest, TicketComment } from '../types';
import { addTicketComment, deleteSupportRequest, fetchRequestDetail, updateRequestStatus } from '../api';

interface TicketsTabProps {
  requests: SupportRequest[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onOpenNewTicketModal: () => void;
  isAdmin: boolean;
  selectedTicket: SupportRequest | null;
  setSelectedTicket: (ticket: SupportRequest | null) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const CATEGORIES = [
  'All',
  'IT & Wi-Fi',
  'Hostel',
  'Classroom',
  'Electrical',
  'Water & Plumbing',
  'Cleanliness',
  'Security',
  'Labs & Equipment',
  'Cafeteria & Mess',
  'Library',
  'Other'
];

export const TicketsTab: React.FC<TicketsTabProps> = ({
  requests,
  loading,
  onRefresh,
  onOpenNewTicketModal,
  isAdmin,
  selectedTicket,
  setSelectedTicket,
  showToast,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedPriority, setSelectedPriority] = useState('All');

  // Detail drawer states
  const [activeDetail, setActiveDetail] = useState<SupportRequest | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [commentAuthor, setCommentAuthor] = useState(isAdmin ? 'Campus Staff' : 'Student Reporter');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [assigneeInput, setAssigneeInput] = useState('');
  const [resolutionInput, setResolutionInput] = useState('');

  // Handle external selection from Overview
  React.useEffect(() => {
    if (selectedTicket) {
      void openTicketDetail(selectedTicket.id);
      setSelectedTicket(null);
    }
  }, [selectedTicket]);

  const openTicketDetail = async (id: number) => {
    try {
      setLoadingDetail(true);
      const detail = await fetchRequestDetail(id);
      setActiveDetail(detail);
      setAssigneeInput(detail.assigned_to || '');
      setResolutionInput(detail.resolution_notes || '');
    } catch {
      showToast('Could not load ticket details', 'error');
    } finally {
      setLoadingDetail(false);
    }
  };

  const filteredRequests = useMemo(() => {
    return requests.filter(item => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.reporter_name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);

      const matchCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchStatus = selectedStatus === 'All' || item.status === selectedStatus;
      const matchPriority = selectedPriority === 'All' || item.priority === selectedPriority;

      return matchSearch && matchCategory && matchStatus && matchPriority;
    });
  }, [requests, search, selectedCategory, selectedStatus, selectedPriority]);

  const handleStatusChange = async (id: number, newStatus: Status) => {
    try {
      setUpdatingStatus(true);
      await updateRequestStatus(id, { status: newStatus });
      showToast(`Ticket #${id} status changed to ${newStatus}`, 'success');
      await onRefresh();
      if (activeDetail && activeDetail.id === id) {
        await openTicketDetail(id);
      }
    } catch {
      showToast('Failed to update status', 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleUpdateAssignment = async () => {
    if (!activeDetail) return;
    try {
      setUpdatingStatus(true);
      await updateRequestStatus(activeDetail.id, {
        assigned_to: assigneeInput,
        resolution_notes: resolutionInput,
      });
      showToast(`Updated assignment details for #${activeDetail.id}`, 'success');
      await onRefresh();
      await openTicketDetail(activeDetail.id);
    } catch {
      showToast('Failed to update assignment', 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDetail || !newComment.trim()) return;

    try {
      setIsSubmittingComment(true);
      await addTicketComment(activeDetail.id, {
        author_name: commentAuthor.trim() || 'Campus Citizen',
        author_role: isAdmin ? 'Staff / Tech' : 'Student',
        comment: newComment.trim(),
      });
      setNewComment('');
      showToast('Update posted to ticket thread', 'success');
      await openTicketDetail(activeDetail.id);
      await onRefresh();
    } catch {
      showToast('Failed to post update', 'error');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteTicket = async (id: number) => {
    if (!confirm(`Are you sure you want to delete ticket #${id}?`)) return;
    try {
      await deleteSupportRequest(id);
      showToast(`Ticket #${id} deleted`, 'info');
      setActiveDetail(null);
      await onRefresh();
    } catch {
      showToast('Failed to delete ticket', 'error');
    }
  };

  const exportCsv = () => {
    const headers = ['ID', 'Title', 'Category', 'Location', 'Reporter', 'Email', 'Priority', 'Status', 'Assigned To', 'Created'];
    const rows = filteredRequests.map(r => [
      `CC-${String(r.id).padStart(4, '0')}`,
      r.title,
      r.category,
      r.location,
      r.reporter_name,
      r.reporter_email,
      r.priority,
      r.status,
      r.assigned_to || 'Unassigned',
      new Date(r.created_at).toLocaleString(),
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replaceAll('"', '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `campuscare-tickets-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Exported tickets to CSV', 'success');
  };

  const formatRelativeTime = (timeStr: string) => {
    const mins = Math.max(0, Math.floor((Date.now() - new Date(timeStr).getTime()) / 60000));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
    return `${Math.floor(mins / 1440)}d ago`;
  };

  const getCategoryIcon = (category: string) => {
    if (category.includes('Wi-Fi')) return <Wifi size={16} />;
    if (category.includes('Hostel')) return <Building2 size={16} />;
    if (category.includes('Classroom')) return <BookOpen size={16} />;
    return <Wrench size={16} />;
  };

  return (
    <div className="tickets-page-container">
      {/* Top Banner and Actions */}
      <div className="tickets-header-row">
        <div>
          <div className="section-kicker">CAMPUS ISSUE RESOLUTION</div>
          <h2 className="section-title">Support Desk & Incident Tracker</h2>
          <p className="section-subtitle">
            Submit, prioritize, assign, and track technical & facility concerns across the university.
          </p>
        </div>

        <div className="tickets-cta-group">
          <button className="btn-secondary" onClick={exportCsv} title="Download CSV report">
            <Download size={16} />
            <span>Export CSV</span>
          </button>
          <button className="btn-primary" onClick={onOpenNewTicketModal}>
            <Plus size={16} />
            <span>Create New Ticket</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="tickets-toolbar">
        {/* Search */}
        <div className="search-bar-wrap">
          <Search size={17} className="search-icon" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tickets by title, location, reporter..."
            className="search-input"
          />
          {search && (
            <button className="clear-search-btn" onClick={() => setSearch('')}>
              <X size={14} />
            </button>
          )}
        </div>

        {/* Dropdowns */}
        <div className="toolbar-selects">
          <div className="select-pill">
            <span className="select-label">Status:</span>
            <select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          <div className="select-pill">
            <span className="select-label">Priority:</span>
            <select value={selectedPriority} onChange={e => setSelectedPriority(e.target.value)}>
              <option value="All">All Priorities</option>
              <option value="Urgent">Urgent Priority</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills Strip */}
      <div className="category-chips-strip">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Tickets Table / List */}
      <div className="tickets-table-card">
        <div className="table-meta-bar">
          <span>
            Showing <strong>{filteredRequests.length}</strong> of <strong>{requests.length}</strong> support requests
          </span>
          {isAdmin && <span className="admin-mode-pill">🛡️ Admin Controls Active (Edit Status & Assign)</span>}
        </div>

        {loading ? (
          <div className="loading-state-box">
            <Loader2 size={30} className="spinner" />
            <p>Fetching campus support requests from database...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="empty-tickets-state">
            <LifeBuoy size={44} className="empty-icon" />
            <h3>No tickets found</h3>
            <p>Try adjusting your search query, status filters, or create a new request.</p>
            <button className="btn-primary" onClick={onOpenNewTicketModal}>
              <Plus size={16} />
              <span>Report First Issue</span>
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="tickets-table">
              <thead>
                <tr>
                  <th>TICKET ID</th>
                  <th>ISSUE & LOCATION</th>
                  <th>CATEGORY</th>
                  <th>PRIORITY</th>
                  <th>STATUS</th>
                  <th>ASSIGNED TO</th>
                  <th>REPORTED</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map(item => (
                  <tr key={item.id} className="ticket-row" onClick={() => openTicketDetail(item.id)}>
                    <td className="col-id">
                      <span className="ticket-badge-id">CC-{String(item.id).padStart(4, '0')}</span>
                    </td>

                    <td className="col-issue">
                      <div className="issue-text-wrap">
                        <strong className="ticket-item-title">{item.title}</strong>
                        <div className="ticket-item-sub">
                          <span className="ticket-loc">
                            <MapPin size={12} />
                            {item.location}
                          </span>
                          <span className="dot">•</span>
                          <span className="ticket-reporter">By {item.reporter_name}</span>
                        </div>
                      </div>
                    </td>

                    <td className="col-category">
                      <span className="cat-cell">
                        {getCategoryIcon(item.category)}
                        <span>{item.category}</span>
                      </span>
                    </td>

                    <td className="col-priority">
                      <span className={`badge-priority priority-${item.priority.toLowerCase()}`}>
                        <span className="priority-dot" />
                        {item.priority}
                      </span>
                    </td>

                    <td className="col-status" onClick={e => e.stopPropagation()}>
                      {isAdmin ? (
                        <select
                          className={`status-select status-${item.status.toLowerCase().replace(' ', '-')}`}
                          value={item.status}
                          onChange={e => void handleStatusChange(item.id, e.target.value as Status)}
                        >
                          <option value="Submitted">Submitted</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Closed">Closed</option>
                        </select>
                      ) : (
                        <span className={`badge-status status-${item.status.toLowerCase().replace(' ', '-')}`}>
                          {item.status}
                        </span>
                      )}
                    </td>

                    <td className="col-assigned">
                      {item.assigned_to ? (
                        <span className="assigned-text">
                          <User size={13} />
                          {item.assigned_to}
                        </span>
                      ) : (
                        <span className="unassigned-text">Unassigned</span>
                      )}
                    </td>

                    <td className="col-time">
                      <span className="time-text">{formatRelativeTime(item.created_at)}</span>
                    </td>

                    <td className="col-action" onClick={e => e.stopPropagation()}>
                      <button
                        className="btn-view-ticket"
                        onClick={() => openTicketDetail(item.id)}
                        title="View conversation and details"
                      >
                        <span>Details</span>
                        <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ticket Detail Drawer / Modal */}
      {activeDetail && (
        <div className="drawer-overlay" onClick={() => setActiveDetail(null)}>
          <div className="drawer-panel" onClick={e => e.stopPropagation()}>
            {/* Drawer Header */}
            <div className="drawer-header">
              <div>
                <div className="drawer-kicker">
                  <span>TICKET CC-{String(activeDetail.id).padStart(4, '0')}</span>
                  <span className={`badge-priority priority-${activeDetail.priority.toLowerCase()}`}>
                    {activeDetail.priority}
                  </span>
                </div>
                <h3 className="drawer-title">{activeDetail.title}</h3>
              </div>
              <button className="btn-close-drawer" onClick={() => setActiveDetail(null)}>
                <X size={20} />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="drawer-body">
              {/* Status Workflow Progress Stepper */}
              <div className="workflow-stepper">
                {(['Submitted', 'In Progress', 'Resolved', 'Closed'] as Status[]).map((step, idx) => {
                  const statusOrder = ['Submitted', 'In Progress', 'Resolved', 'Closed'];
                  const currentIdx = statusOrder.indexOf(activeDetail.status);
                  const isDone = currentIdx >= idx;
                  const isCurrent = activeDetail.status === step;

                  return (
                    <div
                      key={step}
                      className={`stepper-step ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''}`}
                      onClick={() => isAdmin && void handleStatusChange(activeDetail.id, step)}
                      title={isAdmin ? `Click to move to ${step}` : undefined}
                      style={{ cursor: isAdmin ? 'pointer' : 'default' }}
                    >
                      <div className="stepper-bubble">
                        {isDone ? <CheckCircle2 size={14} /> : idx + 1}
                      </div>
                      <span className="stepper-label">{step}</span>
                    </div>
                  );
                })}
              </div>

              {/* Information Cards Grid */}
              <div className="drawer-info-grid">
                <div className="info-box">
                  <span className="info-label">CATEGORY</span>
                  <div className="info-value">
                    {getCategoryIcon(activeDetail.category)}
                    <span>{activeDetail.category}</span>
                  </div>
                </div>

                <div className="info-box">
                  <span className="info-label">CAMPUS LOCATION</span>
                  <div className="info-value">
                    <MapPin size={15} />
                    <span>{activeDetail.location}</span>
                  </div>
                </div>

                <div className="info-box">
                  <span className="info-label">REPORTER</span>
                  <div className="info-value">
                    <User size={15} />
                    <span>{activeDetail.reporter_name}</span>
                  </div>
                  <span className="info-sub">{activeDetail.reporter_email}</span>
                </div>

                <div className="info-box">
                  <span className="info-label">CREATED AT</span>
                  <div className="info-value">
                    <Calendar size={15} />
                    <span>{new Date(activeDetail.created_at).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Description Box */}
              <div className="drawer-section">
                <h4 className="drawer-section-title">Issue Description</h4>
                <div className="description-card">
                  <p>{activeDetail.description}</p>
                </div>
              </div>

              {/* Admin Staff Assignment & Resolution Box */}
              {isAdmin ? (
                <div className="drawer-section admin-assignment-card">
                  <div className="admin-sec-header">
                    <Shield size={16} />
                    <span>Staff Management & Technical Notes</span>
                  </div>
                  <div className="form-group-row">
                    <label>
                      Assigned Technician / Staff:
                      <input
                        type="text"
                        value={assigneeInput}
                        onChange={e => setAssigneeInput(e.target.value)}
                        placeholder="e.g. Ramesh Kumar (Network Eng)"
                        className="drawer-input"
                      />
                    </label>
                  </div>
                  <div className="form-group-row">
                    <label>
                      Resolution Notes:
                      <textarea
                        rows={2}
                        value={resolutionInput}
                        onChange={e => setResolutionInput(e.target.value)}
                        placeholder="Internal troubleshooting notes, parts replaced..."
                        className="drawer-textarea"
                      />
                    </label>
                  </div>
                  <div className="admin-actions-bar">
                    <button
                      className="btn-primary small"
                      onClick={handleUpdateAssignment}
                      disabled={updatingStatus}
                    >
                      Save Assignment & Notes
                    </button>
                    <button
                      className="btn-danger small"
                      onClick={() => handleDeleteTicket(activeDetail.id)}
                    >
                      <Trash2 size={14} />
                      <span>Delete Ticket</span>
                    </button>
                  </div>
                </div>
              ) : (
                activeDetail.resolution_notes && (
                  <div className="drawer-section">
                    <h4 className="drawer-section-title">Resolution Notes</h4>
                    <div className="resolution-card">
                      <p>{activeDetail.resolution_notes}</p>
                      {activeDetail.assigned_to && (
                        <span className="assigned-by">Handled by: {activeDetail.assigned_to}</span>
                      )}
                    </div>
                  </div>
                )
              )}

              {/* Live Ticket Discussion / Comments Thread */}
              <div className="drawer-section comments-section">
                <div className="comments-header">
                  <div className="flex-row">
                    <MessageSquare size={17} />
                    <h4>Ticket Activity & Discussion</h4>
                  </div>
                  <span className="comments-count">
                    {activeDetail.comments?.length || 0} updates
                  </span>
                </div>

                <div className="comments-list">
                  {!activeDetail.comments || activeDetail.comments.length === 0 ? (
                    <div className="no-comments-box">
                      <p>No comments on this ticket yet. Leave an update below.</p>
                    </div>
                  ) : (
                    activeDetail.comments.map(c => (
                      <div key={c.id} className="comment-bubble">
                        <div className="comment-meta">
                          <strong className="comment-author">{c.author_name}</strong>
                          <span className={`role-badge role-${c.author_role.toLowerCase().replace(/[^a-z]/g, '')}`}>
                            {c.author_role}
                          </span>
                          <span className="comment-time">{formatRelativeTime(c.created_at)}</span>
                        </div>
                        <p className="comment-body">{c.comment}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Comment Box */}
                <form onSubmit={handleAddComment} className="comment-form">
                  <div className="author-inputs-row">
                    <input
                      type="text"
                      value={commentAuthor}
                      onChange={e => setCommentAuthor(e.target.value)}
                      placeholder="Your Name / Handle"
                      className="comment-author-input"
                      required
                    />
                  </div>
                  <div className="comment-input-row">
                    <textarea
                      rows={2}
                      value={newComment}
                      onChange={e => setNewComment(e.target.value)}
                      placeholder="Add an update, note for technician, or reply..."
                      className="comment-textarea"
                      required
                    />
                    <button
                      type="submit"
                      className="btn-send-comment"
                      disabled={isSubmittingComment || !newComment.trim()}
                    >
                      {isSubmittingComment ? <Loader2 size={16} className="spinner" /> : <Send size={16} />}
                      <span>Post</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
