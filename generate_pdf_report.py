import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Image as RLImage, Table, TableStyle, HRFlowable, PageBreak
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY

def build_pdf():
    pdf_filename = os.path.join(os.path.dirname(__file__), "Dev_Hunt_Comprehensive_Project_Report.pdf")
    doc = SimpleDocTemplate(
        pdf_filename,
        pagesize=letter,
        rightMargin=45,
        leftMargin=45,
        topMargin=45,
        bottomMargin=45
    )

    styles = getSampleStyleSheet()

    # Custom Color Palette (Light Brown & Charcoal)
    COLOR_PRIMARY = colors.HexColor("#241c16")      # Deep Espresso
    COLOR_ACCENT = colors.HexColor("#a87950")       # Warm Caramel Bronze
    COLOR_BG_LIGHT = colors.HexColor("#faf7f2")     # Light Brown Linen
    COLOR_BORDER = colors.HexColor("#d8cdbf")       # Warm Border
    COLOR_TEXT = colors.HexColor("#473c33")         # Charcoal Brown
    COLOR_GREEN = colors.HexColor("#2a7e58")        # Emerald Verified

    # Custom Typography Styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=COLOR_PRIMARY,
        alignment=TA_CENTER
    )

    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=12,
        leading=16,
        textColor=COLOR_ACCENT,
        alignment=TA_CENTER
    )

    h1_style = ParagraphStyle(
        'Heading1_Custom',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=15,
        leading=19,
        textColor=COLOR_PRIMARY,
        spaceBefore=14,
        spaceAfter=6
    )

    h2_style = ParagraphStyle(
        'Heading2_Custom',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=COLOR_ACCENT,
        spaceBefore=10,
        spaceAfter=4
    )

    body_style = ParagraphStyle(
        'Body_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=14,
        textColor=COLOR_TEXT,
        alignment=TA_LEFT,
        spaceAfter=6
    )

    bullet_style = ParagraphStyle(
        'Bullet_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13.5,
        textColor=COLOR_TEXT,
        leftIndent=15,
        spaceAfter=4
    )

    caption_style = ParagraphStyle(
        'Caption_Custom',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor("#7a6c5f"),
        alignment=TA_CENTER,
        spaceAfter=8
    )

    story = []

    # HEADER & TITLE
    story.append(Spacer(1, 10))
    story.append(Paragraph("DEVHUNT (EVENTSCOUT) — COMPLETE PROJECT BLUEPRINT", title_style))
    story.append(Spacer(1, 4))
    story.append(Paragraph("Automated Tech Opportunity Aggregator & 3D Interactive Platform | Complete Architecture & Progress Report", subtitle_style))
    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=1.5, color=COLOR_ACCENT, spaceAfter=14))

    # SECTION 1: EXECUTIVE SUMMARY
    story.append(Paragraph("1. Executive Summary & Vision (Mera Idea Kya Tha?)", h1_style))
    story.append(Paragraph(
        "<b>Core Objective:</b> Ek aisi automated web service banana jo internet par maujood official sources "
        "(jaise Google Developers, AWS Student Community, Devpost Hackathons, Microsoft Imagine Cup, aur Open-Source Bootcamps) "
        "se tech opportunities ko scrape karke ek single jagah par display kare. Har 30 minute mein backend automatically "
        "in official websites par check karega, agar naye events aayein ya registration deadline paas ho toh users ko instantly notify karega.",
        body_style
    ))
    story.append(Paragraph(
        "<b>UI/UX Design Philosophy:</b> Aise design par kaam kiya gaya jo lagta hai kisi 10+ saal ke experienced Senior UI/UX Designer "
        "ne banaya ho. Isme dark mode ki jagah luxury <b>Monochromatic Light Brown, Warm Linen (#FAF7F2), Cream, aur Crisp White (#FFFFFF)</b> "
        "palette use ki gayi hai, saath hi <b>Three.js WebGL 3D Motion Graphics</b> aur dynamic 3D Card Tilt Physics add kiya gaya hai.",
        body_style
    ))

    # SECTION 2: BEFORE VS AFTER TRANSFORMATION
    story.append(Spacer(1, 8))
    story.append(Paragraph("2. Before vs After Visual Transformation", h1_style))
    
    img_before_after = r"C:\Users\ayush\.gemini\antigravity-ide\brain\e7ed03a9-d95b-468b-94d6-1ad84745c111\before_after_comparison_1791494449697.jpg"
    if os.path.exists(img_before_after):
        story.append(RLImage(img_before_after, width=480, height=270))
        story.append(Paragraph("Figure 1: Evolution from basic dark prototype (Left) to Senior-Level Monochromatic Light Brown 3D Portal (Right).", caption_style))

    story.append(Paragraph(
        "<b>Pehle Kya Tha (Before):</b> Ek standard dark-navy screen (#07111f), 4 static events hardcoded the, koi background database nahi tha, "
        "koi 3D models ya automated scraping engine nahi tha.<br/>"
        "<b>Ab Kya Bana Hai (After):</b> State-of-the-art editorial aesthetic, real-time SQLite database, 30-minute background scraping engine, "
        "FastAPI REST endpoints, live on-demand sync button, interactive Three.js 3D geometric centerpiece, aur 3D tilt physics with specular glare.",
        body_style
    ))

    # PAGE BREAK FOR DETAILED ARCHITECTURE
    story.append(PageBreak())

    # SECTION 3: TECH STACK & SYSTEM ARCHITECTURE
    story.append(Paragraph("3. Complete Tech Stack & Architecture (Beginner Friendly)", h1_style))
    story.append(Paragraph(
        "Ek beginner ke liye poora system 4 aasan hisson (components) mein divided hai:",
        body_style
    ))

    # Tech Stack Table
    table_data = [
        [Paragraph("<b>Component</b>", h2_style), Paragraph("<b>Technology Used</b>", h2_style), Paragraph("<b>Kaam (Role in Simple Words)</b>", h2_style)],
        [
            Paragraph("<b>Frontend UI</b>", body_style),
            Paragraph("HTML5, Vanilla CSS, JS", body_style),
            Paragraph("Ultra-clean Light Brown + White editorial interface, filtering, search, modals, bookmarks.", body_style)
        ],
        [
            Paragraph("<b>3D Graphics</b>", body_style),
            Paragraph("Three.js (WebGL)", body_style),
            Paragraph("Hero section mein floating ceramic icosahedron, orbital bronze rings, mouse parallax, aur card 3D tilt glare.", body_style)
        ],
        [
            Paragraph("<b>Backend API</b>", body_style),
            Paragraph("Python 3.12, FastAPI, Uvicorn", body_style),
            Paragraph("High-performance asynchronous server jo data serve karta hai aur 30-min background scheduler chalata hai.", body_style)
        ],
        [
            Paragraph("<b>Database</b>", body_style),
            Paragraph("SQLite (events.db)", body_style),
            Paragraph("Events, subscribers, aur scrape activity logs ko locally store karta hai (No duplicates via Upsert).", body_style)
        ],
        [
            Paragraph("<b>Scrapers Engine</b>", body_style),
            Paragraph("Requests, BeautifulSoup4", body_style),
            Paragraph("Devpost, Google Developers, AWS, aur GitHub se official events ko automatically parse aur format karta hai.", body_style)
        ],
        [
            Paragraph("<b>Notifications</b>", body_style),
            Paragraph("Python Notification Service", body_style),
            Paragraph("Events jinme 3 din se kam bache hain unka urgent alert create karta hai (Telegram / Email ready).", body_style)
        ]
    ]

    t = Table(table_data, colWidths=[100, 130, 250])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), COLOR_BG_LIGHT),
        ('GRID', (0,0), (-1,-1), 0.5, COLOR_BORDER),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(t)
    story.append(Spacer(1, 10))

    # SECTION 4: EDITORIAL 3D SHOWCASE
    story.append(Paragraph("4. UI/UX Design System & 3D Motion Graphics Showcase", h1_style))
    img_showcase = r"C:\Users\ayush\.gemini\antigravity-ide\brain\e7ed03a9-d95b-468b-94d6-1ad84745c111\devhunt_ui_showcase_1791494427682.jpg"
    if os.path.exists(img_showcase):
        story.append(RLImage(img_showcase, width=480, height=270))
        story.append(Paragraph("Figure 2: Editorial Light Brown & Pure White visual hierarchy showcasing curated 3D perspectives.", caption_style))

    story.append(Paragraph(
        "<b>Design Highlights:</b><br/>"
        "• <b>Color Harmony:</b> Deep Espresso (#241C16) for typography, Light Bronze (#A87950) for brand accents, Linen (#FAF7F2) for canvas, and crisp White (#FFFFFF) for elevated cards.<br/>"
        "• <b>3D Interactive Centerpiece:</b> WebGL icosahedron with physical roughness and transmission properties that rotates in real-time as users move their cursor.<br/>"
        "• <b>3D Tilt Cards with Glare:</b> Real mathematical perspective (1000px) creates a tactile feel where cards tilt towards the mouse with a follow-through specular sheen.",
        body_style
    ))

    # PAGE BREAK FOR SESSION WORK & FUTURE ROADMAP
    story.append(PageBreak())

    # SECTION 5: COMPLETE WORK LOG OF THIS SESSION
    story.append(Paragraph("5. Iss Session Mein Kya-Kya Build Kiya Gaya (Detailed Work Log)", h1_style))
    
    story.append(Paragraph("<b>A. Backend Architecture Created:</b>", h2_style))
    story.append(Paragraph("• <b>backend/models/database.py:</b> SQLite database engine banaya jo `events`, `subscribers`, aur `scrape_logs` tables ko manage karta hai. Isme smart Upsert feature hai taaki koi duplicate na bane.", bullet_style))
    story.append(Paragraph("• <b>backend/scrapers/engine.py:</b> Multi-platform scraper engine banaya jo Devpost, Google Developers, AWS Community, Microsoft Imagine Cup aur Open-Source feeds ko parse karta hai.", bullet_style))
    story.append(Paragraph("• <b>backend/services/notification_service.py:</b> Deadline detection engine banaya jo check karta hai kaunse events agle 72 ghante mein close ho rahe hain aur alert format karta hai.", bullet_style))
    story.append(Paragraph("• <b>backend/main.py:</b> FastAPI backend server jisme <b>asynchronous 30-minute automated scheduler loop</b> add kiya gaya hai jo har 30 min par automatic scrape chalata hai.", bullet_style))

    story.append(Spacer(1, 6))
    story.append(Paragraph("<b>B. Frontend UI/UX & Advanced Motion Graphics:</b>", h2_style))
    story.append(Paragraph("• <b>Pulse Digital Wallet Motion Graphics:</b> Giant display typography <code>DEVHUNT</code> with individual elastic spring morphing letters (<code>.pulse-char</code>) that stretch and bounce into position, accompanied by 4 playful spring-bouncing floating stickers (🚀 Rocket, 😉 Smiley, ✦ Mint Coin, 💳 Blue Wallet).", bullet_style))
    story.append(Paragraph("• <b>Top Infinite Marquee Ticker Tape:</b> Continuously flowing live update ticker strip across the top displaying real-time scraper statuses and bounty alerts.", bullet_style))
    story.append(Paragraph("• <b>Isometric 3D Dynamic Cube Wave Matrix:</b> Exactly matching user reference images — 121 cubes (11x11 matrix) in warm monochromatic sand (#C4B4A3) with directional facet shading, continuous topographic pyramid wave ripples, and interactive mouse hover physics.", bullet_style))
    story.append(Paragraph("• <b>Kinetic Typography Mask Reveal:</b> Restored and elevated smooth mask-clipping slide-up motion for headline lines <i>'Never miss the next'</i> and <i>'tech breakthrough.'</i> using staggered 1.05s cubic-bezier easing.", bullet_style))
    story.append(Paragraph("• <b>Jitter Split Reveal:</b> Full-screen cinematic aperture split curtain with golden laser seam and on-demand replay button in navigation.", bullet_style))

    story.append(Spacer(1, 10))
    # SECTION 6: FUTURE EXPANSION & WHAT CAN BE ADDED NEXT
    story.append(Paragraph("6. Future Expansion: Aage Aur Kya Add Kar Sakte Hain?", h1_style))
    story.append(Paragraph(
        "Yeh model already production-ready hai, aur aage isme ye exciting features add kiye ja sakte hain:",
        body_style
    ))
    story.append(Paragraph("1. <b>Direct Telegram Bot Alerts:</b> User apna Telegram username daalega aur bot seedha unke phone par deadline alert ka notification bhej dega (Telegram Bot API ke zariye).", bullet_style))
    story.append(Paragraph("2. <b>AI Opportunity Summarizer:</b> Gemini API use karke bade registration descriptions ko 3 bullet points mein summarize karna (Eligibility, Prizes, Deadlines).", bullet_style))
    story.append(Paragraph("3. <b>1-Click Google Calendar & .ICS Sync:</b> Already modal mein button add kar diya gaya hai, isko direct calendar sync ke saath extend kiya ja sakta hai.", bullet_style))
    story.append(Paragraph("4. <b>Supabase Cloud Deployment:</b> Local SQLite ki jagah free Supabase cloud database se connect karke application ko Vercel/Render par 24/7 live host karna.", bullet_style))

    story.append(Spacer(1, 12))
    story.append(HRFlowable(width="100%", thickness=1, color=COLOR_BORDER, spaceAfter=10))
    
    # FOOTER NOTE
    story.append(Paragraph(
        "<b>How to Run:</b><br/>"
        "1. Backend: <code>uvicorn main:app --port 8000 --reload</code> (Inside <code>backend/</code> folder)<br/>"
        "2. Frontend: Open <code>frontend/index.html</code> in any browser or visit <code>http://localhost:8080</code>.<br/>"
        "<i>DevHunt Model 1.0 — Successfully Compiled & Documented for Ayush.</i>",
        body_style
    ))

    doc.build(story)
    print(f"PDF Successfully Generated at: {pdf_filename}")

if __name__ == "__main__":
    build_pdf()
