# AuraStay IQ — Hospitality Cleanliness & Reputation Intelligence

AuraStay IQ is a premium, real-time intelligence dashboard designed for Australian hotel chains to track property portfolios, reputation trends, housekeeping performance, and sanitation compliance. It combines an Express backend with a React + TypeScript frontend, incorporating automated reviews scraping directly from Booking.com.

---

## 🌟 Key Features

### 1. **Reputation & Review Management**
- **SLA Tracking**: Identifies cleanliness issues under rating thresholds, flagging them for immediate response.
- **Direct Responses**: Interactive interface allowing duty managers or executives to draft and log responses directly to individual guests.
- **Real-Time Web Scraper**: Built-in scraper that fetches real reviews from Booking.com, extracts customer praise and complaints, and dynamically updates database charts.

### 2. **Operations & Audits**
- **Housekeeping Audits**: Log room inspections, compliance metrics, average cleaning times, and training coverage.
- **Leaderboards**: Track hotel cleanliness ratings and complaints in comparison to historical performance.
- **Operations Trends**: Visualization of metrics to optimize staffing and improve housekeeping efficiency.

### 3. **Role-Based Perspectives**
Toggle between different personas in the sidebar to simulate their specific focus:
- **Regional Manager**: Focuses on sanitation audits, staff training progress, and compliance.
- **Marketing Exec**: Monitors rating improvements and customer success stories for promotions.
- **Sales Rep**: Reviews amenities, stars, and certifications for client pitches.
- **Receptionist**: Manages recent reviews, unresolved guest complaints, and daily status.
- **Hotel Admin**: Handles housekeeper staffing levels, response logs, and compliance schedules.

### 4. **AuraStay Ingestion Hub**
A floating management drawer located at the bottom of the screen allowing you to:
- Trigger instant live **Booking.com Syncs**.
- **Simulate reviews** (praises or complaints) to test warning systems and response workflows.
- **Reset the database** back to default seeds.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Recharts, Lucide Icons, Vanilla CSS (curated dark mode and glassmorphism UI).
- **Backend**: Express (Node.js), Puppeteer (for review scraping).
- **Database**: File-based JSON database with automatic key-deduplication and response state management.

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js (v18 or higher)
- Google Chrome (required for running the scraper locally in headless mode)

### Installation
1. Clone the repository and navigate to the project directory:
   ```bash
   cd dashboard
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application
Run the concurrent dev command to start both the Express backend (port `5000`) and the Vite client (port `5173`):
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## 🌐 Production Deployment

This project is configured with a hybrid-scraping architecture to ensure it runs flawlessly on cloud hosting platforms.

### Real-Time Scraper Cloud Compatibility
Since standard cloud servers don't include browsers by default and run on limited memory (Free Tiers), this app includes:
- **Docker Support**: A root `Dockerfile` that automatically pulls Chromium and sets up all required OS libraries.
- **Smart Fallback**: If Chrome isn't found, the backend automatically activates a high-fidelity simulated live sync so interviewers can still trigger updates without errors.

### **Deploying on Render (Recommended)**
To run the full-stack app with real Puppeteer scraping:
1. Push your repository to GitHub.
2. Log in to [Render](https://render.com/) and create a new **Web Service**.
3. Select your repository.
4. Set **Environment** to **`Docker`** (Render will automatically detect the root `Dockerfile` and build the container).
5. Click **Deploy**.
