import os
import json
from datetime import datetime
from typing import List, Dict, Any
from models.database import get_connection

def get_urgent_deadlines(days_threshold: int = 3) -> List[Dict[str, Any]]:
    """Returns verified opportunities whose registration deadline is within `days_threshold`."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM events WHERE registration_deadline IS NOT NULL")
    rows = cursor.fetchall()
    conn.close()

    urgent = []
    now = datetime.now()

    for row in rows:
        item = dict(row)
        deadline_str = item.get("registration_deadline")
        if deadline_str:
            try:
                deadline_dt = datetime.strptime(deadline_str, "%Y-%m-%d")
                diff = (deadline_dt - now).days + 1
                if 0 <= diff <= days_threshold:
                    item["days_left"] = diff
                    urgent.append(item)
            except Exception:
                continue

    return urgent

def format_telegram_alert(event: Dict[str, Any]) -> str:
    """Formats Markdown message for Telegram notification."""
    days = event.get("days_left", 2)
    return (
        f"🚨 *URGENT DEVHUNT ALERT* 🚨\n\n"
        f"*{event['title']}*\n"
        f"🏢 Organizer: {event['organizer']}\n"
        f"⏳ Deadline: {days} days left ({event['registration_deadline']})\n"
        f"📍 Mode: {event['mode']} ({event['location']})\n"
        f"🎁 Perks: {event.get('perks', 'Verified Opportunity')}\n\n"
        f"👉 [Register on Official Portal]({event['official_url']})\n"
    )

def dispatch_simulation_alerts() -> Dict[str, Any]:
    """Scans for urgent opportunities and logs/dispatches notification alerts."""
    urgent = get_urgent_deadlines(days_threshold=3)
    alerts_dispatched = []

    for ev in urgent:
        msg = format_telegram_alert(ev)
        alerts_dispatched.append({
            "event_id": ev["id"],
            "title": ev["title"],
            "days_left": ev["days_left"],
            "preview": msg
        })

    return {
        "urgent_count": len(urgent),
        "alerts": alerts_dispatched,
        "timestamp": datetime.now().isoformat()
    }
