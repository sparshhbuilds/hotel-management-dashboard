import React, { useState, useMemo } from 'react';
import { 
  MessageSquare, 
  Search, 
  CornerDownRight, 
  Send, 
  Check, 
  AlertCircle
} from 'lucide-react';

interface ReviewResponse {
  responder: string;
  role: string;
  text: string;
  date: string;
}

interface Review {
  id: string;
  hotelId: string;
  hotelName: string;
  reviewer: string;
  date: string;
  overallRating: number;
  cleanlinessScore: number;
  title: string;
  comment: string;
  source: string;
  response: ReviewResponse | null;
}

interface ReviewsTabProps {
  reviews: Review[];
  hotels: any[];
  onAddResponse: (reviewId: string, response: { responder: string; role: string; text: string }) => Promise<boolean>;
}

export const ReviewsTab: React.FC<ReviewsTabProps> = ({ 
  reviews, 
  hotels, 
  onAddResponse 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHotel, setSelectedHotel] = useState('all');
  const [selectedRating, setSelectedRating] = useState('all');
  const [selectedSentiment, setSelectedSentiment] = useState('all');

  
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [responderName, setResponderName] = useState('');
  const [responderRole, setResponderRole] = useState('Guest Experience Manager');
  const [responseText, setResponseText] = useState('');
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  
  const filteredReviews = useMemo(() => {
    return reviews.filter(r => {
      
      if (selectedHotel !== 'all' && r.hotelId !== selectedHotel) return false;
      
      
      if (selectedRating !== 'all') {
        const minRating = parseFloat(selectedRating);
        if (r.overallRating < minRating) return false;
      }

      
      if (selectedSentiment !== 'all') {
        if (selectedSentiment === 'cleanliness-complaint' && r.cleanlinessScore >= 7) return false;
        if (selectedSentiment === 'cleanliness-praise' && r.cleanlinessScore < 9) return false;
        if (selectedSentiment === 'has-response' && r.response === null) return false;
        if (selectedSentiment === 'no-response' && r.response !== null) return false;
      }

      
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesName = r.reviewer.toLowerCase().includes(query);
        const matchesComment = r.comment.toLowerCase().includes(query);
        const matchesTitle = r.title.toLowerCase().includes(query);
        const matchesHotel = r.hotelName.toLowerCase().includes(query);
        if (!matchesName && !matchesComment && !matchesTitle && !matchesHotel) return false;
      }

      return true;
    });
  }, [reviews, searchQuery, selectedHotel, selectedRating, selectedSentiment]);

  
  const handleResponseSubmit = async (e: React.FormEvent, reviewId: string) => {
    e.preventDefault();
    if (!responseText.trim()) return;

    setSubmittingId(reviewId);
    const success = await onAddResponse(reviewId, {
      responder: responderName || "Hotel Management",
      role: responderRole,
      text: responseText
    });

    if (success) {
      
      setRespondingId(null);
      setResponseText('');
      setResponderName('');
    }
    setSubmittingId(null);
  };

  const getRatingBadgeClass = (score: number) => {
    if (score >= 8.5) return 'badge-success';
    if (score >= 7.0) return 'badge-warning';
    return 'badge-danger';
  };

  const getCleanlinessClass = (score: number) => {
    if (score >= 9) return 'text-success';
    if (score >= 7) return 'text-warning';
    return 'text-danger';
  };

  return (
    <div className="reviews-tab-container animate-fade-in">
      
      {}
      <div className="tab-header-flex">
        <div>
          <h1 className="tab-title title-gradient">Reviews & Reputation</h1>
          <p className="tab-subtitle">Audit live reviews, monitor guest satisfaction, and submit responses</p>
        </div>
      </div>

      {}
      <div className="glass-card filters-card">
        <div className="filters-grid">
          
          {}
          <div className="filter-item search-box-wrapper">
            <label className="filter-input-label">Search Keywords</label>
            <div className="search-input-container">
              <Search size={16} className="search-icon" />
              <input
                id="review-search-input"
                type="text"
                placeholder="Search names, hotels, review text..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-input search-input"
              />
            </div>
          </div>

          {}
          <div className="filter-item">
            <label className="filter-input-label">Property</label>
            <select
              id="review-hotel-filter"
              value={selectedHotel}
              onChange={(e) => setSelectedHotel(e.target.value)}
              className="form-select"
            >
              <option value="all">All Hotels</option>
              {hotels.map(h => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>

          {}
          <div className="filter-item">
            <label className="filter-input-label">Minimum Rating</label>
            <select
              id="review-rating-filter"
              value={selectedRating}
              onChange={(e) => setSelectedRating(e.target.value)}
              className="form-select"
            >
              <option value="all">Any Rating</option>
              <option value="9">9+ Excellent</option>
              <option value="8">8+ Good</option>
              <option value="7">7+ Fair</option>
              <option value="5">5+ Underperforming</option>
            </select>
          </div>

          {}
          <div className="filter-item">
            <label className="filter-input-label">Audit Tag</label>
            <select
              id="review-sentiment-filter"
              value={selectedSentiment}
              onChange={(e) => setSelectedSentiment(e.target.value)}
              className="form-select"
            >
              <option value="all">All Reviews</option>
              <option value="cleanliness-complaint">Cleanliness Complaint (&lt;7)</option>
              <option value="cleanliness-praise">Cleanliness Praise (&ge;9)</option>
              <option value="has-response">Responded Reviews</option>
              <option value="no-response">Unresponded Reviews</option>
            </select>
          </div>

        </div>
      </div>

      {}
      <div className="reviews-summary-bar">
        <span>Showing <strong>{filteredReviews.length}</strong> of <strong>{reviews.length}</strong> matching reviews</span>
        <div className="legend-flex">
          <span className="legend-item"><span className="dot dot-success" /> Praise (9-10)</span>
          <span className="legend-item"><span className="dot dot-warning" /> Neutral (7-8)</span>
          <span className="legend-item"><span className="dot dot-danger" /> Issue (&lt;7)</span>
        </div>
      </div>

      {}
      <div className="reviews-list">
        {filteredReviews.length === 0 ? (
          <div className="glass-card empty-reviews-card">
            <MessageSquare size={40} className="text-muted" />
            <h3>No matching reviews found</h3>
            <p>Adjust your search criteria or filters to see older logs.</p>
          </div>
        ) : (
          filteredReviews.map((review) => {
            const isCleanlinessIssue = review.cleanlinessScore < 7;
            return (
              <div 
                key={review.id} 
                className={`glass-card review-card ${isCleanlinessIssue ? 'has-issue-border' : ''}`}
                id={`review-card-${review.id}`}
              >
                <div className="review-card-header">
                  <div>
                    <div className="review-meta-line">
                      <strong className="reviewer-name">{review.reviewer}</strong>
                      <span className="bullet-sep">•</span>
                      <span className="review-date">{review.date}</span>
                      <span className="bullet-sep">•</span>
                      <span className="review-hotel-tag">{review.hotelName}</span>
                    </div>
                    <h3 className="review-title">{review.title}</h3>
                  </div>

                  <div className="ratings-block-flex">
                    <div className="rating-block-item">
                      <span className="rating-lbl">Cleanliness</span>
                      <span className={`rating-val ${getCleanlinessClass(review.cleanlinessScore)}`}>
                        {review.cleanlinessScore}/10
                      </span>
                    </div>
                    <div className={`badge ${getRatingBadgeClass(review.overallRating)} overall-rating-badge`}>
                      ★ {review.overallRating}
                    </div>
                  </div>
                </div>

                <div className="review-body">
                  <p className="review-text">"{review.comment}"</p>
                  
                  {isCleanlinessIssue && review.response === null && (
                    <div className="cleanliness-alert-indicator">
                      <AlertCircle size={14} className="text-danger" />
                      <span><strong>Warning:</strong> Cleanliness score under threshold. Immediate manager response required under SLA protocols.</span>
                    </div>
                  )}
                </div>

                {}
                {review.response ? (
                  <div className="response-bubble">
                    <div className="response-icon-arrow">
                      <CornerDownRight size={18} className="text-primary" />
                    </div>
                    <div className="response-content-block">
                      <div className="response-meta-line">
                        <strong className="responder-name">{review.response.responder}</strong>
                        <span className="responder-role">({review.response.role})</span>
                        <span className="bullet-sep">•</span>
                        <span className="response-date">{review.response.date}</span>
                      </div>
                      <p className="response-text">{review.response.text}</p>
                      <div className="sla-badge">
                        <Check size={12} className="text-success" />
                        <span>SLA Compliant Response</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="response-action-block">
                    {respondingId === review.id ? (
                      <form onSubmit={(e) => handleResponseSubmit(e, review.id)} className="response-form animate-fade-in">
                        <div className="form-row-grid">
                          <div>
                            <label className="filter-input-label">Your Name</label>
                            <input 
                              type="text" 
                              placeholder="e.g. Elena Rostova" 
                              value={responderName}
                              onChange={(e) => setResponderName(e.target.value)}
                              className="form-input"
                              required
                            />
                          </div>
                          <div>
                            <label className="filter-input-label">Role</label>
                            <select 
                              value={responderRole}
                              onChange={(e) => setResponderRole(e.target.value)}
                              className="form-select"
                            >
                              <option value="Director of Guest Experience">Director of Guest Experience</option>
                              <option value="Housekeeping Director">Housekeeping Director</option>
                              <option value="Duty Manager">Duty Manager</option>
                              <option value="General Manager">General Manager</option>
                            </select>
                          </div>
                        </div>

                        <div className="form-row">
                          <label className="filter-input-label">Response Text</label>
                          <textarea
                            id={`response-text-${review.id}`}
                            rows={3}
                            placeholder="Write your professional response, detailing the cleaning standards, inspection protocols, and thanking the guest..."
                            value={responseText}
                            onChange={(e) => setResponseText(e.target.value)}
                            className="form-textarea"
                            required
                          />
                        </div>

                        <div className="response-form-actions">
                          <button 
                            type="button" 
                            onClick={() => setRespondingId(null)}
                            className="btn btn-secondary btn-sm"
                          >
                            Cancel
                          </button>
                          <button 
                            type="submit" 
                            disabled={submittingId === review.id}
                            className="btn btn-primary btn-sm"
                            id={`submit-response-${review.id}`}
                          >
                            {submittingId === review.id ? 'Submitting...' : 'Send Response'}
                            <Send size={14} />
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button 
                        onClick={() => {
                          setRespondingId(review.id);
                          setResponseText('');
                          setResponderName('');
                        }}
                        className={`btn btn-sm ${isCleanlinessIssue ? 'btn-outline' : 'btn-secondary'}`}
                        id={`respond-btn-${review.id}`}
                      >
                        <MessageSquare size={14} />
                        Respond as Management
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <style>{`
        .reviews-tab-container {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .filters-card {
          padding: 20px;
        }

        .filters-grid {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: 16px;
        }

        @media (max-width: 900px) {
          .filters-grid {
            grid-template-columns: 1fr;
          }
        }

        .filter-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .filter-input-label {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .search-box-wrapper {
          position: relative;
        }

        .search-input-container {
          position: relative;
          width: 100%;
        }

        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
        }

        .search-input {
          padding-left: 36px;
        }

        .reviews-summary-bar {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          color: var(--text-secondary);
          align-items: center;
          padding: 0 4px;
        }

        .legend-flex {
          display: flex;
          gap: 16px;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          display: inline-block;
        }

        .dot-success { background: var(--success); }
        .dot-warning { background: var(--warning); }
        .dot-danger { background: var(--danger); }

        .reviews-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .review-card {
          border: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .review-card.has-issue-border {
          border-left: 4px solid var(--danger);
        }

        .review-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
        }

        @media (max-width: 600px) {
          .review-card-header {
            flex-direction: column;
            align-items: flex-start;
          }
        }

        .review-meta-line {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .reviewer-name {
          color: #fff;
          font-weight: 600;
        }

        .bullet-sep {
          color: var(--text-muted);
        }

        .review-hotel-tag {
          color: var(--primary);
          font-weight: 500;
        }

        .review-title {
          font-size: 1.1rem;
          color: #fff;
          margin-top: 6px;
        }

        .ratings-block-flex {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .rating-block-item {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }

        .rating-lbl {
          font-size: 0.65rem;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        .rating-val {
          font-size: 0.85rem;
          font-weight: 700;
        }

        .overall-rating-badge {
          font-size: 0.85rem;
          padding: 6px 12px;
          border-radius: var(--radius-sm);
        }

        .review-body {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .review-text {
          font-size: 0.875rem;
          color: var(--text-secondary);
          line-height: 1.5;
          font-style: italic;
        }

        .cleanliness-alert-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          background: rgba(239, 68, 68, 0.05);
          border: 1px solid rgba(239, 68, 68, 0.15);
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          color: var(--text-danger);
        }

        .response-bubble {
          display: flex;
          gap: 16px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 16px;
        }

        .response-content-block {
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex: 1;
        }

        .responder-name {
          color: #fff;
          font-size: 0.8rem;
        }

        .responder-role {
          color: var(--text-muted);
          font-size: 0.75rem;
        }

        .response-text {
          font-size: 0.825rem;
          color: var(--text-secondary);
          line-height: 1.4;
        }

        .sla-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 0.65rem;
          font-weight: 600;
          color: var(--text-success);
          text-transform: uppercase;
          margin-top: 4px;
        }

        .response-action-block {
          border-top: 1px solid rgba(255, 255, 255, 0.04);
          padding-top: 12px;
        }

        .btn-sm {
          padding: 6px 12px;
          font-size: 0.75rem;
          border-radius: var(--radius-sm);
        }

        .response-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: rgba(255, 255, 255, 0.01);
          border: 1px dashed var(--border-color);
          padding: 16px;
          border-radius: var(--radius-md);
        }

        .form-row-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .response-form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
        }

        .empty-reviews-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          padding: 48px;
          text-align: center;
        }
      `}</style>
    </div>
  );
};
