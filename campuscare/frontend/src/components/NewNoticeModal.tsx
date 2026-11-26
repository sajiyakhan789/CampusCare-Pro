import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  Megaphone,
  Pin,
  Send,
  User,
  X
} from 'lucide-react';
import { createBulletinPost } from '../api';

interface NewNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => Promise<void>;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  isAdmin: boolean;
}

const BULLETIN_CATEGORIES = [
  'General Notice',
  'Urgent Alert',
  'Event',
  'Academic',
  'Placement',
  'Hostel & Living',
  'Maintenance'
];

export const NewNoticeModal: React.FC<NewNoticeModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  showToast,
  isAdmin,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Event');
  const [priority, setPriority] = useState('Normal');
  const [content, setContent] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [venue, setVenue] = useState('');
  const [author, setAuthor] = useState('Campus Administration');
  const [isPinned, setIsPinned] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      showToast('Please provide a title and announcement content.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      await createBulletinPost({
        title: title.trim(),
        content: content.trim(),
        category,
        priority,
        event_date: eventDate.trim() || undefined,
        venue: venue.trim() || undefined,
        author: author.trim() || 'Campus Administration',
        is_pinned: isPinned,
      });

      showToast('Announcement posted to Bulletin Board!', 'success');
      onClose();
      await onSuccess();
      // Reset form
      setTitle('');
      setContent('');
      setEventDate('');
      setVenue('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to post notice', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-header-text">
            <div className="modal-kicker">OFFICIAL CAMPUS BROADCAST</div>
            <h3 className="modal-title">Publish Bulletin Announcement or Event</h3>
          </div>
          <button className="btn-modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Title */}
          <div className="form-group">
            <label className="field-label">
              Announcement Headline <span className="req">*</span>
            </label>
            <input
              type="text"
              required
              minLength={5}
              maxLength={200}
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Annual Campus Tech Fest 'INNOVENTUM 2026' Registrations Open"
              className="form-input"
            />
          </div>

          {/* Two Cols: Category & Priority */}
          <div className="form-two-cols">
            <div className="form-group">
              <label className="field-label">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="form-select"
              >
                {BULLETIN_CATEGORIES.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="field-label">Priority</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value)}
                className="form-select"
              >
                <option value="Normal">Normal Notice</option>
                <option value="High">High Importance</option>
                <option value="Urgent">Urgent / Emergency Advisory</option>
              </select>
            </div>
          </div>

          {/* Optional Event Date & Venue */}
          <div className="form-two-cols">
            <div className="form-group">
              <label className="field-label">Event Date / Schedule (Optional)</label>
              <div className="location-input-wrap">
                <Calendar size={15} className="loc-icon" />
                <input
                  type="text"
                  value={eventDate}
                  onChange={e => setEventDate(e.target.value)}
                  placeholder="e.g. Saturday, Nov 21 · 10:00 AM"
                  className="form-input with-icon"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="field-label">Campus Venue / Room (Optional)</label>
              <div className="location-input-wrap">
                <MapPin size={15} className="loc-icon" />
                <input
                  type="text"
                  value={venue}
                  onChange={e => setVenue(e.target.value)}
                  placeholder="e.g. Central Auditorium / Lab 3"
                  className="form-input with-icon"
                />
              </div>
            </div>
          </div>

          {/* Content Description */}
          <div className="form-group">
            <label className="field-label">
              Full Notice Content & Details <span className="req">*</span>
            </label>
            <textarea
              required
              minLength={10}
              maxLength={5000}
              rows={5}
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Write the full circular, eligibility criteria, timings, contact instructions..."
              className="form-textarea"
            />
          </div>

          {/* Author / Department and Pinned Checkbox */}
          <div className="form-two-cols align-center">
            <div className="form-group">
              <label className="field-label">Posting Authority / Department</label>
              <input
                type="text"
                value={author}
                onChange={e => setAuthor(e.target.value)}
                placeholder="e.g. Office of Dean Student Welfare"
                className="form-input"
              />
            </div>

            <div className="form-group checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={e => setIsPinned(e.target.checked)}
                />
                <span className="checkbox-custom" />
                <span>Pin notice to top of Bulletin Board</span>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="modal-actions-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={16} className="spinner" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Send size={16} />
                  <span>Publish Announcement</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
