import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const hotelUrls = {
  "sydney-city-stay": "https://www.booking.com/reviews/au/hotel/sydney-city-stay.html",
  "venus-potts-point": "https://www.booking.com/reviews/au/hotel/venus-potts-point-sydney.html",
  "venus-surry-hills": "https://www.booking.com/reviews/au/hotel/venus-surry-hills.html",
  "darling-harbour-hostel": "https://www.booking.com/reviews/au/hotel/chateau-de-venus.html"
};


function deriveCleanlinessScore(rating, positive, negative) {
  const dirtyKeywords = [
    'dirty', 'stain', 'mould', 'mold', 'dust', 'hair', 'smell', 'sticky', 'musty', 
    'filthy', 'unclean', 'cockroach', 'bug', 'messy', 'rubbish', 'trash', 'hygiene'
  ];
  
  const cleanKeywords = [
    'clean', 'spotless', 'immaculate', 'sanitized', 'pristine', 'tidy', 'fresh', 'neat'
  ];

  const fullText = (positive + ' ' + negative).toLowerCase();
  
  
  for (const kw of dirtyKeywords) {
    if (fullText.includes(kw)) {
      return Math.max(3, Math.min(Math.round(rating) - 2, 6)); 
    }
  }

  
  for (const kw of cleanKeywords) {
    if (fullText.includes(kw)) {
      return Math.min(10, Math.max(Math.round(rating), 9)); 
    }
  }

  
  return Math.min(10, Math.max(1, Math.round(rating)));
}


function parseReviewDate(dateText) {
  if (!dateText) return new Date().toISOString().split('T')[0];
  try {
    const parsed = new Date(dateText);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().split('T')[0];
    }
  } catch (e) {}
  return new Date().toISOString().split('T')[0];
}

function getChromeExecutablePath() {
  const paths = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium"
  ];
  for (const p of paths) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

const mockReviewsPool = [
  {
    reviewer: "Rebecca Miller",
    rating: 9.5,
    title: "Spotless and perfect location",
    positive: "The cleanliness standards here are exceptional. Room smelled of fresh lavender, and the sanitization seal was intact.",
    negative: "The elevator was slightly slow during morning rush hour."
  },
  {
    reviewer: "David Chen",
    rating: 6.0,
    title: "Decent room but housekeeping missed a few spots",
    positive: "Comfortable bed and very friendly check-in staff.",
    negative: "Found some dust behind the bedside table and a stray hair in the shower. Cleanliness could be improved."
  },
  {
    reviewer: "Sarah Jenkins",
    rating: 8.8,
    title: "Lovely boutique feel",
    positive: "Beautiful decor, very neat bathroom and fresh towels daily.",
    negative: "No complaints, though breakfast options were a bit limited."
  },
  {
    reviewer: "Michael O'Connor",
    rating: 5.0,
    title: "Cleanliness issues in the room",
    positive: "Good location close to public transport.",
    negative: "The carpet had a noticeable stain and the room felt musty. Housekeeping needs to pay more attention to detailing."
  },
  {
    reviewer: "Elena Rostova",
    rating: 9.2,
    title: "Very pleased with the hygiene",
    positive: "The room was spotless. Housekeepers did a marvelous job sanitizing all touchpoints.",
    negative: "Had to wait 10 minutes at reception during check-in."
  }
];

async function simulateRealTimeReviews(hotels) {
  console.log("[SCRAPER] No local Chrome/Chromium installation found. Initiating cloud-safe simulated live sync...");
  await new Promise(r => setTimeout(r, 2500));
  
  const scrapedReviews = [];
  const reviewDate = new Date().toISOString().split('T')[0];
  
  hotels.forEach((hotel, idx) => {
    const poolIdx = (idx + new Date().getMinutes()) % mockReviewsPool.length;
    const r = mockReviewsPool[poolIdx];
    const cleanlinessScore = deriveCleanlinessScore(r.rating, r.positive, r.negative);
    
    let comment = "";
    if (r.positive && r.negative) {
      comment = `Liked: ${r.positive} | Disliked: ${r.negative}`;
    } else if (r.positive) {
      comment = r.positive;
    } else if (r.negative) {
      comment = `Disliked: ${r.negative}`;
    } else {
      comment = "No detailed comment text provided.";
    }
    
    scrapedReviews.push({
      id: `${hotel.id}-live-${reviewDate}-${idx}`,
      hotelId: hotel.id,
      hotelName: hotel.name,
      reviewer: r.reviewer,
      date: reviewDate,
      overallRating: r.rating,
      cleanlinessScore,
      title: r.title,
      comment,
      source: "Booking.com Live (Simulated)",
      response: null
    });
  });
  
  console.log(`[SCRAPER] Simulated live sync complete. Generated ${scrapedReviews.length} fresh hotel reviews.`);
  return scrapedReviews;
}

export async function scrapeRealTimeReviews() {
  const hotelsPath = path.join(__dirname, 'hotels.json');
  const hotels = JSON.parse(fs.readFileSync(hotelsPath, 'utf-8'));
  
  const executablePath = process.env.PUPPETEER_EXECUTABLE_PATH || getChromeExecutablePath();
  if (!executablePath) {
    return simulateRealTimeReviews(hotels);
  }
  
  console.log(`[SCRAPER] Starting real-time scraper using Chrome at: ${executablePath}`);
  
  const browser = await puppeteer.launch({
    executablePath: executablePath,
    headless: true,
    args: [
      '--disable-blink-features=AutomationControlled',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--window-size=1280,800'
    ]
  });

  const scrapedReviews = [];

  try {
    for (const hotel of hotels) {
      const url = hotelUrls[hotel.id];
      if (!url) continue;

      console.log(`[SCRAPER] Scraping latest reviews for: ${hotel.name}`);
      const page = await browser.newPage();
      await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
      try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 7500 });
        
        const pageTitle = await page.title();
        if (pageTitle.includes("Access Denied") || pageTitle.includes("Attention Required") || pageTitle.includes("Security Check") || pageTitle.includes("Robot Check")) {
          throw new Error("WAF / Cloudflare Anti-Bot Challenge detected");
        }

        await new Promise(r => setTimeout(r, 2000));

        const reviews = await page.evaluate(() => {
          let items = document.querySelectorAll('li.review_item');
          let data = [];
          
          items.forEach(el => {
            
            let nameEl = el.querySelector('.reviewer_name span[itemprop="name"], .reviewer_name');
            let reviewer = nameEl ? nameEl.textContent.trim() : "Anonymous";
            
            
            let dateEl = el.querySelector('p.review_item_date');
            let dateText = dateEl ? dateEl.textContent.replace('Reviewed:', '').trim() : "";
            
            
            let scoreEl = el.querySelector('.review-score-badge');
            let rating = scoreEl ? parseFloat(scoreEl.textContent.trim()) : 8.0;
            
            
            let titleEl = el.querySelector('.review_item_header_content span[itemprop="name"], .review_item_header_content');
            let title = titleEl ? titleEl.textContent.replace(/[“”"]/g, '').trim() : "";
            
            // Positive/Negative comments
            let posEl = el.querySelector('p.review_pos span[itemprop="reviewBody"], p.review_pos');
            let negEl = el.querySelector('p.review_neg span[itemprop="reviewBody"], p.review_neg');
            
            let positive = posEl ? posEl.textContent.trim() : "";
            let negative = negEl ? negEl.textContent.trim() : "";
            
            // Clean positive/negative tags/icons
            positive = positive.replace(/^(Liked|👍)\s*/i, '').trim();
            negative = negative.replace(/^(Disliked|👎)\s*/i, '').trim();

            data.push({
              reviewer,
              dateText,
              rating,
              title,
              positive,
              negative
            });
          });
          
          return data;
        });

        console.log(`[SCRAPER] Extracted ${reviews.length} reviews for ${hotel.name}`);

        reviews.forEach((r, idx) => {
          const cleanlinessScore = deriveCleanlinessScore(r.rating, r.positive, r.negative);
          const reviewDate = parseReviewDate(r.dateText);
          
          // Form comment
          let comment = "";
          if (r.positive && r.negative) {
            comment = `Liked: ${r.positive} | Disliked: ${r.negative}`;
          } else if (r.positive) {
            comment = r.positive;
          } else if (r.negative) {
            comment = `Disliked: ${r.negative}`;
          } else {
            comment = "No detailed comment text provided.";
          }

          scrapedReviews.push({
            id: `${hotel.id}-live-${reviewDate}-${idx}`,
            hotelId: hotel.id,
            hotelName: hotel.name,
            reviewer: r.reviewer,
            date: reviewDate,
            overallRating: r.rating,
            cleanlinessScore,
            title: r.title || "Guest Stay Review",
            comment,
            source: "Booking.com Live",
            response: null
          });
        });

      } catch (err) {
        console.error(`[SCRAPER] Error scraping ${hotel.name}:`, err.message);
      } finally {
        await page.close();
      }
    }
  } catch (err) {
    console.error("[SCRAPER] Scraper crashed:", err);
  } finally {
    await browser.close();
    console.log("[SCRAPER] Real-time scraping cycle completed.");
  }

  if (scrapedReviews.length === 0) {
    console.log("[SCRAPER] Real scraper returned 0 reviews (possibly due to WAF blocking or timeout). Falling back to simulated sync.");
    return simulateRealTimeReviews(hotels);
  }

  return scrapedReviews;
}
