import sqlite3
import os
import json
from datetime import datetime
from typing import List, Dict, Optional, Any

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "events.db")

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    
    # Events table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        organizer TEXT NOT NULL,
        event_type TEXT NOT NULL,
        start_date TEXT NOT NULL,
        time TEXT,
        location TEXT NOT NULL,
        mode TEXT NOT NULL,
        registration_deadline TEXT,
        official_url TEXT NOT NULL,
        tags TEXT, -- JSON array
        perks TEXT,
        description TEXT,
        verification_status TEXT DEFAULT 'verified',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Subscribers table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS subscribers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        preferences TEXT, -- JSON array
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Scrape Activity Logs
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS scrape_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        source TEXT NOT NULL,
        events_found INTEGER NOT NULL,
        status TEXT NOT NULL
    )
    """)

    conn.commit()
    conn.close()

def upsert_event(event_dict: Dict[str, Any]) -> bool:
    """Inserts a new event or updates existing if already present. Returns True if inserted, False if updated."""
    conn = get_connection()
    cursor = conn.cursor()

    tags_json = json.dumps(event_dict.get("tags", []))
    ev_id = event_dict.get("id")

    cursor.execute("SELECT id FROM events WHERE id = ?", (ev_id,))
    exists = cursor.fetchone() is not None
    verification_status = event_dict.get("verification_status", "verified")

    if exists:
        cursor.execute("""
        UPDATE events SET
            title = ?, organizer = ?, event_type = ?, start_date = ?,
            time = ?, location = ?, mode = ?, registration_deadline = ?,
            official_url = ?, tags = ?, perks = ?, description = ?,
            verification_status = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
        """, (
            event_dict.get("title"),
            event_dict.get("organizer"),
            event_dict.get("event_type"),
            event_dict.get("start_date"),
            event_dict.get("time", "10:00 AM IST"),
            event_dict.get("location"),
            event_dict.get("mode"),
            event_dict.get("registration_deadline"),
            event_dict.get("official_url"),
            tags_json,
            event_dict.get("perks", ""),
            event_dict.get("description", ""),
            verification_status,
            ev_id
        ))
        inserted = False
    else:
        cursor.execute("""
        INSERT INTO events (
            id, title, organizer, event_type, start_date, time,
            location, mode, registration_deadline, official_url,
            tags, perks, description, verification_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            ev_id,
            event_dict.get("title"),
            event_dict.get("organizer"),
            event_dict.get("event_type"),
            event_dict.get("start_date"),
            event_dict.get("time", "10:00 AM IST"),
            event_dict.get("location"),
            event_dict.get("mode"),
            event_dict.get("registration_deadline"),
            event_dict.get("official_url"),
            tags_json,
            event_dict.get("perks", ""),
            event_dict.get("description", ""),
            verification_status
        ))
        inserted = True

    conn.commit()
    conn.close()
    return inserted

def get_all_events(query: Optional[str] = None, event_type: Optional[str] = None) -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()

    sql = "SELECT * FROM events ORDER BY start_date ASC"
    cursor.execute(sql)
    rows = cursor.fetchall()
    conn.close()

    events = []
    for row in rows:
        item = dict(row)
        try:
            item["tags"] = json.loads(item["tags"]) if item["tags"] else []
        except:
            item["tags"] = []
        
        # Apply filters
        if event_type and event_type.lower() != "all" and item["event_type"].lower() != event_type.lower():
            continue
        
        if query:
            q = query.lower()
            corpus = f"{item['title']} {item['organizer']} {item['location']} {' '.join(item['tags'])} {item['perks']}".lower()
            if q not in corpus:
                continue

        events.append(item)

    return events

def add_subscriber(email: str, preferences: List[str] = None) -> bool:
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT OR REPLACE INTO subscribers (email, preferences) VALUES (?, ?)", 
                       (email, json.dumps(preferences or ["all"])))
        conn.commit()
        success = True
    except Exception as e:
        success = False
    finally:
        conn.close()
    return success

def log_scrape_activity(source: str, count: int, status: str = "success"):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO scrape_logs (source, events_found, status) VALUES (?, ?, ?)",
                   (source, count, status))
    conn.commit()
    conn.close()

def get_event_by_id(event_id: str) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM events WHERE id = ?", (event_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None
    item = dict(row)
    try:
        item["tags"] = json.loads(item["tags"]) if item["tags"] else []
    except Exception:
        item["tags"] = []
    return item

def get_scrape_logs(limit: int = 12) -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT id, timestamp, source, events_found, status FROM scrape_logs ORDER BY id DESC LIMIT ?",
        (limit,)
    )
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_stats_data() -> Dict[str, Any]:
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) FROM events")
    total = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM events WHERE LOWER(event_type) = 'hackathon'")
    hackathons = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM events WHERE LOWER(mode) = 'online'")
    online = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM subscribers")
    subscribers = cursor.fetchone()[0]

    cursor.execute("SELECT timestamp FROM scrape_logs ORDER BY id DESC LIMIT 1")
    last_scrape = cursor.fetchone()
    last_scrape_time = last_scrape[0] if last_scrape else "Just now"

    conn.close()
    return {
        "total_events": total,
        "hackathons": hackathons,
        "online_events": online,
        "subscribers": subscribers,
        "last_scrape": last_scrape_time,
        "verification_rate": "100%"
    }

# Auto initialize schema on module import
init_db()
