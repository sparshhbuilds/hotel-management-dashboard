import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import { db } from './data/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;


app.use(cors());
app.use(express.json());
app.use(morgan('dev'));


app.use('/images', express.static(path.join(__dirname, 'data/images')));




app.get('/api/hotels', (req, res) => {
  try {
    const hotels = db.getHotels();
    res.json(hotels);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve hotels' });
  }
});


app.get('/api/hotels/:id', (req, res) => {
  try {
    const hotel = db.getHotelById(req.params.id);
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    res.json(hotel);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve hotel' });
  }
});


app.get('/api/reviews', (req, res) => {
  try {
    const filters = {
      hotelId: req.query.hotelId,
      rating: req.query.rating,
      sentiment: req.query.sentiment,
      startDate: req.query.startDate,
      endDate: req.query.endDate
    };
    const reviews = db.getReviews(filters);
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve reviews' });
  }
});


app.post('/api/reviews', (req, res) => {
  try {
    const { hotelId, reviewer, overallRating, cleanlinessScore, title, comment } = req.body;
    
    if (!hotelId || !reviewer || !overallRating || !cleanlinessScore || !title || !comment) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const hotel = db.getHotelById(hotelId);
    if (!hotel) {
      return res.status(404).json({ error: 'Invalid hotel ID' });
    }

    const newReview = db.ingestReview({
      hotelId,
      hotelName: hotel.name,
      reviewer,
      overallRating: parseFloat(overallRating),
      cleanlinessScore: parseFloat(cleanlinessScore),
      title,
      comment,
      date: new Date().toISOString().split('T')[0]
    });

    res.status(201).json(newReview);
  } catch (error) {
    res.status(500).json({ error: 'Failed to ingest review' });
  }
});


app.post('/api/reviews/:id/respond', (req, res) => {
  try {
    const { responder, role, text } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Response text is required' });
    }

    const updatedReview = db.respondToReview(req.params.id, { responder, role, text });
    if (!updatedReview) {
      return res.status(404).json({ error: 'Review not found' });
    }

    res.json(updatedReview);
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit response' });
  }
});


app.get('/api/operations', (req, res) => {
  try {
    const filters = {
      hotelId: req.query.hotelId,
      startDate: req.query.startDate,
      endDate: req.query.endDate
    };
    const operations = db.getOperations(filters);
    res.json(operations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve operations data' });
  }
});


app.get('/api/analytics', (req, res) => {
  try {
    const hotelId = req.query.hotelId || 'all';
    const analytics = db.getAnalytics(hotelId);
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate analytics report' });
  }
});


app.post('/api/reset', (req, res) => {
  try {
    exec('node server/data/seed.js', (err, stdout, stderr) => {
      if (err) {
        console.error('Failed to run seed script:', err);
        return res.status(500).json({ error: 'Failed to reset database' });
      }
      res.json({ message: 'Database reset successfully' });
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reset database' });
  }
});


app.post('/api/reviews/scrape', async (req, res) => {
  try {
    console.log("[SERVER] Real-time reviews scraper API triggered.");
    await db.syncRealTimeReviews();
    res.json({ success: true, message: "Real-time reviews synced successfully" });
  } catch (error) {
    console.error("Scraper API failed:", error);
    res.status(500).json({ error: "Failed to sync real-time reviews from Booking.com" });
  }
});


const frontendDist = path.join(__dirname, '../dist');
app.use(express.static(frontendDist));


app.use((req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'));
});


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  
  
  setTimeout(() => {
    console.log("[SERVER] Triggering startup background real-time reviews sync...");
    db.syncRealTimeReviews().catch(err => {
      console.error("[SERVER] Startup background sync failed:", err);
    });
  }, 2000);
});
