# Scrapers

Create one parser per official source.

Each scraper should return the same normalized Event shape.

Recommended order:
1. Check for official API/feed.
2. Otherwise use permitted public HTML parsing.
3. Validate title/date/official URL.
4. Normalize into Event.
5. Deduplicate before database upsert.

Do not copy search-engine result pages as the source of truth.
