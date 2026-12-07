# HackyFi — Student Tech Opportunity & Hackathon Radar

A student-focused tech events, hackathons, and developer opportunity aggregator combining a **FastAPI + SQLite** auto-scraping engine with a **3D interactive Three.js** editorial web interface.

---

## ✨ Key Features

- **3D Global Opportunity Radar**: Interactive Three.js WebGL geodesic globe with dual orbital gyroscope rings, 14 pulsing beacon nodes, mouse parallax, and dynamic theme reactivity (`frontend/three-scene.js`).
- **Warm Linen Light & Espresso Dark Mode**: One-click theme switcher persisted in `localStorage` that updates both the UI tokens and the 3D WebGL scene.
- **`Ctrl + K` / `⌘K` Command Palette**: Keyboard-first Spotlight search to jump to any opportunity, switch views/filters, toggle Dark Mode, trigger feed syncs, or open live telemetry.
- **Closing Soon Radar Strip**: Highlights urgent opportunities closing within 7 days with live day countdown badges.
- **Multi-Dimensional Discovery**:
  - Real-time keyword search & trending quick-filter chips (`#AI & Gemini`, `#AWS`, `#Hackathons`, `#Web3`, `#Open Source`, `#NVIDIA`).
  - Category filters (`All`, `Hackathon`, `Workshop`, `Conference`, `Bootcamp`, `Saved`) + Format chips (`All Modes`, `Online`, `Offline`, `Hybrid`).
  - Switch between **3D Tilt Card Grid** and **Chronological Timeline View**, plus sorting by Event Date, Soonest Deadline, or Title (A–Z).
- **Side-by-Side Comparison Matrix**: Select up to 3 opportunities using `+ Compare` to inspect dates, deadlines, formats, perks, and links side-by-side.
- **Calendar & Sharing Tools**: Countdown alerts, **Google Calendar** integration, downloadable **`.ics` calendar invites** (`/events/{id}/ics`), and `?id=` shareable deep links.
- **Live Scraper Telemetry & Alerts**: Click the navbar status badge to view recent SQLite scrape logs (`/scrape/logs`) and 72-hour urgent alert queues (`/alerts/check`).
- **Offline-Resilient Frontend**: Automatically falls back to local curated data and client-side `.ics`/submission handling when the backend is offline.
- **Interactive Panda Companion**: Eye-tracking bottom-right mascot offering quick tips, urgent deadline counts, and a minimize toggle.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Python, FastAPI, Uvicorn, Pydantic, SQLite (`sqlite3`) |
| **Scraping** | `requests`, `beautifulsoup4`, 30-minute `asyncio` background scheduler |
| **Frontend** | Vanilla HTML5, CSS3 (custom design system), ES6+ JavaScript, Three.js (`r128`) |
| **Typography** | `Michegar` (Brand & Hero Display), `Plus Jakarta Sans`, `Playfair Display` |

---

## 📁 Project Structure

```text
├── backend/
│   ├── main.py                         # FastAPI app, 30-min scheduler, REST API & .ics export
│   ├── requirements.txt                # Python dependencies
│   ├── test_live.py                    # CLI verification script for scrapers & SQLite DB
│   ├── models/
│   │   ├── database.py                 # SQLite initialization, event upserts, stats & logs
│   │   └── schema.sql                  # Reference relational schema
│   ├── scrapers/
│   │   └── engine.py                   # Devpost, Google, AWS, Microsoft, OSS & AI ecosystem scrapers
│   └── services/
│       └── notification_service.py     # 72-hour urgent deadline scanner & Telegram alert formatter
├── frontend/
│   ├── index.html                      # Main application markup & modals
│   ├── style.css                       # Editorial Light & Espresso Dark design system
│   ├── app.js                          # API sync, Command Palette, Compare, Timeline & Panda logic
│   └── three-scene.js                  # 3D WebGL Global Opportunity Radar
├── .github/workflows/
│   └── daily-scrape.yml                # GitHub Actions 30-minute workflow template
└── generate_pdf_report.py              # ReportLab project report generator
```

---

## 🚀 Quick Start

### 1. Run Backend (FastAPI + SQLite)
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload
```
- Backend API: `http://127.0.0.1:8000`
- Interactive Swagger Docs: `http://127.0.0.1:8000/docs`

### 2. Run Frontend
Serve the `frontend/` directory with any static HTTP server (or open `frontend/index.html` directly):
```bash
python -m http.server 8080 --directory frontend
```
Then open **`http://localhost:8080`** in your browser.

### 3. Verify Scrapers via CLI (Optional)
```bash
python backend/test_live.py
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | API health & scheduler status |
| `GET` | `/events` | List events (supports `?q=` and `?event_type=`) |
| `GET` | `/events/{event_id}` | Fetch single event details |
| `GET` | `/events/{event_id}/ics` | Download `.ics` calendar invite |
| `POST` | `/events/submit` | Submit a community opportunity |
| `POST` | `/scrape/run` | Trigger immediate scraper run |
| `GET` | `/scrape/logs` | View recent scraper execution logs |
| `POST` | `/subscribe` | Save email & category alert preferences |
| `GET` | `/alerts/check` | Preview urgent opportunities closing within 72 hours |
| `GET` | `/stats` | Aggregate metrics (events, hackathons, online count, last scrape) |
