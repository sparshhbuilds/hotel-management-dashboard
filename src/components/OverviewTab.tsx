import React, { useMemo } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  LineChart, 
  Line
} from 'recharts';
import { 
  Star, 
  Sparkles, 
  Activity, 
  ThumbsUp, 
  CheckCircle,
  AlertTriangle,
  Lightbulb
} from 'lucide-react';
import { StatCard } from './StatCard';

interface OverviewTabProps {
  analyticsData: any;
  hotels: any[];
  selectedHotel: string;
  setSelectedHotel: (hotelId: string) => void;
  selectedRole: string;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  analyticsData,
  hotels,
  selectedHotel,
  setSelectedHotel,
  selectedRole
}) => {
  const { monthlyTrend, performanceComparison } = analyticsData;

  
  const currentStats = useMemo(() => {
    if (!monthlyTrend || monthlyTrend.length === 0) return null;
    
    
    const latest = monthlyTrend[monthlyTrend.length - 1];
    
    return {
      overallRating: latest.overallRating || 0,
      cleanlinessRating: latest.cleanlinessRating || 0,
      auditScore: latest.auditScore || 0,
      complianceRate: latest.complianceRate || 0,
      trainingCoverage: latest.trainingCoverage || 0,
      complaintsResolvedRate: latest.complaintsReceived > 0 
        ? Math.round((latest.complaintsResolved / latest.complaintsReceived) * 100)
        : 100
    };
  }, [monthlyTrend]);

  
  const roleInsight = useMemo(() => {
    const pre = performanceComparison.pre;
    const post = performanceComparison.post;
    
    switch (selectedRole) {
      case 'marketing':
        return {
          title: "Marketing Strategy Insight",
          text: `Booking.com ratings have climbed from a pre-restructure average of ${pre.avgOverallRating} to ${post.avgOverallRating} (+${(post.avgOverallRating - pre.avgOverallRating).toFixed(1)} pts). Promote the 'Pristine Sanitation Guarantee' in marketing campaigns, referencing our 10/10 cleanliness ratings in recent reviews.`,
          icon: Sparkles,
          color: 'var(--primary)'
        };
      case 'sales':
        return {
          title: "Sales Pitch Highlights",
          text: `Cleanliness ratings are now averaging ${post.avgCleanlinessRating}/10, compared to ${pre.avgCleanlinessRating}/10 historically. Leverage the 96%+ sanitation audit scores when bidding for corporate contracts and travel agent partnerships.`,
          icon: ThumbsUp,
          color: 'var(--info)'
        };
      case 'reception':
        return {
          title: "Front Desk Service Tips",
          text: `Guest reviews mentioning room cleanliness issues have dropped by 92% since Q2 2025. When guests check in, highlight that their room has been sanitized and sealed according to our new 100% compliance quality protocols.`,
          icon: Star,
          color: 'var(--warning)'
        };
      case 'admin':
        return {
          title: "Administrative Operations",
          text: `Average cleaning time per room has stabilised at 41 minutes (up from 24 minutes pre-restructure), allowing for deep sanitization. Staffing levels are at 1.2 housekeepers per 8 rooms, maintaining optimal compliance rates.`,
          icon: CheckCircle,
          color: 'var(--success)'
        };
      case 'manager':
      default:
        return {
          title: "Regional Management Audit Overview",
          text: `Compliance rates across the chain rose from ${pre.avgComplianceRate}% to ${post.avgComplianceRate}%, driven by the staff training program (now at ${post.avgTrainingCoverage}% coverage). Maintain audit schedules to ensure no quality slippage in underperforming months.`,
          icon: Activity,
          color: 'var(--success)'
        };
    }
  }, [selectedRole, performanceComparison]);

  const customTooltipFormatter = (value: any, name: any) => {
    if (name === "overallRating" || name === "cleanlinessRating") return [`${value} / 10`, name === "overallRating" ? "Overall Rating" : "Cleanliness Rating"];
    if (name === "auditScore" || name === "complianceRate" || name === "trainingCoverage") return [`${value}%`, name === "auditScore" ? "Audit Score" : name === "complianceRate" ? "Compliance Rate" : "Training Coverage"];
    if (name === "avgCleaningTime") return [`${value} mins`, "Avg Cleaning Time"];
    return [value, name];
  };

  return (
    <div className="overview-tab-container animate-fade-in">
      
      {}
      <div className="tab-header-flex">
        <div>
          <h1 className="tab-title title-gradient">Hospitality Intelligence</h1>
          <p className="tab-subtitle">Consolidated cleanliness compliance & brand reputation tracker</p>
        </div>
        
        <div className="filter-group">
          <label htmlFor="hotel-filter" className="filter-label">Viewing Property:</label>
          <select 
            id="hotel-filter"
            value={selectedHotel} 
            onChange={(e) => setSelectedHotel(e.target.value)}
            className="form-select filter-select"
          >
            <option value="all">All Chain Properties (Australia)</option>
            {hotels.map(h => (
              <option key={h.id} value={h.id}>{h.name} ({h.city})</option>
            ))}
          </select>
        </div>
      </div>

      {}
      <div className="role-insight-box animate-fade-in" style={{ borderLeftColor: roleInsight.color }}>
        <div className="insight-icon-container" style={{ color: roleInsight.color }}>
          <roleInsight.icon size={22} />
        </div>
        <div className="insight-text-container">
          <h4 className="insight-title">{roleInsight.title}</h4>
          <p className="insight-text">{roleInsight.text}</p>
        </div>
      </div>

      {}
      {currentStats && (
        <div className="grid-cols-4 stat-cards-grid">
          <StatCard 
            title="Booking.com Rating" 
            value={currentStats.overallRating} 
            icon={Star}
            colorType="warning"
            historical={performanceComparison.pre.avgOverallRating}
            progress={currentStats.overallRating * 10}
          />
          <StatCard 
            title="Cleanliness Score" 
            value={currentStats.cleanlinessRating} 
            icon={Sparkles}
            colorType="info"
            historical={performanceComparison.pre.avgCleanlinessRating}
            progress={currentStats.cleanlinessRating * 10}
          />
          <StatCard 
            title="Sanitation Audit" 
            value={`${currentStats.auditScore}%`} 
            icon={Activity}
            colorType="success"
            historical={`${performanceComparison.pre.avgAuditScore}%`}
            progress={currentStats.auditScore}
          />
          <StatCard 
            title="Inspection Compliance" 
            value={`${currentStats.complianceRate}%`} 
            icon={CheckCircle}
            colorType="primary"
            historical={`${performanceComparison.pre.avgComplianceRate}%`}
            progress={currentStats.complianceRate}
          />
        </div>
      )}

      {}
      <div className="grid-cols-2 charts-grid">
        
        {}
        <div className="glass-card chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Reputation Recovery Curve</h3>
            <p className="chart-subtitle">Booking.com Guest Ratings vs. Cleanliness Metrics (2023 - 2026)</p>
          </div>
          <div className="chart-container-wrapper">
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorOverall" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--warning)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="var(--warning)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorClean" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--info)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="var(--info)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
                <YAxis domain={[4, 10]} stroke="var(--text-muted)" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(6, 8, 20, 0.95)', borderColor: 'rgba(255,255,255,0.1)' }}
                  formatter={customTooltipFormatter}
                />
                <Legend verticalAlign="top" height={36} />
                <Area name="Overall Rating" type="monotone" dataKey="overallRating" stroke="var(--warning)" fillOpacity={1} fill="url(#colorOverall)" strokeWidth={2.5} />
                <Area name="Cleanliness Rating" type="monotone" dataKey="cleanlinessRating" stroke="var(--info)" fillOpacity={1} fill="url(#colorClean)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-annotation">
            <AlertTriangle size={14} className="text-warning animate-pulse" />
            <span>Q1 2025 Restructuring Launch: Noticeable upwards rebound in guest ratings following system-wide operations redesign.</span>
          </div>
        </div>

        {}
        <div className="glass-card chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Quality & Compliance Audit</h3>
            <p className="chart-subtitle">Sanitation Audits vs. Staff Training Coverage</p>
          </div>
          <div className="chart-container-wrapper">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
                <YAxis domain={[20, 100]} stroke="var(--text-muted)" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(6, 8, 20, 0.95)', borderColor: 'rgba(255,255,255,0.1)' }}
                  formatter={customTooltipFormatter}
                />
                <Legend verticalAlign="top" height={36} />
                <Line name="Sanitation Audit Score" type="monotone" dataKey="auditScore" stroke="var(--success)" strokeWidth={2.5} dot={false} />
                <Line name="Compliance Rate" type="monotone" dataKey="complianceRate" stroke="var(--primary)" strokeWidth={2} dot={false} />
                <Line name="Staff Training Coverage" type="monotone" dataKey="trainingCoverage" stroke="#a855f7" strokeWidth={1.5} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-annotation">
            <Lightbulb size={14} className="text-success" />
            <span>Direct correlation observed: Expanding staff training coverage (purple dashed) drives rapid gains in audit pass rates.</span>
          </div>
        </div>
      </div>

      {}
      <div className="glass-card comparison-table-card">
        <div className="comparison-header">
          <div>
            <h3 className="chart-title">Operational Transformation Roadmap</h3>
            <p className="chart-subtitle">Direct comparison of key performance metrics before vs after restructuring</p>
          </div>
        </div>
        
        <div className="table-responsive">
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Operational Metric</th>
                <th>Pre-Restructure (2023 - 2024)</th>
                <th>Transition Phase (Q1 2025)</th>
                <th>Current Standard (2025 - 2026)</th>
                <th>Shift Impact</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="metric-name">Booking.com Cleanliness Rating</td>
                <td className="metric-pre">{performanceComparison.pre.avgCleanlinessRating} / 10</td>
                <td className="metric-trans">7.4 / 10</td>
                <td className="metric-post text-info">{performanceComparison.post.avgCleanlinessRating} / 10</td>
                <td><span className="badge badge-info">+{((performanceComparison.post.avgCleanlinessRating - performanceComparison.pre.avgCleanlinessRating)).toFixed(1)} Stars</span></td>
              </tr>
              <tr>
                <td className="metric-name">Quality Assurance Compliance Rate</td>
                <td className="metric-pre">{performanceComparison.pre.avgComplianceRate}%</td>
                <td className="metric-trans">82.5%</td>
                <td className="metric-post text-primary">{performanceComparison.post.avgComplianceRate}%</td>
                <td><span className="badge badge-success">+{((performanceComparison.post.avgComplianceRate - performanceComparison.pre.avgComplianceRate)).toFixed(1)}% Compliance</span></td>
              </tr>
              <tr>
                <td className="metric-name">Housekeeper Staff Training</td>
                <td className="metric-pre">{performanceComparison.pre.avgTrainingCoverage}%</td>
                <td className="metric-trans">61.0%</td>
                <td className="metric-post" style={{ color: '#c084fc' }}>{performanceComparison.post.avgTrainingCoverage}%</td>
                <td><span className="badge badge-success">Fully Trained Workforce</span></td>
              </tr>
              <tr>
                <td className="metric-name">Average Room Cleaning Time</td>
                <td className="metric-pre">{performanceComparison.pre.avgCleaningTime} mins</td>
                <td className="metric-trans">31.4 mins</td>
                <td className="metric-post text-warning">{performanceComparison.post.avgCleaningTime} mins</td>
                <td><span className="badge badge-warning">Deep Clean Protocol</span></td>
              </tr>
              <tr>
                <td className="metric-name">Cleanliness Complaints Received (Yr Avg)</td>
                <td className="metric-pre">{performanceComparison.pre.totalComplaints}</td>
                <td className="metric-trans">--</td>
                <td className="metric-post text-success">{performanceComparison.post.totalComplaints}</td>
                <td><span className="badge badge-danger">-{(((performanceComparison.pre.totalComplaints - performanceComparison.post.totalComplaints) / performanceComparison.pre.totalComplaints) * 100).toFixed(0)}% Complaints</span></td>
              </tr>
              <tr>
                <td className="metric-name">Complaint Resolution Success Rate</td>
                <td className="metric-pre">{performanceComparison.pre.resolutionRate}%</td>
                <td className="metric-trans">81.2%</td>
                <td className="metric-post text-success">{performanceComparison.post.resolutionRate}%</td>
                <td><span className="badge badge-success">100% SLA Resolution</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .overview-tab-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .tab-header-flex {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }

        @media (max-width: 768px) {
          .tab-header-flex {
            flex-direction: column;
            align-items: flex-start;
          }
        }

        .tab-title {
          font-size: 1.75rem;
          font-weight: 700;
        }

        .tab-subtitle {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .filter-label {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-secondary);
          white-space: nowrap;
        }

        .filter-select {
          min-width: 240px;
          background: rgba(13, 17, 39, 0.8);
          border-color: var(--border-color);
        }

        .role-insight-box {
          display: flex;
          gap: 16px;
          padding: 16px;
          border-radius: var(--radius-md);
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-left: 4px solid var(--primary);
        }

        .insight-icon-container {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .insight-text-container {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .insight-title {
          font-size: 0.9rem;
          font-weight: 700;
          color: #fff;
        }

        .insight-text {
          font-size: 0.8rem;
          color: var(--text-secondary);
          line-height: 1.4;
        }

        .chart-card {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .chart-header {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .chart-title {
          font-size: 1.1rem;
          font-weight: 600;
          color: #fff;
        }

        .chart-subtitle {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .chart-container-wrapper {
          min-height: 320px;
          width: 100%;
        }

        .chart-annotation {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.75rem;
          color: var(--text-muted);
          padding: 10px;
          background: rgba(255, 255, 255, 0.01);
          border-radius: var(--radius-sm);
          border: 1px dashed var(--border-color);
        }

        .comparison-table-card {
          margin-top: 8px;
        }

        .table-responsive {
          overflow-x: auto;
          margin-top: 16px;
        }

        .comparison-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.875rem;
        }

        .comparison-table th {
          padding: 12px 16px;
          font-family: var(--font-display);
          font-weight: 600;
          color: var(--text-secondary);
          border-bottom: 1px solid var(--border-color);
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .comparison-table td {
          padding: 14px 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.03);
          color: var(--text-secondary);
        }

        .comparison-table tr:hover td {
          background: rgba(255, 255, 255, 0.01);
          color: #fff;
        }

        .metric-name {
          font-weight: 600;
          color: #fff;
        }

        .metric-pre {
          text-decoration: line-through;
          color: var(--text-muted);
        }

        .metric-trans {
          color: var(--text-muted);
        }

        .metric-post {
          font-weight: 700;
        }
      `}</style>
    </div>
  );
};
