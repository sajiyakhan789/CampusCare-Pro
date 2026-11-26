import React, { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  PhoneCall,
  ShieldAlert,
  X
} from 'lucide-react';
import { Helpline } from '../types';

interface HelplineModalProps {
  isOpen: boolean;
  onClose: () => void;
  helplines: Helpline[];
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const HelplineModal: React.FC<HelplineModalProps> = ({
  isOpen,
  onClose,
  helplines,
  showToast,
}) => {
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (phone: string) => {
    navigator.clipboard.writeText(phone);
    setCopiedPhone(phone);
    showToast(`Copied ${phone} to clipboard`, 'success');
    setTimeout(() => setCopiedPhone(null), 2500);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog-card modal-large" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-header-text">
            <div className="modal-kicker alert">24/7 CAMPUS EMERGENCY DESK</div>
            <h3 className="modal-title">Emergency Helplines & Rapid Response</h3>
          </div>
          <button className="btn-modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Urgent Banner */}
        <div className="helpline-alert-banner">
          <ShieldAlert size={24} className="banner-icon" />
          <div className="banner-copy">
            <strong>In immediate life safety, medical or fire emergency:</strong>
            <p>
              Contact the Campus Medical Unit directly at <strong>+91 98765 11001</strong> or Security Control Gate at <strong>+91 98765 11002</strong>. Campus ambulances are on standby 24/7.
            </p>
          </div>
        </div>

        {/* Directory Grid */}
        <div className="helplines-directory-grid">
          {helplines.map((item, index) => {
            const isCopied = copiedPhone === item.phone;

            return (
              <div key={index} className="helpline-item-card">
                <div className="card-top">
                  <span className="helpline-cat-tag">{item.category}</span>
                  <a
                    href={`tel:${item.phone.replace(/[^0-9+]/g, '')}`}
                    className="quick-call-btn"
                    title="Direct Call"
                  >
                    <PhoneCall size={14} />
                    <span>Call Now</span>
                  </a>
                </div>

                <h4 className="helpline-name">{item.name}</h4>

                <div className="phone-number-row">
                  <strong className="phone-number">{item.phone}</strong>
                  <button
                    className="copy-phone-btn"
                    onClick={() => handleCopy(item.phone)}
                    title="Copy Phone Number"
                  >
                    {isCopied ? <Check size={14} className="copied" /> : <Copy size={14} />}
                  </button>
                </div>

                <div className="helpline-meta">
                  <div className="meta-line">
                    <Clock size={13} />
                    <span>{item.hours}</span>
                  </div>
                  <div className="meta-line">
                    <MapPin size={13} />
                    <span>{item.location}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="modal-actions-footer">
          <button className="btn-secondary" onClick={onClose}>
            Close Directory
          </button>
        </div>
      </div>
    </div>
  );
};
