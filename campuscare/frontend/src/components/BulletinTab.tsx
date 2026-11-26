import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  Megaphone,
  Pin,
  PinOff,
  Plus,
  Search,
  Sparkles,
  Trash2,
  User,
  X
} from 'lucide-react';
import { BulletinPost } from '../types';
import { deleteBulletinPost, toggleBulletinInterest, toggleBulletinPin } from '../api';

interface BulletinTabProps {
  bulletins: BulletinPost[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onOpenNewNoticeModal: () => void;
  isAdmin: boolean;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const BULLETIN_CATEGORIES = [
  'All',
  'Urgent Alert',
  'Event',
  'Academic',
  'Placement',
  'Hostel & Living',
  'Maintenance'
];

export const BulletinTab: React.FC<BulletinTabProps> = ({
  bulletins,
  loading,
  onRefresh,
  onOpenNewNoticeModal,
  isAdmin,
  showToast,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [interestedMap, setInterestedMap] = useState<Record<number, boolean>>({});

  const filteredBulletins = useMemo(() => {
    return bulletins.filter(post => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.content.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q) ||
        (post.venue && post.venue.toLowerCase().includes(q));

      const matchCategory =
        selectedCategory === 'All' ||
        post.category.toLowerCase().includes(selectedCategory.toLowerCase());

      return matchSearch && matchCategory;
    });
  }, [bulletins, search, selectedCategory]);

  const handleInterest = async (id: number) => {
    try {
      setInterestedMap(prev => ({ ...prev, [id]: !prev[id] }));
      await toggleBulletinInterest(id);
      showToast('Marked as interested!', 'success');
      await onRefresh();
    } catch {
      showToast('Could not register interest', 'error');
    }
  };

  const handleTogglePin = async (id: number) => {
    try {
      await toggleBulletinPin(id);
      showToast('Updated pin status', 'success');
      await onRefresh();
    } catch {
      showToast('Failed to toggle pin', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to remove this bulletin post?')) return;
    try {
      await deleteBulletinPost(id);
      showToast('Announcement removed', 'info');
      await onRefresh();
    } catch {
      showToast('Failed to delete post', 'error');
    }
  };

  const formatRelativeTime = (timeStr: string) => {
    const mins = Math.max(0, Math.floor((Date.now() - new Date(timeStr).getTime()) / 60000));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
    return `${Math.floor(mins / 1440)}d ago`;
  };

  return (
    <div className="bulletin-page-container">
      {/* Header and CTA */}
      <div className="bulletin-header-row">
        <div>
          <div className="section-kicker">OFFICIAL CAMPUS NOTICE BOARD</div>
          <h2 className="section-title">Campus Bulletin & Events</h2>
          <p className="section-subtitle">
            Authoritative circulars, workshop schedules, placement drives, exams, and emergency advisories.
          </p>
        </div>

        <div className="bulletin-actions">
          <button className="btn-primary" onClick={onOpenNewNoticeModal}>
            <Plus size={16} />
            <span>Post Notice / Event</span>
          </button>
        </div>
      </div>

      {/* Toolbar & Filters */}
      <div className="bulletin-toolbar">
        <div className="search-bar-wrap">
          <Search size={17} className="search-icon" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search circulars, events, venues, keywords..."
            className="search-input"
          />
          {search && (
            <button className="clear-search-btn" onClick={() => setSearch('')}>
              <X size={14} />
            </button>
          )}
        </div>

        <div className="category-chips-strip">
          {BULLETIN_CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === 'Urgent Alert' && '🚨 '}
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Admin Notice Banner if in Student Mode */}
      {!isAdmin && (
        <div className="student-hint-banner">
          <Sparkles size={16} />
          <span>Viewing as Student. Switch to Staff / Admin in the top bar to pin or delete notices.</span>
        </div>
      )}

      {/* Posts Grid */}
      <div className="bulletin-grid">
        {loading ? (
          <div className="bulletin-loading-box">
            <p>Loading circulars and campus events...</p>
          </div>
        ) : filteredBulletins.length === 0 ? (
          <div className="empty-bulletin-box">
            <Megaphone size={42} className="empty-icon" />
            <h3>No bulletins matching criteria</h3>
            <p>Try clearing your search query or selecting another category.</p>
            <button className="btn-primary" onClick={onOpenNewNoticeModal}>
              <Plus size={15} />
              <span>Create Announcement</span>
            </button>
          </div>
        ) : (
          filteredBulletins.map(post => {
            const isUrgent = post.priority === 'Urgent' || post.category.includes('Urgent');
            const isLiked = interestedMap[post.id];

            return (
              <article
                key={post.id}
                className={`bulletin-card ${post.is_pinned ? 'card-pinned' : ''} ${isUrgent ? 'card-urgent' : ''}`}
              >
                {/* Card Top Ribbon */}
                <div className="card-top-bar">
                  <div className="card-tags-left">
                    <span className={`cat-pill cat-${post.category.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
                      {post.category}
                    </span>
                    {post.is_pinned && (
                      <span className="pinned-pill">
                        <Pin size={12} />
                        Pinned Notice
                      </span>
                    )}
                    {isUrgent && (
                      <span className="urgent-flag-pill">
                        <AlertCircle size={12} />
                        High Priority
                      </span>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="admin-post-controls">
                      <button
                        className="btn-icon-sm"
                        onClick={() => handleTogglePin(post.id)}
                        title={post.is_pinned ? "Unpin notice" : "Pin to top"}
                      >
                        {post.is_pinned ? <PinOff size={14} /> : <Pin size={14} />}
                      </button>
                      <button
                        className="btn-icon-sm danger"
                        onClick={() => handleDelete(post.id)}
                        title="Delete announcement"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Card Title & Content */}
                <h3 className="card-headline">{post.title}</h3>
                <p className="card-body-text">{post.content}</p>

                {/* Event Schedule Info (if available) */}
                {(post.event_date || post.venue) && (
                  <div className="event-meta-card">
                    {post.event_date && (
                      <div className="meta-item">
                        <Calendar size={14} className="meta-icon" />
                        <span className="meta-val">{post.event_date}</span>
                      </div>
                    )}
                    {post.venue && (
                      <div className="meta-item">
                        <MapPin size={14} className="meta-icon" />
                        <span className="meta-val">{post.venue}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Card Footer */}
                <div className="card-footer-row">
                  <div className="footer-author-box">
                    <User size={13} />
                    <span className="author-name">{post.author}</span>
                    <span className="dot">•</span>
                    <span className="time-posted">{formatRelativeTime(post.created_at)}</span>
                  </div>

                  <button
                    className={`btn-interest ${isLiked ? 'liked' : ''}`}
                    onClick={() => handleInterest(post.id)}
                    title="Mark attendance or interest"
                  >
                    <Heart size={14} className={isLiked ? 'fill-heart' : ''} />
                    <span>Interested ({post.interested_count + (isLiked ? 1 : 0)})</span>
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
