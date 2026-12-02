import React from 'react';
import { Calendar, Clock } from 'lucide-react';
import { formatDate, formatDateTime, isDateExpired } from '../utils/dateFormatter';

export const NoticeCard = ({ notice, contentRef }) => {
  if (!notice) return null;

  const isExpired = isDateExpired(notice.expiryDate);

  return (
    <article className="public-notice-card">
      <header className="card-header">
        <div className="card-badge-row">
          {notice.expiryDate && (
            <span className={`expiry-pill ${isExpired ? 'expired' : ''}`}>
              <Clock size={15} />
              <span>
                {isExpired
                  ? 'Expired'
                  : `Valid till: ${formatDate(notice.expiryDate)}`}
              </span>
            </span>
          )}
        </div>

        <h1 className="notice-card-title">{notice.title}</h1>

        <div className="card-meta-row">
          <span className="card-meta-item">
            <Calendar size={15} />
            <span>Posted: {formatDateTime(notice.createdAt)}</span>
          </span>
          {notice.createdBy && (
            <span className="card-meta-item">
              <span>By: {notice.createdBy.name || 'Administration'}</span>
            </span>
          )}
        </div>
      </header>

      {/* Scrollable Content Pane */}
      <section className="card-content-pane" ref={contentRef} tabIndex={0}>
        <div className="card-description-text">
          {notice.description.split('\n').map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
      </section>

      <footer className="card-footer-tip">
        <span className="card-tip-text">
          💡 Wave hand or use arrow keys: <b>←</b> (Prev), <b>→</b> (Next), <b>↑</b> (Scroll), <b>↓</b> (Hide)
        </span>
      </footer>
    </article>
  );
};

export default NoticeCard;
