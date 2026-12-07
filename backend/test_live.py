import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from models.database import init_db, get_all_events
from scrapers.engine import run_all_scrapers

def test():
    print("Initializing Database...")
    init_db()
    print("Executing live scrapers against official portals...")
    res = run_all_scrapers()
    print("Aggregator output:", res)
    events = get_all_events()
    print(f"\nTotal live events in database: {len(events)}")
    for i, e in enumerate(events, 1):
        print(f"{i}. [{e['organizer']}] {e['title']}")
        print(f"   Official Live Link: {e['official_url']}")
        print(f"   Mode: {e['mode']} | Deadline: {e['registration_deadline']}")

if __name__ == "__main__":
    test()
