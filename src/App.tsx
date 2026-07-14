import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { OverviewTab } from './components/OverviewTab';
import { PortfolioTab } from './components/PortfolioTab';
import { ReviewsTab } from './components/ReviewsTab';
import { OperationsTab } from './components/OperationsTab';
import { IngestionHub } from './components/IngestionHub';
import { ShieldCheck } from 'lucide-react';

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

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [selectedRole, setSelectedRole] = useState<string>('manager');
  const [selectedHotel, setSelectedHotel] = useState<string>('all');
  
  
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [operations, setOperations] = useState<any[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  
  
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  
  const fetchData = async (refreshAnalyticsOnly = false) => {
    try {
      if (!refreshAnalyticsOnly) {
        setLoading(true);
      }
      
      
      const analyticsRes = await fetch(`/api/analytics?hotelId=${selectedHotel}`);
      if (!analyticsRes.ok) throw new Error("Failed to load analytics");
      const analyticsJson = await analyticsRes.json();
      setAnalyticsData(analyticsJson);

      if (!refreshAnalyticsOnly) {
        
        const hotelsRes = await fetch('/api/hotels');
        if (!hotelsRes.ok) throw new Error("Failed to load hotels");
        const hotelsJson = await hotelsRes.json();
        setHotels(hotelsJson);

        
        const reviewsRes = await fetch('/api/reviews');
        if (!reviewsRes.ok) throw new Error("Failed to load reviews");
        const reviewsJson = await reviewsRes.json();
        setReviews(reviewsJson);

        
        const opsRes = await fetch('/api/operations');
        if (!opsRes.ok) throw new Error("Failed to load operations data");
        const opsJson = await opsRes.json();
        setOperations(opsJson);
      } else {
        
        const [reviewsRes, opsRes] = await Promise.all([
          fetch('/api/reviews'),
          fetch('/api/operations')
        ]);
        if (reviewsRes.ok) setReviews(await reviewsRes.ok ? await reviewsRes.json() : reviews);
        if (opsRes.ok) setOperations(await opsRes.ok ? await opsRes.json() : operations);
      }
      
      setError(null);
    } catch (err: any) {
      console.error("API error:", err);
      setError(err.message || "Connection refused by the backend API. Please make sure the Express server is running.");
    } finally {
      setLoading(false);
    }
  };

  
  useEffect(() => {
    fetchData(true);
  }, [selectedHotel]);

  
  useEffect(() => {
    fetchData();
  }, []);

  
  const handleIngestReview = async (reviewBody: any) => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewBody)
      });
      if (!res.ok) throw new Error("Failed to ingest review");
      
      
      await fetchData(true);
    } catch (err: any) {
      console.error(err);
      alert("Error ingesting review: " + err.message);
    }
  };

  
  const handleAddResponse = async (reviewId: string, responseBody: { responder: string; role: string; text: string }) => {
    try {
      const res = await fetch(`/api/reviews/${reviewId}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(responseBody)
      });
      if (!res.ok) throw new Error("Failed to submit response");
      
      
      const updatedReview = await res.json();
      setReviews(prev => prev.map(r => r.id === reviewId ? updatedReview : r));
      
      
      fetchData(true);
      return true;
    } catch (err) {
      console.error(err);
      alert("Failed to submit response.");
      return false;
    }
  };

  
  const handleLogAudit = () => {
    
    fetchData(true);
  };

  
  const handleResetDb = async () => {
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      if (!res.ok) throw new Error("Reset failed");
      
      
      await fetchData();
    } catch (err: any) {
      alert("Failed to reset database: " + err.message);
    }
  };

  
  const handleSyncLiveReviews = async () => {
    try {
      const res = await fetch('/api/reviews/scrape', {
        method: 'POST'
      });
      if (!res.ok) throw new Error("Scrape failed");
      
      
      await fetchData(true);
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  const renderActiveTab = () => {
    if (!analyticsData) return null;
    
    switch (activeTab) {
      case 'portfolio':
        return (
          <PortfolioTab 
            hotels={hotels} 
            hotelComparisons={analyticsData.hotelComparisons} 
          />
        );
      case 'reviews':
        return (
          <ReviewsTab 
            reviews={reviews} 
            hotels={hotels} 
            onAddResponse={handleAddResponse}
          />
        );
      case 'operations':
        return (
          <OperationsTab 
            operationsData={operations} 
            hotels={hotels}
            onLogAudit={handleLogAudit}
          />
        );
      case 'overview':
      default:
        return (
          <OverviewTab 
            analyticsData={analyticsData}
            hotels={hotels}
            selectedHotel={selectedHotel}
            setSelectedHotel={setSelectedHotel}
            selectedRole={selectedRole}
          />
        );
    }
  };

  if (loading) {
    return (
      <div className="app-loader-container">
        <div className="spinner" />
        <h2 style={{ marginTop: '16px', fontFamily: 'var(--font-display)', fontWeight: 600 }}>Loading AuraStay IQ</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '4px' }}>Connecting to hospitality intelligence endpoints...</p>
        <style>{`
          .app-loader-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: var(--bg-main);
            color: #fff;
          }
        `}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-error-container">
        <div className="error-card glass-card">
          <ShieldCheck size={48} className="text-danger" style={{ marginBottom: '16px' }} />
          <h2>Connection Error</h2>
          <p className="error-message">{error}</p>
          <div className="error-solution">
            <strong>Troubleshooting steps:</strong>
            <ul>
              <li>Confirm that the server backend is running on port 5000.</li>
              <li>Run <code>npm run dev</code> which concurrently launches both servers.</li>
              <li>Check your console log files for stack traces.</li>
            </ul>
          </div>
          <button onClick={() => fetchData()} className="btn btn-primary" style={{ marginTop: '16px' }}>
            Retry Connection
          </button>
        </div>
        <style>{`
          .app-error-container {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            padding: 24px;
            background: var(--bg-main);
          }
          .error-card {
            max-width: 500px;
            text-align: center;
            border-color: rgba(239, 68, 68, 0.3);
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          .error-message {
            color: var(--text-secondary);
            font-size: 0.9rem;
            margin-top: 8px;
            line-height: 1.4;
          }
          .error-solution {
            text-align: left;
            font-size: 0.8rem;
            background: rgba(255, 255, 255, 0.02);
            padding: 14px;
            border-radius: var(--radius-sm);
            margin-top: 16px;
            border: 1px dashed var(--border-color);
            width: 100%;
          }
          .error-solution ul {
            margin-top: 6px;
            padding-left: 20px;
            color: var(--text-secondary);
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      {}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        selectedRole={selectedRole}
        setSelectedRole={setSelectedRole}
      />

      {}
      <main className="main-content">
        
        {}
        {renderActiveTab()}

        {}
        <IngestionHub 
          onIngestReview={handleIngestReview} 
          onResetDb={handleResetDb}
          onSyncLiveReviews={handleSyncLiveReviews}
          hotels={hotels}
        />
      </main>
    </div>
  );
}
