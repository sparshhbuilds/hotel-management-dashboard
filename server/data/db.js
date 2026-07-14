import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { scrapeRealTimeReviews } from './scraper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const hotelsPath = path.join(__dirname, 'hotels.json');
const reviewsPath = path.join(__dirname, 'reviews.json');
const operationsPath = path.join(__dirname, 'operations.json');


const readJSON = (filePath) => {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
    return [];
  }
};


const writeJSON = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
    return false;
  }
};

export const db = {
  getHotels: () => {
    return readJSON(hotelsPath);
  },

  getHotelById: (id) => {
    const hotels = readJSON(hotelsPath);
    return hotels.find(h => h.id === id) || null;
  },

  getReviews: (filters = {}) => {
    let reviews = readJSON(reviewsPath);

    if (filters.hotelId && filters.hotelId !== 'all') {
      reviews = reviews.filter(r => r.hotelId === filters.hotelId);
    }
    if (filters.rating && filters.rating !== 'all') {
      const minRating = parseFloat(filters.rating);
      reviews = reviews.filter(r => r.overallRating >= minRating);
    }
    if (filters.sentiment && filters.sentiment !== 'all') {
      
      if (filters.sentiment === 'cleanliness-complaint') {
        reviews = reviews.filter(r => r.cleanlinessScore < 7);
      } else if (filters.sentiment === 'cleanliness-praise') {
        reviews = reviews.filter(r => r.cleanlinessScore >= 9);
      } else if (filters.sentiment === 'has-response') {
        reviews = reviews.filter(r => r.response !== null);
      } else if (filters.sentiment === 'no-response') {
        reviews = reviews.filter(r => r.response === null);
      }
    }
    if (filters.startDate) {
      reviews = reviews.filter(r => r.date >= filters.startDate);
    }
    if (filters.endDate) {
      reviews = reviews.filter(r => r.date <= filters.endDate);
    }

    
    reviews.sort((a, b) => b.date.localeCompare(a.date));
    return reviews;
  },

  getOperations: (filters = {}) => {
    let operations = readJSON(operationsPath);

    if (filters.hotelId && filters.hotelId !== 'all') {
      operations = operations.filter(o => o.hotelId === filters.hotelId);
    }
    if (filters.startDate) {
      const startMonth = filters.startDate.substring(0, 7); 
      operations = operations.filter(o => o.month >= startMonth);
    }
    if (filters.endDate) {
      const endMonth = filters.endDate.substring(0, 7);
      operations = operations.filter(o => o.month <= endMonth);
    }

    
    operations.sort((a, b) => a.month.localeCompare(b.month));
    return operations;
  },

  
  ingestReview: (reviewData) => {
    const reviews = readJSON(reviewsPath);
    const id = `ingested-rev-${Date.now()}`;
    const newReview = {
      id,
      source: "Booking.com Ingested",
      response: null,
      ...reviewData
    };
    reviews.push(newReview);
    writeJSON(reviewsPath, reviews);
    return newReview;
  },

  
  respondToReview: (reviewId, responseData) => {
    const reviews = readJSON(reviewsPath);
    const idx = reviews.findIndex(r => r.id === reviewId);
    if (idx === -1) return null;

    reviews[idx].response = {
      responder: responseData.responder || "Housekeeping Team",
      role: responseData.role || "Duty Manager",
      text: responseData.text,
      date: new Date().toISOString().split('T')[0]
    };

    writeJSON(reviewsPath, reviews);
    return reviews[idx];
  },

  syncRealTimeReviews: async () => {
    try {
      const liveReviews = await scrapeRealTimeReviews();
      if (!liveReviews || liveReviews.length === 0) {
        console.log("[DB] No live reviews scraped or error occurred. Keeping existing database.");
        return readJSON(reviewsPath);
      }

      const existingReviews = readJSON(reviewsPath);
      
      
      const makeKey = (r) => {
        const titlePart = (r.title || "").substring(0, 30).toLowerCase().trim();
        const commentPart = (r.comment || "").substring(0, 30).toLowerCase().trim();
        return `${r.hotelId}-${r.reviewer.toLowerCase().trim()}-${r.date}-${titlePart}-${commentPart}`;
      };

      const existingMap = new Map();
      existingReviews.forEach(r => {
        existingMap.set(makeKey(r), r);
      });

      let newCount = 0;
      let updatedCount = 0;

      const mergedReviews = [];

      
      liveReviews.forEach(live => {
        const key = makeKey(live);
        if (existingMap.has(key)) {
          
          const existing = existingMap.get(key);
          mergedReviews.push({
            ...live,
            id: existing.id, 
            response: existing.response || live.response, 
            source: existing.source || live.source
          });
          existingMap.delete(key); 
          updatedCount++;
        } else {
          
          const uniqueId = `live-rev-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
          mergedReviews.push({
            ...live,
            id: uniqueId
          });
          newCount++;
        }
      });

      
      existingMap.forEach(existing => {
        mergedReviews.push(existing);
      });

      
      mergedReviews.sort((a, b) => b.date.localeCompare(a.date));

      writeJSON(reviewsPath, mergedReviews);
      console.log(`[DB] Real-time reviews sync complete. Ingested ${newCount} new reviews, updated/merged ${updatedCount} reviews.`);
      
      return mergedReviews;
    } catch (err) {
      console.error("[DB] Error in syncRealTimeReviews:", err);
      return readJSON(reviewsPath);
    }
  },

  
  getAnalytics: (hotelId = 'all') => {
    const reviews = db.getReviews({ hotelId });
    const operations = db.getOperations({ hotelId });
    const hotelsList = db.getHotels();

    
    const reviewsByMonth = {};
    reviews.forEach(r => {
      const month = r.date.substring(0, 7); 
      if (!reviewsByMonth[month]) {
        reviewsByMonth[month] = { count: 0, overallSum: 0, cleanlinessSum: 0 };
      }
      reviewsByMonth[month].count++;
      reviewsByMonth[month].overallSum += r.overallRating;
      reviewsByMonth[month].cleanlinessSum += r.cleanlinessScore;
    });

    
    const operationsByMonth = {};
    operations.forEach(o => {
      if (!operationsByMonth[o.month]) {
        operationsByMonth[o.month] = {
          auditSum: 0,
          complianceSum: 0,
          trainingSum: 0,
          cleaningTimeSum: 0,
          complaintsSum: 0,
          resolvedSum: 0,
          staffSum: 0,
          count: 0
        };
      }
      operationsByMonth[o.month].auditSum += o.auditScore;
      operationsByMonth[o.month].complianceSum += o.complianceRate;
      operationsByMonth[o.month].trainingSum += o.trainingCoverage;
      operationsByMonth[o.month].cleaningTimeSum += o.avgCleaningTime;
      operationsByMonth[o.month].complaintsSum += o.complaintsReceived;
      operationsByMonth[o.month].resolvedSum += o.complaintsResolved;
      operationsByMonth[o.month].staffSum += o.housekeepersCount;
      operationsByMonth[o.month].count++;
    });

    
    const months = Array.from(new Set([...Object.keys(reviewsByMonth), ...Object.keys(operationsByMonth)])).sort();
    
    const monthlyTrend = months.map(m => {
      const revData = reviewsByMonth[m];
      const opsData = operationsByMonth[m];

      return {
        month: m,
        overallRating: revData ? parseFloat((revData.overallSum / revData.count).toFixed(2)) : null,
        cleanlinessRating: revData ? parseFloat((revData.cleanlinessSum / revData.count).toFixed(2)) : null,
        reviewCount: revData ? revData.count : 0,
        auditScore: opsData ? parseFloat((opsData.auditSum / opsData.count).toFixed(1)) : null,
        complianceRate: opsData ? parseFloat((opsData.complianceSum / opsData.count).toFixed(1)) : null,
        trainingCoverage: opsData ? parseFloat((opsData.trainingSum / opsData.count).toFixed(1)) : null,
        avgCleaningTime: opsData ? parseFloat((opsData.cleaningTimeSum / opsData.count).toFixed(1)) : null,
        complaintsReceived: opsData ? opsData.complaintsSum : 0,
        complaintsResolved: opsData ? opsData.resolvedSum : 0,
        housekeepersCount: opsData ? parseFloat((opsData.staffSum / opsData.count).toFixed(1)) : null
      };
    });

    
    
    
    const preReviews = reviews.filter(r => r.date < '2024-11-01');
    const postReviews = reviews.filter(r => r.date >= '2025-06-01');

    const preOps = operations.filter(o => o.month < '2024-11');
    const postOps = operations.filter(o => o.month >= '2025-06');

    const getAverage = (arr, key) => {
      if (arr.length === 0) return 0;
      const sum = arr.reduce((acc, curr) => acc + (curr[key] || 0), 0);
      return parseFloat((sum / arr.length).toFixed(2));
    };

    const preStats = {
      avgOverallRating: getAverage(preReviews, 'overallRating'),
      avgCleanlinessRating: getAverage(preReviews, 'cleanlinessScore'),
      avgAuditScore: getAverage(preOps, 'auditScore'),
      avgComplianceRate: getAverage(preOps, 'complianceRate'),
      avgTrainingCoverage: getAverage(preOps, 'trainingCoverage'),
      avgCleaningTime: getAverage(preOps, 'avgCleaningTime'),
      totalComplaints: preOps.reduce((acc, curr) => acc + curr.complaintsReceived, 0),
      resolutionRate: preOps.reduce((acc, curr) => acc + curr.complaintsReceived, 0) > 0 
        ? parseFloat(((preOps.reduce((acc, curr) => acc + curr.complaintsResolved, 0) / preOps.reduce((acc, curr) => acc + curr.complaintsReceived, 0)) * 100).toFixed(1))
        : 100
    };

    const postStats = {
      avgOverallRating: getAverage(postReviews, 'overallRating'),
      avgCleanlinessRating: getAverage(postReviews, 'cleanlinessScore'),
      avgAuditScore: getAverage(postOps, 'auditScore'),
      avgComplianceRate: getAverage(postOps, 'complianceRate'),
      avgTrainingCoverage: getAverage(postOps, 'trainingCoverage'),
      avgCleaningTime: getAverage(postOps, 'avgCleaningTime'),
      totalComplaints: postOps.reduce((acc, curr) => acc + curr.complaintsReceived, 0),
      resolutionRate: postOps.reduce((acc, curr) => acc + curr.complaintsReceived, 0) > 0 
        ? parseFloat(((postOps.reduce((acc, curr) => acc + curr.complaintsResolved, 0) / postOps.reduce((acc, curr) => acc + curr.complaintsReceived, 0)) * 100).toFixed(1))
        : 100
    };

    
    const hotelComparisons = hotelsList.map(h => {
      const hReviews = reviews.filter(r => r.hotelId === h.id);
      const hOps = operations.filter(o => o.hotelId === h.id);
      
      const currentReviews = hReviews.filter(r => r.date >= '2025-06-01');
      const currentOps = hOps.filter(o => o.month >= '2025-06');

      return {
        id: h.id,
        name: h.name,
        city: h.city,
        state: h.state,
        roomsCount: h.roomsCount,
        stars: h.stars,
        overallRating: getAverage(currentReviews, 'overallRating'),
        cleanlinessRating: getAverage(currentReviews, 'cleanlinessScore'),
        auditScore: getAverage(currentOps, 'auditScore'),
        complianceRate: getAverage(currentOps, 'complianceRate'),
        staffTrained: getAverage(currentOps, 'trainingCoverage'),
        avgCleaningTime: getAverage(currentOps, 'avgCleaningTime'),
        complaints: currentOps.reduce((acc, curr) => acc + curr.complaintsReceived, 0)
      };
    });

    return {
      monthlyTrend,
      performanceComparison: {
        pre: preStats,
        post: postStats
      },
      hotelComparisons
    };
  }
};
