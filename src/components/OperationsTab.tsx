import React, { useState, useMemo } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  AreaChart, 
  Area 
} from 'recharts';
import { 
  ClipboardCheck, 
  UserCheck, 
  Clock, 
  Users, 
  CheckCircle2, 
  Plus, 
  Calendar,
  Sparkles
} from 'lucide-react';

interface OperationsTabProps {
  operationsData: any[];
  hotels: any[];
  onLogAudit: (audit: any) => void;
}

export const OperationsTab: React.FC<OperationsTabProps> = ({ 
  operationsData, 
  hotels,
  onLogAudit
}) => {
  const [selectedHotel, setSelectedHotel] = useState('all');
  const [showLogModal, setShowLogModal] = useState(false);

  
  const [hotelId, setHotelId] = useState(hotels[0]?.id || '');
  const [roomNumber, setRoomNumber] = useState('');
  const [cleanerName, setCleanerName] = useState('');
  const [score, setScore] = useState(95);


  
  const [recentAudits, setRecentAudits] = useState([
    { id: 'aud-101', hotelName: 'Sydney City Stay', room: '1402', cleaner: 'Sarah Jenkins', date: '2026-07-14', score: 98, status: 'PASS' },
    { id: 'aud-102', hotelName: 'Venus Potts Point', room: '304', cleaner: 'Mark Davis', date: '2026-07-13', score: 95, status: 'PASS' },
    { id: 'aud-103', hotelName: 'Venus Surry Hills', room: '102', cleaner: 'Lachlan Smith', date: '2026-07-13', score: 92, status: 'PASS' },
    { id: 'aud-104', hotelName: 'Darling Harbour Hostel - Near ICC', room: '512', cleaner: 'Evelyn White', date: '2026-07-12', score: 78, status: 'FAIL' },
    { id: 'aud-105', hotelName: 'Sydney City Stay', room: '205', cleaner: 'David Miller', date: '2026-07-12', score: 97, status: 'PASS' }
  ]);

  
  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomNumber || !cleanerName) return;

    const selectedHotelObj = hotels.find(h => h.id === hotelId);
    const newAudit = {
      id: `aud-${Date.now()}`,
      hotelName: selectedHotelObj ? selectedHotelObj.name : 'Unknown Hotel',
      room: roomNumber,
      cleaner: cleanerName,
      date: new Date().toISOString().split('T')[0],
      score: Number(score),
      status: Number(score) >= 85 ? 'PASS' : 'FAIL'
    };

    setRecentAudits([newAudit, ...recentAudits]);
    
    
    onLogAudit({
      hotelId,
      score: Number(score),
      passed: Number(score) >= 85
    });

    
    setRoomNumber('');
    setCleanerName('');
    setScore(95);
    setShowLogModal(false);
  };

  
  const filteredOps = useMemo(() => {
    let data = operationsData;
    if (selectedHotel !== 'all') {
      data = data.filter(o => o.hotelId === selectedHotel);
    }
    
    
    const monthlyGroups: { [key: string]: any } = {};
    data.forEach(d => {
      if (!monthlyGroups[d.month]) {
        monthlyGroups[d.month] = {
          month: d.month,
          auditScoreSum: 0,
          complianceRateSum: 0,
          trainingCoverageSum: 0,
          avgCleaningTimeSum: 0,
          staffSum: 0,
          count: 0
        };
      }
      monthlyGroups[d.month].auditScoreSum += d.auditScore;
      monthlyGroups[d.month].complianceRateSum += d.complianceRate;
      monthlyGroups[d.month].trainingCoverageSum += d.trainingCoverage;
      monthlyGroups[d.month].avgCleaningTimeSum += d.avgCleaningTime;
      monthlyGroups[d.month].staffSum += d.housekeepersCount;
      monthlyGroups[d.month].count++;
    });

    return Object.keys(monthlyGroups).sort().map(m => {
      const g = monthlyGroups[m];
      return {
        month: g.month,
        auditScore: parseFloat((g.auditScoreSum / g.count).toFixed(1)),
        complianceRate: parseFloat((g.complianceRateSum / g.count).toFixed(1)),
        trainingCoverage: parseFloat((g.trainingCoverageSum / g.count).toFixed(1)),
        avgCleaningTime: parseFloat((g.avgCleaningTimeSum / g.count).toFixed(1)),
        housekeepersCount: parseFloat((g.staffSum / g.count).toFixed(1))
      };
    });
  }, [operationsData, selectedHotel]);

  
  const stats = useMemo(() => {
    if (filteredOps.length === 0) return null;
    const latest = filteredOps[filteredOps.length - 1];
    return {
      training: latest.trainingCoverage,
      cleaningTime: latest.avgCleaningTime,
      staffCount: latest.housekeepersCount,
      compliance: latest.complianceRate
    };
  }, [filteredOps]);

  return (
    <div className="operations-tab-container animate-fade-in">
      
      {}
      <div className="tab-header-flex">
        <div>
          <h1 className="tab-title title-gradient">Operations & Auditing</h1>
          <p className="tab-subtitle">Track housekeeping duration, inspector compliance logs, and staff training</p>
        </div>

        <div className="action-row-flex">
          <div className="filter-group">
            <label htmlFor="ops-hotel-filter" className="filter-label">Property:</label>
            <select 
              id="ops-hotel-filter"
              value={selectedHotel} 
              onChange={(e) => setSelectedHotel(e.target.value)}
              className="form-select filter-select"
            >
              <option value="all">All Properties</option>
              {hotels.map(h => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>
          
          <button 
            onClick={() => setShowLogModal(true)} 
            className="btn btn-primary"
            id="log-inspection-btn"
          >
            <Plus size={16} />
            Log Inspection
          </button>
        </div>
      </div>

      {}
      {stats && (
        <div className="grid-cols-4">
          <div className="glass-card metric-item-box border-teal">
            <div className="metric-icon-flex text-info">
              <UserCheck size={20} />
              <span className="metric-tag">Staff Trained</span>
            </div>
            <h3 className="metric-number">{stats.training}%</h3>
            <p className="metric-sub">Active staff certified in 2025 sanitation protocols</p>
          </div>
          
          <div className="glass-card metric-item-box border-warning">
            <div className="metric-icon-flex text-warning">
              <Clock size={20} />
              <span className="metric-tag">Avg Clean Time</span>
            </div>
            <h3 className="metric-number">{stats.cleaningTime}m</h3>
            <p className="metric-sub">Average deep cleaning minutes allocated per room</p>
          </div>
          
          <div className="glass-card metric-item-box border-success">
            <div className="metric-icon-flex text-success">
              <ClipboardCheck size={20} />
              <span className="metric-tag">Audit Rating</span>
            </div>
            <h3 className="metric-number">{stats.compliance}%</h3>
            <p className="metric-sub">Quality check compliance rate on initial inspections</p>
          </div>

          <div className="glass-card metric-item-box border-primary">
            <div className="metric-icon-flex text-primary">
              <Users size={20} />
              <span className="metric-tag">Staff Level</span>
            </div>
            <h3 className="metric-number">{stats.staffCount}</h3>
            <p className="metric-sub">Average housekeepers active per property (FTE)</p>
          </div>
        </div>
      )}

      {}
      <div className="grid-cols-2 charts-grid">
        
        {}
        <div className="glass-card chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Quality Output vs. Time Allocation</h3>
            <p className="chart-subtitle">Direct correlation between cleaning minutes per room and inspector audit scores</p>
          </div>
          <div className="chart-container-wrapper">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={filteredOps} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                <YAxis domain={['auto', 100]} stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(6, 8, 20, 0.95)', borderColor: 'rgba(255,255,255,0.1)' }} />
                <Legend />
                <Line name="Avg Cleaning Time (min)" type="monotone" dataKey="avgCleaningTime" stroke="var(--warning)" strokeWidth={2.5} />
                <Line name="Audit Score (%)" type="monotone" dataKey="auditScore" stroke="var(--success)" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-annotation">
            <Sparkles size={14} className="text-warning" />
            <span>Operational Analysis: Increasing average room clean time from 24m to 40m was key to achieving audit ratings above 90%.</span>
          </div>
        </div>

        {}
        <div className="glass-card chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Staff Enablement Effectiveness</h3>
            <p className="chart-subtitle">Sanitation compliance audit pass rate as staff training rolls out</p>
          </div>
          <div className="chart-container-wrapper">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={filteredOps} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTraining" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(6, 8, 20, 0.95)', borderColor: 'rgba(255,255,255,0.1)' }} />
                <Legend />
                <Area name="Staff Training Coverage (%)" type="monotone" dataKey="trainingCoverage" stroke="#a855f7" fillOpacity={1} fill="url(#colorTraining)" strokeWidth={2} />
                <Line name="Compliance Rate (%)" type="monotone" dataKey="complianceRate" stroke="var(--primary)" strokeWidth={2.5} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-annotation">
            <CheckCircle2 size={14} className="text-primary" />
            <span>Skill Impact: Systemic compliance is locked in place only once staff training coverage exceeds a 90% threshold.</span>
          </div>
        </div>

      </div>

      {}
      <div className="glass-card audit-log-card">
        <h3 className="chart-title">Live Quality Assurance Audit Logs</h3>
        <p className="chart-subtitle">Real-time room inspections synced from supervisors mobile audit devices</p>

        <div className="table-responsive" style={{ marginTop: '16px' }}>
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Audit ID</th>
                <th>Hotel Property</th>
                <th>Room No.</th>
                <th>Assigned Cleaner</th>
                <th>Inspection Date</th>
                <th>Sanitation Score</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentAudits.map((log) => (
                <tr key={log.id}>
                  <td><code>{log.id}</code></td>
                  <td className="metric-name">{log.hotelName}</td>
                  <td>Room {log.room}</td>
                  <td>{log.cleaner}</td>
                  <td><span className="date-cell"><Calendar size={12} /> {log.date}</span></td>
                  <td><strong>{log.score}%</strong></td>
                  <td>
                    <span className={`badge ${log.status === 'PASS' ? 'badge-success' : 'badge-danger'}`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {}
      {showLogModal && (
        <div className="modal-backdrop">
          <div className="glass-card modal-container animate-fade-in">
            <div className="modal-header">
              <h3>Log QA Room Inspection</h3>
              <p>Record room cleanliness audit scores directly to the operations ledger</p>
            </div>
            
            <form onSubmit={handleLogSubmit} className="modal-form">
              <div className="form-row">
                <label className="filter-input-label">Select Hotel</label>
                <select 
                  value={hotelId} 
                  onChange={(e) => setHotelId(e.target.value)}
                  className="form-select"
                >
                  {hotels.map(h => (
                    <option key={h.id} value={h.id}>{h.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-row-grid">
                <div>
                  <label className="filter-input-label">Room Number</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 204" 
                    value={roomNumber} 
                    onChange={(e) => setRoomNumber(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
                <div>
                  <label className="filter-input-label">Housekeeper Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Liam Walker" 
                    value={cleanerName} 
                    onChange={(e) => setCleanerName(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="form-row slider-row">
                <div className="slider-header">
                  <label className="filter-input-label">Sanitation Score: {score}%</label>
                  <span className={`badge ${score >= 85 ? 'badge-success' : 'badge-danger'}`}>
                    {score >= 85 ? 'PASS' : 'FAIL'}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="50" 
                  max="100" 
                  value={score} 
                  onChange={(e) => setScore(Number(e.target.value))}
                  className="form-slider"
                />
                <span className="slider-hint">Scores &ge; 85% represent passing sanitation audits.</span>
              </div>

              <div className="modal-actions">
                <button 
                  type="button" 
                  onClick={() => setShowLogModal(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  id="submit-log-audit-btn"
                >
                  Submit Audit Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .operations-tab-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .action-row-flex {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        @media (max-width: 768px) {
          .action-row-flex {
            flex-direction: column;
            width: 100%;
            align-items: stretch;
          }
        }

        .metric-item-box {
          display: flex;
          flex-direction: column;
          gap: 8px;
          border-left: 4px solid var(--primary);
          padding: 20px;
        }

        .metric-item-box.border-teal { border-left-color: var(--info); }
        .metric-item-box.border-warning { border-left-color: var(--warning); }
        .metric-item-box.border-success { border-left-color: var(--success); }

        .metric-icon-flex {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .metric-tag {
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-secondary);
        }

        .metric-number {
          font-size: 2rem;
          font-weight: 700;
          color: #fff;
          font-family: var(--font-display);
        }

        .metric-sub {
          font-size: 0.75rem;
          color: var(--text-muted);
          line-height: 1.3;
        }

        .date-cell {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        /* Modal Styles */
        .modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(4, 6, 17, 0.8);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal-container {
          width: 480px;
          max-width: 90%;
          border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
          display: flex;
          flex-direction: column;
          gap: 20px;
          animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .modal-header h3 {
          font-size: 1.25rem;
          color: #fff;
        }

        .modal-header p {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-top: 4px;
        }

        .modal-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-row {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .slider-row {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          padding: 12px;
          border-radius: var(--radius-sm);
        }

        .slider-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .form-slider {
          -webkit-appearance: none;
          width: 100%;
          height: 6px;
          border-radius: var(--radius-full);
          background: rgba(255, 255, 255, 0.1);
          outline: none;
          margin-top: 8px;
        }

        .form-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: var(--primary);
          cursor: pointer;
          box-shadow: 0 0 8px var(--primary);
          transition: transform 0.1s ease;
        }

        .form-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }

        .slider-hint {
          font-size: 0.65rem;
          color: var(--text-muted);
          margin-top: 4px;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 8px;
        }
      `}</style>
    </div>
  );
};
