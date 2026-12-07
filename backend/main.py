import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any

from models.database import init_db, get_all_events, get_event_by_id, upsert_event, add_subscriber, get_stats_data, get_scrape_logs
from scrapers.engine import run_all_scrapers
from services.notification_service import dispatch_simulation_alerts, get_urgent_deadlines

# Background task for 30-minute automated scraper
async def periodic_scraper_runner():
    """Runs scrapers every 30 minutes in the background."""
    while True:
        try:
            print("[Scheduler] Running 30-minute automated opportunity scrape...")
            result = run_all_scrapers()
            print(f"[Scheduler] Scrape complete: {result['total_scraped']} events processed ({result['new_inserted']} new).")
            # Check for urgent deadline alerts
            alerts = dispatch_simulation_alerts()
            if alerts["urgent_count"] > 0:
                print(f"[Notifications] {alerts['urgent_count']} urgent opportunities within 72h deadline window.")
        except Exception as e:
            print(f"[Scheduler Error] Automated scrape failed: {e}")
        # Wait 30 minutes (1800 seconds)
        await asyncio.sleep(1800)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure DB exists and seed initial data if empty
    init_db()
    current = get_all_events()
    if len(current) == 0:
        print("[Startup] Initializing database with first official scrape...")
        run_all_scrapers()
    
    # Start background scheduler
    task = asyncio.create_task(periodic_scraper_runner())
    yield
    # Shutdown
    task.cancel()

app = FastAPI(title="DevHunt & EventScout API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class EventIn(BaseModel):
    id: Optional[str] = None
    title: str
    organizer: str
    event_type: str
    start_date: str
    time: Optional[str] = "10:00 AM IST"
    location: str
    mode: str
    registration_deadline: Optional[str] = None
    official_url: str
    tags: List[str] = []
    perks: Optional[str] = None
    description: Optional[str] = None

class SubscriberIn(BaseModel):
    email: str
    preferences: Optional[List[str]] = ["all"]

@app.get("/")
def root():
    return {
        "name": "DevHunt Opportunity Radar API",
        "version": "1.0.0",
        "status": "operational",
        "update_interval": "Every 30 minutes (1800s)",
        "docs_url": "/docs"
    }

@app.get("/events")
def list_events(q: Optional[str] = None, event_type: Optional[str] = None):
    return get_all_events(query=q, event_type=event_type)

@app.get("/events/{event_id}")
def get_event_detail(event_id: str):
    ev = get_event_by_id(event_id)
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")
    return ev

@app.get("/events/{event_id}/ics")
def download_event_ics(event_id: str):
    ev = get_event_by_id(event_id)
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found")
    date_compact = (ev.get("start_date") or "2026-12-20").replace("-", "")
    summary = (ev.get("title") or "DevHunt Opportunity").replace("\n", " ")
    location = (ev.get("location") or "Online").replace("\n", " ")
    desc = f"{ev.get('description', '')}\\nOfficial Portal: {ev.get('official_url', '')}".replace("\n", "\\n")
    ics_content = (
        "BEGIN:VCALENDAR\r\n"
        "VERSION:2.0\r\n"
        "PRODID:-//DevHunt//Opportunity Radar//EN\r\n"
        "BEGIN:VEVENT\r\n"
        f"UID:{event_id}@devhunt.local\r\n"
        f"DTSTART:{date_compact}T090000Z\r\n"
        f"DTEND:{date_compact}T180000Z\r\n"
        f"SUMMARY:{summary}\r\n"
        f"LOCATION:{location}\r\n"
        f"DESCRIPTION:{desc}\r\n"
        f"URL:{ev.get('official_url', '')}\r\n"
        "END:VEVENT\r\n"
        "END:VCALENDAR\r\n"
    )
    return Response(
        content=ics_content,
        media_type="text/calendar",
        headers={"Content-Disposition": f'attachment; filename="{event_id}.ics"'}
    )

@app.post("/events/submit")
def submit_event(event: EventIn):
    data = event.model_dump()
    if not data.get("id"):
        data["id"] = f"community-{int(asyncio.get_event_loop().time() * 1000)}"
    data["verification_status"] = "community-submitted"
    inserted = upsert_event(data)
    return {"status": "success", "event_id": data["id"], "inserted": inserted}

@app.post("/scrape/run")
def trigger_scrape(background_tasks: BackgroundTasks):
    """Manual on-demand trigger from UI."""
    result = run_all_scrapers()
    return result

@app.get("/scrape/logs")
def scrape_logs(limit: int = 12):
    return get_scrape_logs(limit=limit)

@app.post("/subscribe")
def subscribe_user(payload: SubscriberIn):
    success = add_subscriber(payload.email, payload.preferences)
    if not success:
        raise HTTPException(status_code=400, detail="Could not process subscription")
    return {"status": "success", "message": f"Alerts activated for {payload.email}"}

@app.get("/alerts/check")
def check_alerts():
    return dispatch_simulation_alerts()

@app.get("/stats")
def get_stats():
    return get_stats_data()
