import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string | number;
    isPositive: boolean;
  };
  subtext?: string;
  colorType?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  progress?: number; 
  historical?: string | number; 
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  subtext,
  colorType = 'primary',
  progress,
  historical
}) => {
  const colorMap = {
    primary: {
      text: 'var(--primary)',
      glow: 'var(--primary-glow)',
      textClass: 'text-primary'
    },
    success: {
      text: 'var(--success)',
      glow: 'var(--success-glow)',
      textClass: 'text-success'
    },
    warning: {
      text: 'var(--warning)',
      glow: 'var(--warning-glow)',
      textClass: 'text-warning'
    },
    danger: {
      text: 'var(--danger)',
      glow: 'var(--danger-glow)',
      textClass: 'text-danger'
    },
    info: {
      text: 'var(--info)',
      glow: 'var(--info-glow)',
      textClass: 'text-info'
    }
  };

  const activeColors = colorMap[colorType];

  return (
    <div className="glass-card interactive stat-card-wrapper">
      <div className="stat-header">
        <span className="stat-title">{title}</span>
        <div 
          className="stat-icon-wrapper" 
          style={{ 
            backgroundColor: activeColors.glow,
            color: activeColors.text
          }}
        >
          <Icon size={18} />
        </div>
      </div>

      <div className="stat-body">
        <h3 className="stat-value">{value}</h3>
        {trend && (
          <div className={`trend-badge ${trend.isPositive ? 'trend-up' : 'trend-down'}`}>
            {trend.isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            <span>{trend.value}</span>
          </div>
        )}
      </div>

      {progress !== undefined && (
        <div className="stat-progress-container">
          <div className="stat-progress-bar-bg">
            <div 
              className="stat-progress-bar-fill" 
              style={{ 
                width: `${progress}%`,
                backgroundColor: activeColors.text,
                boxShadow: `0 0 10px ${activeColors.text}`
              }}
            />
          </div>
        </div>
      )}

      {(subtext || historical !== undefined) && (
        <div className="stat-footer">
          {historical !== undefined ? (
            <div className="historical-comparison">
              <span className="historical-label">Pre-2025:</span>
              <span className="historical-val">{historical}</span>
              <span className="historical-arrow">→</span>
              <span className={`historical-curr ${activeColors.textClass}`}>{value}</span>
            </div>
          ) : (
            <span className="stat-subtext">{subtext}</span>
          )}
        </div>
      )}

      <style>{`
        .stat-card-wrapper {
          display: flex;
          flex-direction: column;
          gap: 16px;
          position: relative;
          overflow: hidden;
        }

        .stat-card-wrapper::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 3px;
          background: ${activeColors.text};
          opacity: 0.7;
        }

        .stat-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .stat-title {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .stat-icon-wrapper {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-body {
          display: flex;
          align-items: baseline;
          gap: 12px;
        }

        .stat-value {
          font-size: 1.85rem;
          font-weight: 700;
          color: #fff;
          font-family: var(--font-display);
        }

        .trend-badge {
          display: flex;
          align-items: center;
          gap: 2px;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 2px 6px;
          border-radius: var(--radius-sm);
        }

        .trend-up {
          background: rgba(16, 185, 129, 0.1);
          color: var(--text-success);
          border: 1px solid rgba(16, 185, 129, 0.15);
        }

        .trend-down {
          background: rgba(239, 68, 68, 0.1);
          color: var(--text-danger);
          border: 1px solid rgba(239, 68, 68, 0.15);
        }

        .stat-progress-container {
          width: 100%;
        }

        .stat-progress-bar-bg {
          height: 4px;
          width: 100%;
          background: rgba(255, 255, 255, 0.05);
          border-radius: var(--radius-full);
          overflow: hidden;
        }

        .stat-progress-bar-fill {
          height: 100%;
          border-radius: var(--radius-full);
          transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .stat-footer {
          margin-top: auto;
          font-size: 0.75rem;
          color: var(--text-muted);
          border-top: 1px solid rgba(255, 255, 255, 0.03);
          padding-top: 10px;
        }

        .stat-subtext {
          line-height: 1.4;
        }

        .historical-comparison {
          display: flex;
          align-items: center;
          gap: 6px;
          font-weight: 500;
        }

        .historical-label {
          color: var(--text-muted);
        }

        .historical-val {
          color: var(--text-secondary);
          text-decoration: line-through;
        }

        .historical-arrow {
          color: var(--text-muted);
        }

        .historical-curr {
          font-weight: 700;
        }
      `}</style>
    </div>
  );
};
