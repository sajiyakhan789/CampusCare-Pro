import React, { useState } from 'react';
import {
  AlertTriangle,
  Building,
  CheckCircle2,
  HelpCircle,
  Loader2,
  MapPin,
  Send,
  Ticket,
  X
} from 'lucide-react';
import { Priority } from '../types';
import { createSupportRequest } from '../api';

interface NewTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => Promise<void>;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const CATEGORIES = [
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
  'Medical & Health',
  'Other'
];

const LOCATION_SUGGESTIONS = [
  'Central Library 2nd Floor',
  'Hostel Block A, Room 102',
  'Hostel Block C, 3rd Floor',
  'Academic Block 1, Room 302',
  'Computer Center Lab 4',
  'Campus Cafeteria & Mess'
];

export const NewTicketModal: React.FC<NewTicketModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  showToast,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('IT & Wi-Fi');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState(() => localStorage.getItem('cc_user_name') || '');
  const [reporterEmail, setReporterEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !location.trim() || !reporterName.trim() || !reporterEmail.trim()) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      await createSupportRequest({
        title: title.trim(),
        category,
        priority,
        location: location.trim(),
        description: description.trim(),
        reporter_name: reporterName.trim(),
        reporter_email: reporterEmail.trim(),
      });

      // Save reporter name for convenience
      localStorage.setItem('cc_user_name', reporterName.trim());

      showToast('Support ticket logged successfully!', 'success');
      onClose();
      await onSuccess();
      // Reset form
      setTitle('');
      setLocation('');
      setDescription('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not submit ticket', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-header-text">
            <div className="modal-kicker">CAMPUS INCIDENT DISPATCH</div>
            <h3 className="modal-title">Log New Support Request</h3>
          </div>
          <button className="btn-modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Title */}
          <div className="form-group">
            <label className="field-label">
              Issue Headline / Summary <span className="req">*</span>
            </label>
            <input
              type="text"
              required
              minLength={5}
              maxLength={150}
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Wi-Fi router down in Library 2nd Floor reading hall"
              className="form-input"
            />
          </div>

          {/* Two Columns: Category & Priority */}
          <div className="form-two-cols">
            <div className="form-group">
              <label className="field-label">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="form-select"
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="field-label">Priority Level</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as Priority)}
                className="form-select"
              >
                <option value="Low">Low - Minor inconvenience</option>
                <option value="Medium">Medium - Regular priority</option>
                <option value="High">High - Significant disruption</option>
                <option value="Urgent">Urgent - Emergency / Safety</option>
              </select>
            </div>
          </div>

          {/* Location & Quick chips */}
          <div className="form-group">
            <label className="field-label">
              Campus Location <span className="req">*</span>
            </label>
            <div className="location-input-wrap">
              <MapPin size={16} className="loc-icon" />
              <input
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="e.g. Hostel Block B, Room 204 or Lab 3"
                className="form-input with-icon"
              />
            </div>
            {/* Quick chips */}
            <div className="quick-loc-chips">
              <span className="chips-hint">Suggested:</span>
              {LOCATION_SUGGESTIONS.map(sug => (
                <button
                  type="button"
                  key={sug}
                  className="loc-chip"
                  onClick={() => setLocation(sug)}
                >
                  {sug}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="field-label">
              Detailed Description <span className="req">*</span>
            </label>
            <textarea
              required
              minLength={10}
              maxLength={3000}
              rows={4}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe what happened, error codes or symptoms, when it started..."
              className="form-textarea"
            />
          </div>

          {/* Reporter details */}
          <div className="form-two-cols">
            <div className="form-group">
              <label className="field-label">
                Your Full Name <span className="req">*</span>
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={reporterName}
                onChange={e => setReporterName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="field-label">
                College Email <span className="req">*</span>
              </label>
              <input
                type="email"
                required
                value={reporterEmail}
                onChange={e => setReporterEmail(e.target.value)}
                placeholder="e.g. student@campus.edu"
                className="form-input"
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="modal-actions-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={16} className="spinner" />
                  <span>Logging Ticket...</span>
                </>
              ) : (
                <>
                  <Send size={16} />
                  <span>Submit Ticket</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
