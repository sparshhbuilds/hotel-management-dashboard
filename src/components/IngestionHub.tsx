import React, { useState } from 'react';
import { 
  RefreshCw, 
  AlertTriangle, 
  ThumbsUp, 
  RotateCcw, 
  Radio,
  Database
} from 'lucide-react';

interface IngestionHubProps {
  onIngestReview: (review: {
    hotelId: string;
    reviewer: string;
    overallRating: number;
    cleanlinessScore: number;
    title: string;
    comment: string;
  }) => Promise<void>;
  onResetDb: () => Promise<void>;
  onSyncLiveReviews: () => Promise<void>;
  hotels: any[];
}

export const IngestionHub: React.FC<IngestionHubProps> = ({ 
  onIngestReview, 
  onResetDb,
  onSyncLiveReviews,
  hotels 
}) => {
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 4)]);
  };

  const handleSync = async () => {
    if (syncing) return;
    setSyncing(true);
    addLog("Launching real-time scraper on backend...");
    
    setSyncStatus("Connecting...");
    await new Promise(r => setTimeout(r, 800));
    
    setSyncStatus("Scraping Booking.com...");
    addLog("Initializing local Chrome headless browser session.");
    addLog("Navigating to hotel reviews and bypassing WAF rules...");
    
    try {
      await onSyncLiveReviews();
      addLog("Successfully extracted reviews and merged with local database.");
      setSyncStatus("Updating UI...");
      await new Promise(r => setTimeout(r, 600));
      addLog("Live review database synchronized. Charts updated.");
    } catch (err: any) {
      addLog(`Error during sync: ${err.message || err}`);
    } finally {
      setSyncStatus(null);
      setSyncing(false);
    }
  };

  const handleInjectComplaint = async () => {
    const randomHotel = hotels[Math.floor(Math.random() * hotels.length)];
    addLog(`Simulating customer cleanliness alert on Booking.com for ${randomHotel.name}...`);
    
    await onIngestReview({
      hotelId: randomHotel.id,
      reviewer: "Irritated Guest",
      overallRating: 5.5,
      cleanlinessScore: 4,
      title: "Dirty room standards!",
      comment: "Found dust on headboards, stains on the carpet, and hairs in the bathroom. Expected much cleaner housekeeping."
    });
    
    addLog(`Alert: Dirty room reported at ${randomHotel.name}. Action required.`);
  };

  const handleInjectPraise = async () => {
    const randomHotel = hotels[Math.floor(Math.random() * hotels.length)];
    addLog(`Simulating positive guest feedback for ${randomHotel.name}...`);
    
    await onIngestReview({
      hotelId: randomHotel.id,
      reviewer: "Delighted Guest",
      overallRating: 9.8,
      cleanlinessScore: 10,
      title: "Pristine room and sealed door!",
      comment: "The sanitization seal on the door was a wonderful touch. Room was completely spotless and smelled amazingly fresh."
    });
    
    addLog(`Praise: Spotless review recorded for ${randomHotel.name}.`);
  };

  const handleReset = async () => {
    if (!window.confirm("Are you sure you want to reset the database? This will clear all simulated reviews and restore the seed data.")) return;
    addLog("Restoring database to default seeds...");
    await onResetDb();
    addLog("Database reset. Historical charts refreshed.");
  };

  return (
    <div className="glass-card ingestion-hub-wrapper">
      <div className="hub-header">
        <div className="hub-title-flex">
          <Radio className="text-primary animate-pulse" size={18} />
          <h3>Data Ingestion & Ingestion API</h3>
        </div>
        <span className="api-badge">
          <Database size={12} />
          API Connected
        </span>
      </div>

      <p className="hub-desc">
        Simulate real-time Booking.com API syncs, inject complaints or praises to test manager responses, or restore default seed data.
      </p>

      <div className="hub-buttons-grid">
        <button 
          onClick={handleSync} 
          disabled={syncing}
          className="btn btn-primary"
          id="btn-sync-booking"
        >
          <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />
          {syncing ? syncStatus : 'Sync Booking.com'}
        </button>

        <button 
          onClick={handleInjectComplaint} 
          disabled={syncing}
          className="btn btn-outline btn-danger-style"
          id="btn-simulate-complaint"
        >
          <AlertTriangle size={16} />
          Simulate Complaint
        </button>

        <button 
          onClick={handleInjectPraise} 
          disabled={syncing}
          className="btn btn-outline btn-success-style"
          id="btn-simulate-praise"
        >
          <ThumbsUp size={16} />
          Simulate Praise
        </button>

        <button 
          onClick={handleReset} 
          disabled={syncing}
          className="btn btn-secondary"
          id="btn-reset-db"
        >
          <RotateCcw size={16} />
          Reset DB
        </button>
      </div>

      {}
      <div className="sync-logs-console">
        <div className="console-header">Sync Activity Logs (FIFO)</div>
        <div className="console-lines">
          {logs.length === 0 ? (
            <div className="console-empty">No sync activity. Click buttons above to trigger API streams.</div>
          ) : (
            logs.map((log, idx) => (
              <div key={idx} className="console-line">{log}</div>
            ))
          )}
        </div>
      </div>

      <style>{`
        .ingestion-hub-wrapper {
          display: flex;
          flex-direction: column;
          gap: 14px;
          border-color: rgba(99, 102, 241, 0.25);
        }

        .hub-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .hub-title-flex {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .hub-title-flex h3 {
          font-size: 1rem;
          color: #fff;
          font-family: var(--font-display);
        }

        .api-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 0.65rem;
          background: rgba(16, 185, 129, 0.1);
          color: var(--text-success);
          border: 1px solid rgba(16, 185, 129, 0.2);
          padding: 2px 8px;
          border-radius: var(--radius-full);
          font-weight: 600;
          text-transform: uppercase;
        }

        .hub-desc {
          font-size: 0.8rem;
          color: var(--text-secondary);
          line-height: 1.4;
        }

        .hub-buttons-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
        }

        @media (max-width: 768px) {
          .hub-buttons-grid {
            grid-template-columns: 1fr;
          }
        }

        .btn-danger-style {
          color: var(--text-danger);
          border-color: var(--danger);
        }

        .btn-danger-style:hover {
          background: var(--danger-glow);
        }

        .btn-success-style {
          color: var(--text-success);
          border-color: var(--success);
        }

        .btn-success-style:hover {
          background: var(--success-glow);
        }

        .sync-logs-console {
          background: rgba(4, 6, 17, 0.8);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 10px 14px;
          font-family: monospace;
          font-size: 0.7rem;
        }

        .console-header {
          color: var(--text-muted);
          font-weight: 600;
          margin-bottom: 6px;
          text-transform: uppercase;
          font-size: 0.6rem;
          letter-spacing: 0.05em;
        }

        .console-lines {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .console-line {
          color: var(--text-info);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .console-empty {
          color: var(--text-muted);
          font-style: italic;
        }
      `}</style>
    </div>
  );
};
