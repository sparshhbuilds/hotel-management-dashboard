import React, { useState, useMemo } from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  Calendar, 
  BedDouble, 
  Award, 
  CheckSquare, 
  Users, 
  Clock, 
  ShieldCheck, 
  ChevronRight,
  Zap
} from 'lucide-react';

interface Hotel {
  id: string;
  name: string;
  city: string;
  state: string;
  roomsCount: number;
  established: number;
  stars: number;
  description: string;
  amenities: string[];
  image: string;
}

interface PortfolioTabProps {
  hotels: Hotel[];
  hotelComparisons: any[];
}

export const PortfolioTab: React.FC<PortfolioTabProps> = ({ 
  hotels, 
  hotelComparisons 
}) => {
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [activeHotelId, setActiveHotelId] = useState<string>(hotels[0]?.id || '');

  
  const cities = useMemo(() => {
    return ['all', ...Array.from(new Set(hotels.map(h => h.city)))];
  }, [hotels]);

  
  const filteredHotels = useMemo(() => {
    if (selectedCity === 'all') return hotels;
    return hotels.filter(h => h.city === selectedCity);
  }, [hotels, selectedCity]);

  
  const activeHotel = useMemo(() => {
    return hotels.find(h => h.id === activeHotelId);
  }, [hotels, activeHotelId]);

  
  const activeHotelOps = useMemo(() => {
    return hotelComparisons.find(h => h.id === activeHotelId);
  }, [hotelComparisons, activeHotelId]);

  const chartData = useMemo(() => {
    return hotelComparisons.map(h => ({
      name: h.name.replace('The ', '').replace(' Stay', '').replace(' Retreat', '').replace(' Oasis', '').replace(' Crest', '').replace(' Breeze', ''),
      'Cleanliness Rating': h.cleanlinessRating,
      'Audit Score': h.auditScore
    }));
  }, [hotelComparisons]);

  
  const protocols = [
    { name: "Hospital-grade UV Sanitization", desc: "Applied on all electronic controls, key cards, and bathrooms.", active: true },
    { name: "42-Point Audit Checklist", desc: "Inspector approval required before room release to front desk.", active: true },
    { name: "Linen Thermal Sanitation", desc: "Bedding washed at 90°C thermal temperature to ensure sterilization.", active: true },
    { name: "HEPA Air Filtration", desc: "Anti-allergen high-efficiency particulate air filters updated weekly.", active: true },
    { name: "Certified Housekeepers (Level 3)", desc: "All staff completed 2025 infection control and sanitation restructuring.", active: true },
    { name: "Sanitized Door Seal", desc: "Adhesive door badge indicating no entry post-inspection approval.", active: true }
  ];

  return (
    <div className="portfolio-tab-container animate-fade-in">
      
      {}
      <div className="tab-header-flex">
        <div>
          <h1 className="tab-title title-gradient">Property Portfolio</h1>
          <p className="tab-subtitle">Explore amenities, ratings, and operational compliance cards for all hotels</p>
        </div>
        
        <div className="filter-group">
          <label htmlFor="city-filter" className="filter-label">Filter City:</label>
          <div className="city-tabs">
            {cities.map(city => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`city-tab-btn ${selectedCity === city ? 'active' : ''}`}
                id={`city-filter-${city.toLowerCase()}`}
              >
                {city === 'all' ? 'All' : city}
              </button>
            ))}
          </div>
        </div>
      </div>

      {}
      <div className="portfolio-grid">
        
        {}
        <div className="hotels-cards-column">
          {filteredHotels.map(hotel => {
            const comparison = hotelComparisons.find(hc => hc.id === hotel.id);
            return (
              <div 
                key={hotel.id}
                onClick={() => setActiveHotelId(hotel.id)}
                className={`glass-card hotel-item-card ${activeHotelId === hotel.id ? 'active' : ''}`}
                style={{ cursor: 'pointer' }}
                id={`hotel-card-${hotel.id}`}
              >
                <div className="hotel-card-image-wrapper">
                  <img src={hotel.image} alt={hotel.name} className="hotel-card-image" />
                  <div className="hotel-card-badge">{hotel.city}</div>
                </div>
                
                <div className="hotel-card-info">
                  <div className="hotel-card-stars">
                    {Array.from({ length: Math.floor(hotel.stars) }).map((_, i) => (
                      <Award key={i} size={12} className="text-warning fill-warning" />
                    ))}
                    {hotel.stars % 1 !== 0 && <Award size={12} className="text-warning" />}
                    <span className="hotel-rooms-count">{hotel.roomsCount} Rooms</span>
                  </div>
                  
                  <h3 className="hotel-card-name">{hotel.name}</h3>
                  <p className="hotel-card-desc">{hotel.description.substring(0, 80)}...</p>
                  
                  <div className="hotel-card-ratings">
                    <div className="rating-pill overall">
                      <span className="pill-label">Overall</span>
                      <span className="pill-val">{comparison?.overallRating || 'N/A'}</span>
                    </div>
                    <div className="rating-pill clean">
                      <span className="pill-label">Cleanliness</span>
                      <span className="pill-val">{comparison?.cleanlinessRating || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                <ChevronRight className="hotel-card-chevron" />
              </div>
            );
          })}
        </div>

        {}
        <div className="hotel-detail-drawer">
          {activeHotel && activeHotelOps && (
            <div className="glass-card detail-drawer-card animate-fade-in">
              <div className="drawer-image-banner">
                <img src={activeHotel.image} alt={activeHotel.name} className="drawer-banner-img" />
                <div className="drawer-banner-overlay" />
                <div className="drawer-banner-title-block">
                  <span className="badge badge-info">{activeHotel.city}, {activeHotel.state}</span>
                  <h2>{activeHotel.name}</h2>
                </div>
              </div>

              <div className="drawer-content">
                
                {}
                <div className="drawer-section">
                  <p className="drawer-desc">{activeHotel.description}</p>
                  <div className="drawer-meta-grid">
                    <div className="meta-item">
                      <BedDouble size={16} className="text-primary" />
                      <span><strong>Rooms:</strong> {activeHotel.roomsCount}</span>
                    </div>
                    <div className="meta-item">
                      <Calendar size={16} className="text-primary" />
                      <span><strong>Established:</strong> {activeHotel.established}</span>
                    </div>
                  </div>
                </div>

                {}
                <div className="drawer-section">
                  <h4 className="drawer-section-title">Premium Facilities</h4>
                  <div className="amenities-badges-flex">
                    {activeHotel.amenities.map(amenity => (
                      <span key={amenity} className="amenity-badge">
                        <Zap size={10} className="text-info" />
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>

                {}
                <div className="drawer-section">
                  <h4 className="drawer-section-title">Housekeeping Operations & Audit</h4>
                  <div className="ops-metrics-grid">
                    <div className="ops-metric-box">
                      <Users size={16} className="text-primary" />
                      <div className="ops-metric-val">{activeHotelOps.staffTrained}%</div>
                      <div className="ops-metric-lbl">Staff Trained</div>
                    </div>
                    <div className="ops-metric-box">
                      <Clock size={16} className="text-warning" />
                      <div className="ops-metric-val">{activeHotelOps.avgCleaningTime}m</div>
                      <div className="ops-metric-lbl">Cleaning / Room</div>
                    </div>
                    <div className="ops-metric-box">
                      <ShieldCheck size={16} className="text-success" />
                      <div className="ops-metric-val">{activeHotelOps.complianceRate}%</div>
                      <div className="ops-metric-lbl">QA Compliance</div>
                    </div>
                  </div>
                </div>

                {}
                <div className="drawer-section">
                  <h4 className="drawer-section-title">Active Sanitation Protocols</h4>
                  <div className="protocols-list">
                    {protocols.map((p, idx) => (
                      <div key={idx} className="protocol-item">
                        <CheckSquare size={16} className="text-success fill-success-glow" />
                        <div>
                          <div className="protocol-name">{p.name}</div>
                          <div className="protocol-desc">{p.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>

      </div>

      {}
      <div className="glass-card leaderboard-card">
        <div className="chart-header">
          <h3 className="chart-title">Quality & Compliance Leaderboard</h3>
          <p className="chart-subtitle">Direct comparison of Cleanliness Ratings vs. Sanitation Audit Scores across hotels (Current)</p>
        </div>
        <div className="leaderboard-chart-wrapper">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ top: 20, right: 10, left: -10, bottom: 0 }} barGap={8}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
              <YAxis stroke="var(--text-secondary)" fontSize={10} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: 'rgba(6, 8, 20, 0.95)', borderColor: 'rgba(255,255,255,0.1)' }} />
              <Legend />
              <Bar dataKey="Cleanliness Rating" fill="var(--info)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Audit Score" fill="var(--success)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <style>{`
        .portfolio-tab-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .city-tabs {
          display: flex;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          padding: 3px;
          border-radius: var(--radius-sm);
        }

        .city-tab-btn {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          padding: 6px 14px;
          font-family: var(--font-sans);
          font-size: 0.8rem;
          font-weight: 500;
          cursor: pointer;
          border-radius: calc(var(--radius-sm) - 2px);
          transition: all var(--transition-fast);
        }

        .city-tab-btn:hover {
          color: #fff;
        }

        .city-tab-btn.active {
          background: var(--primary);
          color: #fff;
          box-shadow: var(--shadow-sm);
        }

        .portfolio-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          align-items: start;
        }

        @media (max-width: 1024px) {
          .portfolio-grid {
            grid-template-columns: 1fr;
          }
        }

        .hotels-cards-column {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .hotel-item-card {
          display: flex;
          gap: 20px;
          padding: 16px;
          position: relative;
          align-items: center;
          border: 1px solid var(--border-color);
        }

        .hotel-item-card:hover {
          border-color: rgba(255, 255, 255, 0.15);
        }

        .hotel-item-card.active {
          border-color: var(--primary);
          background: var(--primary-glow);
          box-shadow: 0 0 15px rgba(99, 102, 241, 0.15);
        }

        .hotel-card-image-wrapper {
          position: relative;
          width: 140px;
          height: 100px;
          border-radius: var(--radius-md);
          overflow: hidden;
          flex-shrink: 0;
        }

        .hotel-card-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .hotel-card-badge {
          position: absolute;
          bottom: 6px;
          left: 6px;
          background: rgba(6, 8, 20, 0.85);
          color: #fff;
          font-size: 0.65rem;
          font-weight: 600;
          padding: 2px 6px;
          border-radius: var(--radius-sm);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .hotel-card-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .hotel-card-stars {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .hotel-rooms-count {
          font-size: 0.7rem;
          color: var(--text-muted);
          margin-left: 8px;
        }

        .hotel-card-name {
          font-size: 1.05rem;
          font-weight: 600;
          color: #fff;
        }

        .hotel-card-desc {
          font-size: 0.8rem;
          color: var(--text-secondary);
          line-height: 1.3;
        }

        .hotel-card-ratings {
          display: flex;
          gap: 12px;
          margin-top: 4px;
        }

        .rating-pill {
          display: inline-flex;
          border-radius: var(--radius-sm);
          font-size: 0.7rem;
          font-weight: 600;
          overflow: hidden;
          border: 1px solid var(--border-color);
        }

        .rating-pill .pill-label {
          background: rgba(255, 255, 255, 0.03);
          color: var(--text-secondary);
          padding: 2px 6px;
        }

        .rating-pill .pill-val {
          padding: 2px 6px;
          color: #fff;
        }

        .rating-pill.overall .pill-val {
          background: var(--warning-glow);
          color: var(--text-warning);
        }

        .rating-pill.clean .pill-val {
          background: var(--info-glow);
          color: var(--text-info);
        }

        .hotel-card-chevron {
          color: var(--text-muted);
          transition: transform var(--transition-fast);
        }

        .hotel-item-card:hover .hotel-card-chevron {
          transform: translateX(4px);
          color: #fff;
        }

        .hotel-detail-drawer {
          position: sticky;
          top: 32px;
        }

        .detail-drawer-card {
          padding: 0;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .drawer-image-banner {
          position: relative;
          height: 180px;
          width: 100%;
        }

        .drawer-banner-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .drawer-banner-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(180deg, rgba(6, 8, 20, 0.2) 0%, rgba(6, 8, 20, 0.95) 100%);
        }

        .drawer-banner-title-block {
          position: absolute;
          bottom: 16px;
          left: 20px;
          right: 20px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .drawer-banner-title-block h2 {
          font-size: 1.5rem;
          color: #fff;
        }

        .drawer-content {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .drawer-section {
          display: flex;
          flex-direction: column;
          gap: 10px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.04);
          padding-bottom: 16px;
        }

        .drawer-section:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .drawer-section-title {
          font-size: 0.85rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted);
        }

        .drawer-desc {
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        .drawer-meta-grid {
          display: flex;
          gap: 24px;
          margin-top: 4px;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .amenities-badges-flex {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .amenity-badge {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          padding: 4px 10px;
          font-size: 0.75rem;
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .ops-metrics-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }

        .ops-metric-box {
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 12px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }

        .ops-metric-val {
          font-size: 1.2rem;
          font-weight: 700;
          color: #fff;
          font-family: var(--font-display);
        }

        .ops-metric-lbl {
          font-size: 0.65rem;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 500;
        }

        .protocols-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .protocol-item {
          display: flex;
          gap: 12px;
          align-items: flex-start;
        }

        .protocol-name {
          font-size: 0.8rem;
          font-weight: 600;
          color: #fff;
        }

        .protocol-desc {
          font-size: 0.75rem;
          color: var(--text-secondary);
          line-height: 1.3;
        }

        .leaderboard-card {
          margin-top: 8px;
        }

        .leaderboard-chart-wrapper {
          min-height: 240px;
          width: 100%;
          margin-top: 16px;
        }
      `}</style>
    </div>
  );
};
