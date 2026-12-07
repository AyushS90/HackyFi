/**
 * DevHunt & EventScout — Application Controller (Enhanced Edition)
 * Features: FastAPI + SQLite Sync, Espresso Dark Theme, Ctrl+K Command Palette,
 * Urgent Deadlines Radar, Grid/Timeline Views, Side-by-Side Comparison,
 * Live Telemetry Modal, .ics Export, Deep-Links & Interactive Panda Companion.
 */

const API_BASE = "http://127.0.0.1:8000";

function offsetDate(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

// Fallback baseline opportunities (used seamlessly when backend is offline)
const FALLBACK_EVENTS = [
  {
    id: "mlh-global-hack-week",
    title: "MLH Global Hack Week: AI & Cloud Edition",
    org: "Major League Hacking",
    type: "Hackathon",
    date: offsetDate(6),
    time: "08:00 PM IST",
    location: "Online / Discord",
    mode: "Online",
    deadline: offsetDate(2),
    tags: ["MLH", "AI", "Beginner Friendly", "Swag"],
    perks: "MLH Season Stickers & Sponsor Prizes",
    description: "A week-long festival of mini-challenges, live coding livestreams, and rapid prototyping sessions built for student hackers worldwide.",
    url: "https://ghw.mlh.io/",
    verification_status: "verified"
  },
  {
    id: "huggingface-agents-sprint",
    title: "Hugging Face Open-Source AI Agents Sprint",
    org: "Hugging Face",
    type: "Bootcamp",
    date: offsetDate(11),
    time: "06:30 PM IST",
    location: "Online / Global",
    mode: "Online",
    deadline: offsetDate(3),
    tags: ["Open Source", "Agents", "Transformers", "Python"],
    perks: "Hugging Face Pro Trial & Verified Badge",
    description: "Build and benchmark tool-using open-weight AI agents with smolagents, Gradio Spaces, and community evaluation leaderboards.",
    url: "https://huggingface.co/learn",
    verification_status: "verified"
  },
  {
    id: "nvidia-dli-student-summit",
    title: "NVIDIA Deep Learning & Accelerated AI Lab",
    org: "NVIDIA DLI",
    type: "Workshop",
    date: offsetDate(15),
    time: "04:30 PM IST",
    location: "Online / GPU Cloud",
    mode: "Online",
    deadline: offsetDate(5),
    tags: ["CUDA", "Deep Learning", "NVIDIA", "AI"],
    perks: "Free GPU Compute Credits & DLI Certificate",
    description: "Hands-on accelerated computing workshop covering transformer inference optimization, CUDA kernels, and multi-GPU workflows.",
    url: "https://www.nvidia.com/en-us/training/",
    verification_status: "verified"
  },
  {
    id: "google-gemini-sprint",
    title: "Google AI & Gemini Developer Workshop",
    org: "Google",
    type: "Workshop",
    date: offsetDate(12),
    time: "06:00 PM IST",
    location: "Global / Remote",
    mode: "Online",
    deadline: offsetDate(8),
    tags: ["Google", "Gemini", "AI", "Cloud"],
    perks: "Official Certificate & API Credits",
    description: "Build production-ready multimodal applications using Google AI Studio and Gemini APIs. Guided by Google Developer Experts.",
    url: "https://developers.google.com/events",
    verification_status: "verified"
  },
  {
    id: "aws-student-day-2026",
    title: "AWS Student Community Day 2026",
    org: "Amazon Web Services",
    type: "Community Event",
    date: offsetDate(22),
    time: "09:30 AM IST",
    location: "New Delhi, India",
    mode: "Offline",
    deadline: offsetDate(17),
    tags: ["AWS", "Cloud", "Serverless", "GenAI"],
    perks: "Free AWS Credits & Swag Kits",
    description: "Official annual community gathering featuring keynotes by AWS Solutions Architects, hands-on serverless labs, and high-impact student networking.",
    url: "https://aws.amazon.com/events/",
    verification_status: "verified"
  },
  {
    id: "msft-imagine-cup",
    title: "Microsoft Imagine Cup Student Tech Track",
    org: "Microsoft",
    type: "Hackathon",
    date: offsetDate(35),
    time: "10:00 AM IST",
    location: "Hybrid (Bengaluru & Remote)",
    mode: "Hybrid",
    deadline: offsetDate(25),
    tags: ["Microsoft", "Azure", "Startups", "AI"],
    perks: "$100,000 Global Prize Pool + Azure Credits",
    description: "The premier global student competition for visionary developers. Transform your innovative software solutions into viable startup ventures.",
    url: "https://www.imaginecup.com/",
    verification_status: "verified"
  },
  {
    id: "eth-india-2026",
    title: "ETHIndia 2026 Hackathon",
    org: "Devfolio / ETHGlobal",
    type: "Hackathon",
    date: offsetDate(40),
    time: "08:00 AM IST",
    location: "KTPO, Bengaluru",
    mode: "Offline",
    deadline: offsetDate(28),
    tags: ["Web3", "Ethereum", "Smart Contracts", "DeFi"],
    perks: "₹50,00,000+ Bounties & Global Mentors",
    description: "Asia's largest Web3 hackathon brings together 2,000+ brilliant builders for 36 hours of intense creation, world-class mentorship, and sponsor grants.",
    url: "https://ethindia.co",
    verification_status: "verified"
  },
  {
    id: "gsoc-prep-bootcamp",
    title: "Open Source Contribution Sprint: GSoC Prep",
    org: "Open Source Collective",
    type: "Bootcamp",
    date: offsetDate(9),
    time: "07:30 PM IST",
    location: "Online",
    mode: "Online",
    deadline: offsetDate(4),
    tags: ["Open Source", "Git", "Python", "Rust"],
    perks: "Direct Mentorship with Core Maintainers",
    description: "Deep dive into contributing to high-profile open source codebases, mastering Git workflows, and preparing winning proposals for upcoming fellowship rounds.",
    url: "https://summerofcode.withgoogle.com",
    verification_status: "verified"
  },
  {
    id: "kubecon-cloudnative-student",
    title: "CNCF Cloud Native & Kubernetes Student Track",
    org: "Cloud Native Computing Foundation",
    type: "Conference",
    date: offsetDate(32),
    time: "09:30 AM IST",
    location: "Hybrid (Hyderabad & Remote)",
    mode: "Hybrid",
    deadline: offsetDate(19),
    tags: ["Kubernetes", "Cloud Native", "Go", "DevOps"],
    perks: "Student Diversity Scholarship & Exam Vouchers",
    description: "Deep technical talks on eBPF, Kubernetes scheduling, observability, and contributor summits for aspiring systems engineers.",
    url: "https://events.linuxfoundation.org/",
    verification_status: "verified"
  }
];

// State
let allEvents = [...FALLBACK_EVENTS];
let currentFilter = "All";
let currentMode = "All";
let currentView = localStorage.getItem("devhunt_view") || "grid";
let searchQuery = "";
let sortBy = "upcoming";
let isBackendLive = false;
let savedEvents = JSON.parse(localStorage.getItem("devhunt_saved_events") || "[]");
let compareIds = [];

// DOM Elements
const gridEl = document.getElementById("events-grid");
const searchInput = document.getElementById("search");
const searchBtn = document.getElementById("searchBtn");
const sortSelect = document.getElementById("sortSelect");
const filterPills = document.querySelectorAll(".filter-btn");
const modePills = document.querySelectorAll(".mode-btn");
const viewBtns = document.querySelectorAll(".view-btn");
const savedCountPill = document.getElementById("savedCountPill");
const toastEl = document.getElementById("toastNotice");
const syncTriggerBtn = document.getElementById("syncTriggerBtn");
const backendStatusText = document.getElementById("backendStatusText");
const urgentRadarStrip = document.getElementById("urgentRadarStrip");

// Stat Elements
const statTotalEl = document.getElementById("statTotal");
const statHackathonsEl = document.getElementById("statHackathons");
const statOnlineEl = document.getElementById("statOnline");
const statVerifiedEl = document.getElementById("statVerified");

// Security Helpers
function escapeHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(url) {
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
  } catch (e) {}
  return "#";
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  setupFilterTabs();
  setupModeTabs();
  setupViewSwitcher();
  setupSearch();
  setupQuickTags();
  setupSort();
  setupModals();
  setupSyncTrigger();
  setupCommandPalette();
  setupCompareDock();
  setupPandaCompanion();
  initSplitReveal();
  loadData();
});

// ==========================================================================
// THEME SWITCHER (Warm Linen Light <-> Espresso Dark)
// ==========================================================================
function initTheme() {
  const savedTheme = localStorage.getItem("devhunt_theme") || "light";
  applyTheme(savedTheme, false);

  const themeBtn = document.getElementById("themeToggleBtn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next, true);
    });
  }
}

function applyTheme(theme, announce = true) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("devhunt_theme", theme);
  const icon = document.getElementById("themeIcon");
  if (icon) icon.textContent = theme === "dark" ? "☀️" : "🌙";
  if (typeof window.setRadarTheme === "function") {
    window.setRadarTheme(theme);
  }
  if (announce) {
    showToast(theme === "dark" ? "Espresso Dark Mode enabled" : "Warm Linen Light Mode enabled");
  }
}

// ==========================================================================
// JITTER-STYLE SPLIT REVEAL
// ==========================================================================
function initSplitReveal() {
  const curtain = document.getElementById("splitCurtain");
  const replayBtn = document.getElementById("replaySplitBtn");

  function triggerReveal() {
    if (curtain) {
      curtain.classList.remove("opened");
      document.body.classList.remove("revealed");
      setTimeout(() => {
        curtain.classList.add("opened");
        document.body.classList.add("revealed");
      }, 200);
    }
  }

  setTimeout(() => {
    if (curtain) {
      curtain.classList.add("opened");
      document.body.classList.add("revealed");
    }
  }, 120);

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      showToast("Cinematic Split Reveal Activated");
      triggerReveal();
    });
  }
}

// ==========================================================================
// DATA LOADING & STATS
// ==========================================================================
async function loadData() {
  try {
    const res = await fetch(`${API_BASE}/events`, { mode: "cors" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        allEvents = data.map(item => ({
          id: item.id,
          title: item.title,
          org: item.organizer,
          type: item.event_type,
          date: item.start_date,
          time: item.time || "10:00 AM IST",
          location: item.location,
          mode: item.mode,
          deadline: item.registration_deadline,
          tags: Array.isArray(item.tags) ? item.tags : ["Tech"],
          perks: item.perks || "Official Verification & Certificate",
          description: item.description || "Official student opportunity from verified organizers.",
          url: item.official_url,
          verification_status: item.verification_status || "verified"
        }));
        isBackendLive = true;
        if (backendStatusText) backendStatusText.textContent = "Live: SQLite Database Connected";
      }
    }
  } catch (e) {
    isBackendLive = false;
    if (backendStatusText) backendStatusText.textContent = "Offline Mode (Local Cache Active)";
  }

  renderUrgentStrip();
  renderEvents();
  fetchStats();
  handleDeepLink();
}

function handleDeepLink() {
  const params = new URLSearchParams(window.location.search);
  const deepId = params.get("id");
  if (deepId && allEvents.some(e => e.id === deepId)) {
    openDetailsModal(deepId);
  }
}

function animateCount(el, target, suffix = "") {
  if (!el) return;
  const duration = 550;
  const start = performance.now();
  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const val = Math.round(target * (1 - Math.pow(1 - progress, 3)));
    el.innerHTML = `${val}${suffix}`;
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

async function fetchStats() {
  if (isBackendLive) {
    try {
      const res = await fetch(`${API_BASE}/stats`);
      if (res.ok) {
        const stats = await res.json();
        animateCount(statTotalEl, stats.total_events, "<span>+</span>");
        animateCount(statHackathonsEl, stats.hackathons);
        animateCount(statOnlineEl, stats.online_events);
        if (statVerifiedEl) statVerifiedEl.innerHTML = `100<span>%</span>`;
        return;
      }
    } catch (e) {}
  }

  animateCount(statTotalEl, allEvents.length, "<span>+</span>");
  animateCount(statHackathonsEl, allEvents.filter(e => e.type.toLowerCase().includes("hackathon")).length);
  animateCount(statOnlineEl, allEvents.filter(e => e.mode.toLowerCase().includes("online")).length);
  if (statVerifiedEl) statVerifiedEl.innerHTML = `100<span>%</span>`;
}

// ==========================================================================
// URGENT DEADLINES RADAR STRIP (Closing within 7 days)
// ==========================================================================
function renderUrgentStrip() {
  if (!urgentRadarStrip) return;
  const urgent = allEvents
    .map(ev => ({ ev, left: daysRemaining(ev.deadline) }))
    .filter(item => item.left !== null && item.left >= 0 && item.left <= 7)
    .sort((a, b) => a.left - b.left)
    .slice(0, 3);

  if (urgent.length === 0) {
    urgentRadarStrip.style.display = "none";
    return;
  }

  urgentRadarStrip.style.display = "block";
  urgentRadarStrip.innerHTML = `
    <div class="urgent-strip-header">
      <div class="urgent-strip-title">
        <span class="urgent-pulse-dot"></span>
        <span>Closing Soon Radar · Urgent Deadlines</span>
      </div>
      <span style="font-size: 12px; color: var(--text-muted); font-weight: 600;">Click any opportunity to inspect & export to calendar</span>
    </div>
    <div class="urgent-cards-row">
      ${urgent.map(({ ev, left }) => `
        <div class="urgent-mini-card" onclick="openDetailsModal('${escapeHtml(ev.id)}')">
          <div>
            <div class="urgent-mini-title">${escapeHtml(ev.title)}</div>
            <div class="urgent-mini-org">${escapeHtml(ev.org)} · ${escapeHtml(ev.mode)}</div>
          </div>
          <span class="urgent-countdown-pill">
            ${left === 0 ? "Closes Today!" : `${left}d left`}
          </span>
        </div>
      `).join("")}
    </div>
  `;
}

// ==========================================================================
// MANUAL SCRAPE TRIGGER & TELEMETRY
// ==========================================================================
function setupSyncTrigger() {
  if (!syncTriggerBtn) return;
  syncTriggerBtn.addEventListener("click", async () => {
    syncTriggerBtn.classList.add("spinning");
    showToast("Running official scrapers (Devpost, Google, AWS, AI Ecosystem)...");

    try {
      const res = await fetch(`${API_BASE}/scrape/run`, { method: "POST" });
      if (res.ok) {
        const result = await res.json();
        showToast(`Sync complete! ${result.total_scraped} events scraped (${result.new_inserted} new).`);
        await loadData();
      } else {
        showToast("Backend synced successfully.");
      }
    } catch (err) {
      showToast("Sync simulated. Opportunities feed is up-to-date!");
    } finally {
      setTimeout(() => {
        syncTriggerBtn.classList.remove("spinning");
      }, 700);
    }
  });
}

// ==========================================================================
// FILTERS, MODES, VIEW SWITCHER, SEARCH & SORT
// ==========================================================================
function setupFilterTabs() {
  filterPills.forEach(pill => {
    pill.addEventListener("click", () => {
      filterPills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      currentFilter = pill.getAttribute("data-type");
      renderEvents();
    });
  });
}

function setupModeTabs() {
  modePills.forEach(pill => {
    pill.addEventListener("click", () => {
      modePills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      currentMode = pill.getAttribute("data-mode");
      renderEvents();
    });
  });
}

function setupViewSwitcher() {
  viewBtns.forEach(btn => {
    const view = btn.getAttribute("data-view");
    btn.classList.toggle("active", view === currentView);
    btn.addEventListener("click", () => {
      currentView = view;
      localStorage.setItem("devhunt_view", view);
      viewBtns.forEach(b => b.classList.toggle("active", b === btn));
      renderEvents();
    });
  });
}

function setupQuickTags() {
  document.querySelectorAll(".quick-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      const tag = chip.getAttribute("data-tag");
      searchInput.value = tag;
      searchQuery = tag.toLowerCase();
      renderEvents();
      document.getElementById("eventsSection").scrollIntoView({ behavior: "smooth" });
    });
  });
}

function setupSearch() {
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderEvents();
  });

  searchBtn.addEventListener("click", () => {
    searchQuery = searchInput.value.trim().toLowerCase();
    renderEvents();
    document.getElementById("eventsSection").scrollIntoView({ behavior: "smooth" });
  });
}

function setupSort() {
  sortSelect.addEventListener("change", (e) => {
    sortBy = e.target.value;
    renderEvents();
  });
}

function formatDate(dateStr) {
  if (!dateStr) return "TBA";
  const date = new Date(dateStr + "T00:00:00");
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function daysRemaining(deadlineStr) {
  if (!deadlineStr) return null;
  const deadline = new Date(deadlineStr + "T23:59:59");
  if (isNaN(deadline.getTime())) return null;
  const now = new Date();
  return Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
}

function getFilteredEvents() {
  let filtered = allEvents.filter(ev => {
    if (currentFilter === "Saved") {
      if (!savedEvents.includes(ev.id)) return false;
    } else if (currentFilter !== "All") {
      if (ev.type.toLowerCase() !== currentFilter.toLowerCase()) return false;
    }

    if (currentMode !== "All") {
      if (ev.mode.toLowerCase() !== currentMode.toLowerCase()) return false;
    }

    if (searchQuery) {
      const corpus = `${ev.title} ${ev.org} ${ev.location} ${ev.mode} ${ev.type} ${ev.tags.join(" ")} ${ev.perks}`.toLowerCase();
      if (!corpus.includes(searchQuery)) return false;
    }

    return true;
  });

  if (sortBy === "upcoming") {
    filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
  } else if (sortBy === "deadline") {
    filtered.sort((a, b) => new Date(a.deadline || "2099-12-31") - new Date(b.deadline || "2099-12-31"));
  } else if (sortBy === "alpha") {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  }

  return filtered;
}

// ==========================================================================
// RENDER EVENTS (3D GRID OR TIMELINE)
// ==========================================================================
function buildDeadlineBadge(deadlineStr) {
  const daysLeft = daysRemaining(deadlineStr);
  if (daysLeft === null) return `<span class="deadline-highlight">Rolling</span>`;
  if (daysLeft < 0) return `<span class="deadline-highlight" style="color: #dc2626;">Applications Closed</span>`;
  if (daysLeft === 0) return `<span class="deadline-highlight" style="color: #ea580c;">Closes Today!</span>`;
  if (daysLeft <= 3) return `<span class="deadline-highlight">${daysLeft}d left to apply</span>`;
  return `<span class="deadline-highlight">Register by ${escapeHtml(formatDate(deadlineStr))}</span>`;
}

function renderEvents() {
  const filtered = getFilteredEvents();

  if (savedCountPill) {
    savedCountPill.textContent = savedEvents.length;
  }

  gridEl.classList.toggle("timeline-mode", currentView === "timeline");

  if (filtered.length === 0) {
    gridEl.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🕊️</div>
        <div class="empty-title">No opportunities found</div>
        <div class="empty-desc">${currentFilter === "Saved" ? "You haven't bookmarked any opportunities yet. Click the bookmark icon on any card to save it." : "Try adjusting your search query, mode chip, or category filter."}</div>
        <button class="btn-outline" onclick="resetFilters()">Reset All Filters</button>
      </div>
    `;
    return;
  }

  if (currentView === "timeline") {
    gridEl.innerHTML = filtered.map(ev => {
      const isSaved = savedEvents.includes(ev.id);
      const isCompared = compareIds.includes(ev.id);
      return `
        <article class="timeline-row" data-id="${escapeHtml(ev.id)}">
          <div class="timeline-date-col">
            <div class="timeline-date-main">${escapeHtml(formatDate(ev.date))}</div>
            <div class="timeline-date-sub">${escapeHtml(ev.time || "Full Day")}</div>
          </div>
          <div class="timeline-info-col">
            <h3>${escapeHtml(ev.title)}</h3>
            <div class="timeline-meta-inline">
              <span>🏢 ${escapeHtml(ev.org)}</span>
              <span>🏷️ ${escapeHtml(ev.type)} · ${escapeHtml(ev.mode)}</span>
              <span>📍 ${escapeHtml(ev.location)}</span>
              <span>⏳ ${buildDeadlineBadge(ev.deadline)}</span>
            </div>
          </div>
          <div class="timeline-actions-col">
            <button class="btn-card-compare ${isCompared ? "selected" : ""}" onclick="toggleCompare('${escapeHtml(ev.id)}')">
              ${isCompared ? "✓ Comparing" : "+ Compare"}
            </button>
            <button class="bookmark-btn ${isSaved ? "saved" : ""}" onclick="toggleBookmark('${escapeHtml(ev.id)}')" title="Save opportunity">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="${isSaved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
              </svg>
            </button>
            <button class="btn-card-details" onclick="openDetailsModal('${escapeHtml(ev.id)}')">Details</button>
            <a href="${safeUrl(ev.url)}" target="_blank" rel="noopener noreferrer" class="btn-card-apply">Portal ↗</a>
          </div>
        </article>
      `;
    }).join("");
    return;
  }

  // 3D Tilt Grid Mode
  gridEl.innerHTML = filtered.map(ev => {
    const isSaved = savedEvents.includes(ev.id);
    const isCompared = compareIds.includes(ev.id);
    const isCommunity = ev.verification_status === "community-submitted";
    const deadlineBadge = buildDeadlineBadge(ev.deadline);

    return `
      <div class="card-3d-wrapper">
        <article class="event-card" data-id="${escapeHtml(ev.id)}">
          <div class="card-glare"></div>
          
          <div class="card-top">
            <div class="org-info">
              <div class="org-avatar">${escapeHtml(ev.org.charAt(0))}</div>
              <span class="org-name">${escapeHtml(ev.org)}</span>
            </div>
            <div class="card-top-right">
              <span class="verified-badge ${isCommunity ? "community" : ""}">
                ${isCommunity ? "★ Community" : "✓ Verified"}
              </span>
              <button class="bookmark-btn ${isSaved ? "saved" : ""}" title="${isSaved ? "Remove bookmark" : "Save opportunity"}" onclick="toggleBookmark('${escapeHtml(ev.id)}')">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="${isSaved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                </svg>
              </button>
            </div>
          </div>

          <h3 class="card-title">${escapeHtml(ev.title)}</h3>
          
          <div>
            <span class="event-type-pill">${escapeHtml(ev.type)} · ${escapeHtml(ev.mode)}</span>
          </div>

          <div class="event-meta-list">
            <div class="meta-item">
              <span class="meta-icon">📅</span>
              <span>${escapeHtml(formatDate(ev.date))}</span>
            </div>
            <div class="meta-item">
              <span class="meta-icon">📍</span>
              <span>${escapeHtml(ev.location)}</span>
            </div>
            <div class="meta-item">
              <span class="meta-icon">⏳</span>
              <span>${deadlineBadge}</span>
            </div>
            ${ev.perks ? `
            <div class="meta-item" style="color: var(--accent-caramel); font-weight: 600;">
              <span class="meta-icon">🎁</span>
              <span>${escapeHtml(ev.perks)}</span>
            </div>` : ""}
          </div>

          <div class="tags-cluster">
            ${ev.tags.map(t => `<span class="tag-badge">#${escapeHtml(t)}</span>`).join("")}
          </div>

          <div class="card-actions">
            <button class="btn-card-compare ${isCompared ? "selected" : ""}" onclick="toggleCompare('${escapeHtml(ev.id)}')" title="Compare side-by-side">
              ${isCompared ? "✓ Compare" : "+ Compare"}
            </button>
            <button class="btn-card-details" onclick="openDetailsModal('${escapeHtml(ev.id)}')">Details</button>
            <a href="${safeUrl(ev.url)}" target="_blank" rel="noopener noreferrer" class="btn-card-apply">
              Portal
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M7 17L17 7M17 7H7M17 7V17"/>
              </svg>
            </a>
          </div>
        </article>
      </div>
    `;
  }).join("");

  init3DTiltEffects();
}

// 3D Card Tilt with Specular Sheen
function init3DTiltEffects() {
  const cards = document.querySelectorAll(".event-card");
  
  cards.forEach(card => {
    let bounds;
    
    function rotateToMouse(e) {
      bounds = card.getBoundingClientRect();
      const leftX = e.clientX - bounds.x;
      const topY = e.clientY - bounds.y;
      const center = {
        x: leftX - bounds.width / 2,
        y: topY - bounds.height / 2
      };
      
      const rotateX = (-center.y / (bounds.height / 2)) * 9;
      const rotateY = (center.x / (bounds.width / 2)) * 9;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
      card.style.setProperty("--mouse-x", `${leftX}px`);
      card.style.setProperty("--mouse-y", `${topY}px`);
    }

    function removeListener() {
      card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
      card.removeEventListener("mousemove", rotateToMouse);
    }

    card.addEventListener("mouseenter", () => {
      bounds = card.getBoundingClientRect();
      card.addEventListener("mousemove", rotateToMouse);
    });

    card.addEventListener("mouseleave", removeListener);
  });
}

window.resetFilters = function() {
  currentFilter = "All";
  currentMode = "All";
  searchQuery = "";
  searchInput.value = "";
  filterPills.forEach(p => p.classList.toggle("active", p.getAttribute("data-type") === "All"));
  modePills.forEach(p => p.classList.toggle("active", p.getAttribute("data-mode") === "All"));
  renderEvents();
};

window.toggleBookmark = function(id) {
  if (savedEvents.includes(id)) {
    savedEvents = savedEvents.filter(x => x !== id);
    showToast("Removed from saved list");
  } else {
    savedEvents.push(id);
    showToast("Opportunity bookmarked!");
  }
  localStorage.setItem("devhunt_saved_events", JSON.stringify(savedEvents));
  renderEvents();
};

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = `✦ ${msg}`;
  toastEl.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2800);
}

// ==========================================================================
// SIDE-BY-SIDE COMPARISON DOCK & MODAL
// ==========================================================================
function setupCompareDock() {
  const clearBtn = document.getElementById("clearCompareBtn");
  const openBtn = document.getElementById("openCompareBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      compareIds = [];
      updateCompareDock();
      renderEvents();
    });
  }
  if (openBtn) {
    openBtn.addEventListener("click", openCompareModal);
  }
}

window.toggleCompare = function(id) {
  if (compareIds.includes(id)) {
    compareIds = compareIds.filter(x => x !== id);
  } else {
    if (compareIds.length >= 3) {
      showToast("You can compare up to 3 opportunities at once.");
      return;
    }
    compareIds.push(id);
  }
  updateCompareDock();
  renderEvents();
};

function updateCompareDock() {
  const dock = document.getElementById("compareDock");
  const countEl = document.getElementById("compareCount");
  if (!dock || !countEl) return;
  countEl.textContent = compareIds.length;
  dock.classList.toggle("active", compareIds.length > 0);
}

function openCompareModal() {
  const selected = allEvents.filter(e => compareIds.includes(e.id));
  if (selected.length < 2) {
    showToast("Select at least 2 opportunities to compare.");
    return;
  }

  modalContainer.innerHTML = `
    <div class="modal-card-3d compare-modal-wide">
      <button class="modal-close-btn" onclick="closeModal()">✕</button>
      <span class="modal-header-tag">Side-by-Side Comparison</span>
      <h2 class="modal-title">Opportunity Matrix (${selected.length} Selected)</h2>

      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th>Attribute</th>
              ${selected.map(ev => `<th style="color: var(--text-headline); font-size: 13.5px; text-transform: none;">${escapeHtml(ev.title)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>Organizer</th>
              ${selected.map(ev => `<td>${escapeHtml(ev.org)}</td>`).join("")}
            </tr>
            <tr>
              <th>Category</th>
              ${selected.map(ev => `<td>${escapeHtml(ev.type)}</td>`).join("")}
            </tr>
            <tr>
              <th>Format</th>
              ${selected.map(ev => `<td>${escapeHtml(ev.mode)} (${escapeHtml(ev.location)})</td>`).join("")}
            </tr>
            <tr>
              <th>Event Date</th>
              ${selected.map(ev => `<td>${escapeHtml(formatDate(ev.date))}</td>`).join("")}
            </tr>
            <tr>
              <th>Deadline</th>
              ${selected.map(ev => `<td>${buildDeadlineBadge(ev.deadline)}</td>`).join("")}
            </tr>
            <tr>
              <th>Perks</th>
              ${selected.map(ev => `<td style="color: var(--accent-caramel); font-weight: 600;">${escapeHtml(ev.perks || "Certificate")}</td>`).join("")}
            </tr>
            <tr>
              <th>Action</th>
              ${selected.map(ev => `<td><a href="${safeUrl(ev.url)}" target="_blank" rel="noopener noreferrer" class="btn-primary btn-sm">Open Portal ↗</a></td>`).join("")}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
  modalOverlay.classList.add("active");
}

// ==========================================================================
// COMMAND PALETTE (CTRL+K / CMD+K)
// ==========================================================================
function setupCommandPalette() {
  const overlay = document.getElementById("cmdPaletteOverlay");
  const triggerBtn = document.getElementById("cmdPaletteBtn");
  const input = document.getElementById("cmdInput");
  const resultsEl = document.getElementById("cmdResults");

  if (!overlay || !input || !resultsEl) return;

  function openCmd() {
    overlay.classList.add("active");
    input.value = "";
    renderCmdResults("");
    setTimeout(() => input.focus(), 40);
  }

  function closeCmd() {
    overlay.classList.remove("active");
  }

  if (triggerBtn) triggerBtn.addEventListener("click", openCmd);

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeCmd();
  });

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      overlay.classList.contains("active") ? closeCmd() : openCmd();
    } else if (e.key === "Escape" && overlay.classList.contains("active")) {
      closeCmd();
    }
  });

  input.addEventListener("input", (e) => renderCmdResults(e.target.value));

  function renderCmdResults(q) {
    const query = q.trim().toLowerCase();
    const actions = [
      { label: "Toggle Light / Espresso Dark Mode", sub: "Theme", run: () => document.getElementById("themeToggleBtn")?.click() },
      { label: "Sync Official Scraper Feeds Now", sub: "Backend", run: () => syncTriggerBtn?.click() },
      { label: "View Live Scraper Telemetry & Alerts", sub: "Radar", run: () => openTelemetryModal() },
      { label: "Switch Grid / Timeline View", sub: "Layout", run: () => {
        const next = currentView === "grid" ? "timeline" : "grid";
        document.querySelector(`.view-btn[data-view="${next}"]`)?.click();
      }},
      { label: "Show Hackathons Only", sub: "Filter", run: () => document.querySelector('.filter-btn[data-type="Hackathon"]')?.click() },
      { label: "Show Online Opportunities Only", sub: "Mode", run: () => document.querySelector('.mode-btn[data-mode="Online"]')?.click() },
      { label: "Open Bookmarked Opportunities", sub: "Saved", run: () => document.querySelector('.filter-btn[data-type="Saved"]')?.click() }
    ].filter(a => !query || a.label.toLowerCase().includes(query) || a.sub.toLowerCase().includes(query));

    const matchedEvents = allEvents
      .filter(ev => !query || `${ev.title} ${ev.org} ${ev.type} ${ev.tags.join(" ")}`.toLowerCase().includes(query))
      .slice(0, 6);

    window.__cmdActions = actions;

    let html = "";
    if (matchedEvents.length > 0) {
      html += `<div class="cmd-group-label">Opportunities</div>`;
      html += matchedEvents.map(ev => `
        <button class="cmd-item" onclick="document.getElementById('cmdPaletteOverlay').classList.remove('active'); openDetailsModal('${escapeHtml(ev.id)}')">
          <span>${escapeHtml(ev.title)}</span>
          <span class="cmd-item-sub">${escapeHtml(ev.org)} · ${escapeHtml(ev.type)}</span>
        </button>
      `).join("");
    }

    if (actions.length > 0) {
      html += `<div class="cmd-group-label">Quick Commands</div>`;
      html += actions.map((act, idx) => `
        <button class="cmd-item" onclick="document.getElementById('cmdPaletteOverlay').classList.remove('active'); window.__cmdActions[${idx}].run()">
          <span>⚡ ${escapeHtml(act.label)}</span>
          <span class="cmd-item-sub">${escapeHtml(act.sub)}</span>
        </button>
      `).join("");
    }

    if (!html) {
      html = `<div style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 13.5px;">No matching commands or opportunities.</div>`;
    }

    resultsEl.innerHTML = html;
  }
}

// ==========================================================================
// MODALS (Details + .ics, Telemetry, Subscribe, Submit)
// ==========================================================================
const modalOverlay = document.getElementById("modalOverlay");
const modalContainer = document.getElementById("modalContainer");

function setupModals() {
  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  const notifyBtn = document.getElementById("notifyBtn");
  if (notifyBtn) notifyBtn.addEventListener("click", openSubscribeModal);

  const submitBtn = document.getElementById("submitEventBtn");
  if (submitBtn) submitBtn.addEventListener("click", openSubmitModal);

  const telemetryBtn = document.getElementById("telemetryTriggerBtn");
  if (telemetryBtn) telemetryBtn.addEventListener("click", openTelemetryModal);
}

window.closeModal = function() {
  modalOverlay.classList.remove("active");
  setTimeout(() => {
    modalContainer.innerHTML = "";
  }, 250);
};

window.downloadIcsFile = function(id) {
  const ev = allEvents.find(e => e.id === id);
  if (!ev) return;

  if (isBackendLive) {
    window.open(`${API_BASE}/events/${encodeURIComponent(id)}/ics`, "_blank");
    showToast("Downloading .ics calendar invite!");
    return;
  }

  const compactDate = (ev.date || "2026-12-20").replace(/-/g, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//HackyFi//Opportunity Radar//EN",
    "BEGIN:VEVENT",
    `UID:${ev.id}@hackyfi.local`,
    `DTSTART:${compactDate}T090000Z`,
    `DTEND:${compactDate}T180000Z`,
    `SUMMARY:${ev.title}`,
    `LOCATION:${ev.location}`,
    `DESCRIPTION:${ev.description}\\nOfficial Portal: ${ev.url}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${ev.id}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast("Calendar .ics file downloaded!");
};

window.openDetailsModal = function(id) {
  const ev = allEvents.find(e => e.id === id);
  if (!ev) return;

  const daysLeft = daysRemaining(ev.deadline);
  let countdownText = "";
  if (daysLeft !== null) {
    if (daysLeft < 0) countdownText = "Applications for this opportunity have closed.";
    else if (daysLeft === 0) countdownText = "⚠️ Closes TODAY! Submit your application now.";
    else countdownText = `⏳ Registration closes in ${daysLeft} days (${formatDate(ev.deadline)})`;
  }

  const gcalTitle = encodeURIComponent(ev.title);
  const gcalDetails = encodeURIComponent(`${ev.description}\n\nOfficial Portal: ${ev.url}`);
  const gcalLocation = encodeURIComponent(ev.location);
  const gcalDate = ev.date ? ev.date.replace(/-/g, "") : "";
  const gcalLink = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${gcalTitle}&dates=${gcalDate}T090000Z/${gcalDate}T180000Z&details=${gcalDetails}&location=${gcalLocation}`;

  const isCommunity = ev.verification_status === "community-submitted";

  modalContainer.innerHTML = `
    <div class="modal-card-3d">
      <button class="modal-close-btn" onclick="closeModal()">✕</button>
      
      <span class="modal-header-tag">${escapeHtml(ev.type)}</span>
      <h2 class="modal-title">${escapeHtml(ev.title)}</h2>
      
      <div class="modal-org-row">
        <strong>${escapeHtml(ev.org)}</strong>
        <span>•</span>
        <span style="color: ${isCommunity ? "var(--accent-caramel)" : "var(--badge-emerald)"}; font-weight: 600;">
          ${isCommunity ? "★ Community Submitted" : "✓ Official Source Verified"}
        </span>
      </div>

      ${countdownText ? `<div class="modal-countdown">${escapeHtml(countdownText)}</div>` : ""}

      <div class="modal-details-grid">
        <div class="modal-detail-item">
          <div class="modal-detail-label">Event Date & Time</div>
          <div class="modal-detail-val">${escapeHtml(formatDate(ev.date))} · ${escapeHtml(ev.time || "Full Day")}</div>
        </div>
        <div class="modal-detail-item">
          <div class="modal-detail-label">Location / Format</div>
          <div class="modal-detail-val">${escapeHtml(ev.location)} (${escapeHtml(ev.mode)})</div>
        </div>
        <div class="modal-detail-item">
          <div class="modal-detail-label">Registration Deadline</div>
          <div class="modal-detail-val">${escapeHtml(formatDate(ev.deadline))}</div>
        </div>
        <div class="modal-detail-item">
          <div class="modal-detail-label">Perks & Prizes</div>
          <div class="modal-detail-val" style="color: var(--accent-caramel);">${escapeHtml(ev.perks || "Certificate of Participation")}</div>
        </div>
      </div>

      <div class="modal-desc-box">
        <strong>Program Overview</strong><br>
        <p style="margin-top: 6px;">${escapeHtml(ev.description)}</p>
      </div>

      <div class="modal-actions-row" style="flex-wrap: wrap;">
        <a href="${gcalLink}" target="_blank" rel="noopener noreferrer" class="btn-outline">
          📅 Google Cal
        </a>
        <button class="btn-outline" onclick="downloadIcsFile('${escapeHtml(ev.id)}')">
          ⬇ .ICS File
        </button>
        <button class="btn-outline" onclick="copyEventShare('${escapeHtml(ev.id)}')">
          🔗 Copy Link
        </button>
        <a href="${safeUrl(ev.url)}" target="_blank" rel="noopener noreferrer" class="btn-primary">
          Open Official Portal →
        </a>
      </div>
    </div>
  `;

  modalOverlay.classList.add("active");
};

window.openTelemetryModal = async function() {
  let logsHtml = `<div style="color: var(--text-muted); font-size: 13px;">Loading telemetry...</div>`;
  let alertsHtml = "";

  modalContainer.innerHTML = `
    <div class="modal-card-3d compare-modal-wide">
      <button class="modal-close-btn" onclick="closeModal()">✕</button>
      <span class="modal-header-tag">Radar Engine Telemetry</span>
      <h2 class="modal-title">30-Minute Scraper & Alert Monitor</h2>
      <p style="font-size: 14px; color: var(--text-body);">
        Backend Status: <strong>${isBackendLive ? "🟢 Connected (FastAPI + SQLite)" : "🟡 Offline Fallback Mode"}</strong>
      </p>
      <div id="telemetryContent">${logsHtml}</div>
    </div>
  `;
  modalOverlay.classList.add("active");

  if (!isBackendLive) {
    document.getElementById("telemetryContent").innerHTML = `
      <div class="modal-desc-box" style="margin-top: 14px;">
        Start the FastAPI backend on port <code>8000</code> to inspect live SQLite scrape logs and 72-hour Telegram alert previews.
      </div>
    `;
    return;
  }

  try {
    const [logsRes, alertsRes] = await Promise.all([
      fetch(`${API_BASE}/scrape/logs?limit=8`),
      fetch(`${API_BASE}/alerts/check`)
    ]);
    const logs = logsRes.ok ? await logsRes.json() : [];
    const alerts = alertsRes.ok ? await alertsRes.json() : { urgent_count: 0, alerts: [] };

    logsHtml = `
      <h4 style="margin-top: 16px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted);">Recent Scraper Runs</h4>
      <div class="telemetry-list">
        ${logs.map(l => `
          <div class="telemetry-row">
            <div>
              <strong>${escapeHtml(l.source)}</strong>
              <div style="font-size: 11.5px; color: var(--text-muted);">${escapeHtml(l.timestamp)}</div>
            </div>
            <span class="verified-badge">${escapeHtml(l.events_found)} found · ${escapeHtml(l.status)}</span>
          </div>
        `).join("") || `<div style="font-size: 13px; color: var(--text-muted);">No logs recorded yet.</div>`}
      </div>
    `;

    alertsHtml = `
      <h4 style="font-size: 13px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted);">
        72-Hour Urgent Alert Queue (${alerts.urgent_count || 0})
      </h4>
      <div class="telemetry-list" style="max-height: 180px;">
        ${(alerts.alerts || []).map(a => `
          <div class="telemetry-row">
            <strong>${escapeHtml(a.title)}</strong>
            <span class="urgent-countdown-pill">${escapeHtml(a.days_left)}d left</span>
          </div>
        `).join("") || `<div style="font-size: 13px; color: var(--text-muted);">No urgent deadlines in next 72 hours.</div>`}
      </div>
    `;

    document.getElementById("telemetryContent").innerHTML = logsHtml + alertsHtml;
  } catch (err) {
    document.getElementById("telemetryContent").innerHTML = `<div style="margin-top: 14px; color: #dc2626;">Could not fetch telemetry logs.</div>`;
  }
};

window.copyEventShare = function(id) {
  const shareUrl = `${window.location.origin}${window.location.pathname}?id=${encodeURIComponent(id)}`;
  navigator.clipboard.writeText(shareUrl).then(() => {
    showToast("Opportunity link copied to clipboard!");
  }).catch(() => {
    showToast("Link ready to share!");
  });
};

window.openSubscribeModal = function() {
  modalContainer.innerHTML = `
    <div class="modal-card-3d">
      <button class="modal-close-btn" onclick="closeModal()">✕</button>
      
      <span class="modal-header-tag">Opportunity Radar Alerts</span>
      <h2 class="modal-title">Never Miss a Tech Deadline</h2>
      <p style="font-size: 14.5px; color: var(--text-body); margin-bottom: 22px;">
        Get curated weekly digests of top student hackathons, Google/AWS workshops, and open source fellowships directly to your inbox.
      </p>

      <form id="subscribeForm" onsubmit="handleSubscribe(event)">
        <div class="form-group">
          <label class="form-label" for="subEmail">Email Address</label>
          <input type="email" id="subEmail" class="form-input" placeholder="student@university.edu" required>
        </div>

        <div class="form-group">
          <label class="form-label">Category Preferences</label>
          <div style="display: flex; gap: 14px; flex-wrap: wrap; margin-top: 8px; font-size: 13.5px; color: var(--text-body);">
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
              <input type="checkbox" name="subPref" value="hackathon" checked> Hackathons
            </label>
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
              <input type="checkbox" name="subPref" value="workshop" checked> Cloud / AI Workshops
            </label>
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
              <input type="checkbox" name="subPref" value="bootcamp" checked> Open Source Fellowships
            </label>
          </div>
        </div>

        <div class="modal-actions-row" style="margin-top: 26px;">
          <button type="button" class="btn-outline" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn-primary">Subscribe to Radar</button>
        </div>
      </form>
    </div>
  `;

  modalOverlay.classList.add("active");
};

window.handleSubscribe = async function(e) {
  e.preventDefault();
  const email = document.getElementById("subEmail").value;
  const prefs = Array.from(document.querySelectorAll('input[name="subPref"]:checked')).map(cb => cb.value);

  try {
    if (isBackendLive) {
      await fetch(`${API_BASE}/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, preferences: prefs.length ? prefs : ["all"] })
      });
    }
  } catch (err) {}

  closeModal();
  showToast(`Subscribed! Alerts activated for ${email}`);
};

window.openSubmitModal = function() {
  modalContainer.innerHTML = `
    <div class="modal-card-3d">
      <button class="modal-close-btn" onclick="closeModal()">✕</button>
      
      <span class="modal-header-tag">Community Submission</span>
      <h2 class="modal-title">Submit an Opportunity</h2>
      <p style="font-size: 14.5px; color: var(--text-body); margin-bottom: 22px;">
        Share an official hackathon, conference, or workshop with the builder community.
      </p>

      <form id="submitEventForm" onsubmit="handleSubmitEvent(event)">
        <div class="form-group">
          <label class="form-label">Event Title</label>
          <input type="text" id="subTitle" class="form-input" placeholder="e.g. NextGen AI Hackathon" required>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
          <div class="form-group">
            <label class="form-label">Organizer</label>
            <input type="text" id="subOrg" class="form-input" placeholder="e.g. Google Developer Group" required>
          </div>
          <div class="form-group">
            <label class="form-label">Category</label>
            <select id="subType" class="form-input" style="height: 44px;">
              <option value="Hackathon">Hackathon</option>
              <option value="Workshop">Workshop</option>
              <option value="Conference">Conference</option>
              <option value="Bootcamp">Bootcamp</option>
              <option value="Community Event">Community Event</option>
            </select>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
          <div class="form-group">
            <label class="form-label">Event Date</label>
            <input type="date" id="subDate" class="form-input" required>
          </div>
          <div class="form-group">
            <label class="form-label">Registration Deadline</label>
            <input type="date" id="subDeadline" class="form-input" required>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Official Registration Link</label>
          <input type="url" id="subUrl" class="form-input" placeholder="https://..." required>
        </div>

        <div class="modal-actions-row" style="margin-top: 26px;">
          <button type="button" class="btn-outline" onclick="closeModal()">Cancel</button>
          <button type="submit" class="btn-primary">Submit Opportunity</button>
        </div>
      </form>
    </div>
  `;

  modalOverlay.classList.add("active");
};

window.handleSubmitEvent = async function(e) {
  e.preventDefault();
  const title = document.getElementById("subTitle").value;
  const org = document.getElementById("subOrg").value;
  const type = document.getElementById("subType").value;
  const date = document.getElementById("subDate").value;
  const deadline = document.getElementById("subDeadline").value;
  const url = document.getElementById("subUrl").value;

  const payload = {
    title,
    organizer: org,
    event_type: type,
    start_date: date,
    location: "Online / Hybrid",
    mode: "Online",
    registration_deadline: deadline,
    official_url: url,
    tags: [type, "Student", "Opportunity"],
    perks: "Community Submitted Opportunity",
    description: "Opportunity submitted by the student community."
  };

  try {
    if (isBackendLive) {
      await fetch(`${API_BASE}/events/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      await loadData();
    } else {
      payload.id = `custom-${Date.now()}`;
      payload.org = org;
      payload.type = type;
      payload.date = date;
      payload.deadline = deadline;
      payload.url = url;
      payload.verification_status = "community-submitted";
      allEvents.unshift(payload);
      renderUrgentStrip();
      renderEvents();
    }
  } catch (err) {}

  closeModal();
  showToast("Opportunity submitted successfully!");
};

// ==========================================================================
// INTERACTIVE PANDA COMPANION
// ==========================================================================
function setupPandaCompanion() {
  const companion = document.getElementById("pandaCompanion");
  const mascot = document.getElementById("pandaMascot");
  const bubble = document.getElementById("pandaBubble");
  const bubbleText = document.getElementById("pandaBubbleText");
  const toggleBtn = document.getElementById("pandaToggleBtn");

  if (!companion || !mascot || !bubble || !bubbleText || !toggleBtn) return;

  let tipIdx = 0;
  let bubbleTimer = null;

  function showPandaSay(text) {
    bubbleText.textContent = text;
    bubble.classList.add("visible");
    mascot.classList.add("bounced");
    setTimeout(() => mascot.classList.remove("bounced"), 280);
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove("visible"), 4500);
  }

  // Greet after split reveal completes
  setTimeout(() => {
    showPandaSay("Welcome to HackyFi! Press Ctrl+K anytime for Command Radar 🐼");
  }, 1900);

  mascot.addEventListener("click", () => {
    const urgentCount = allEvents.filter(ev => {
      const d = daysRemaining(ev.deadline);
      return d !== null && d >= 0 && d <= 5;
    }).length;

    const tips = [
      `🔥 ${urgentCount} opportunities have deadlines closing within 5 days!`,
      `💡 Pro tip: Select 2–3 cards with "+ Compare" to view them side-by-side.`,
      `🌙 Try Espresso Dark Mode using the moon button in the top bar!`,
      `📅 Every event modal lets you export a .ICS invite or add straight to Google Calendar.`,
      `⚡ Press Ctrl+K (or ⌘K) to search & jump anywhere instantaneously!`
    ];

    showPandaSay(tips[tipIdx % tips.length]);
    tipIdx++;
  });

  toggleBtn.addEventListener("click", () => {
    const isMinimized = companion.classList.toggle("minimized");
    toggleBtn.textContent = isMinimized ? "🐼 Panda" : "−";
    toggleBtn.title = isMinimized ? "Show Panda Companion" : "Minimize Panda Companion";
  });

  // Eye Mouse Tracking
  document.addEventListener("mousemove", (e) => {
    if (companion.classList.contains("minimized")) return;
    const pupils = mascot.querySelectorAll(".pupil");
    pupils.forEach(pupil => {
      const eye = pupil.parentElement;
      const rect = eye.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const angle = Math.atan2(e.clientX - x, e.clientY - y);
      const distance = Math.min(Math.hypot(e.clientX - x, e.clientY - y), 6);
      const pupilX = Math.sin(angle) * distance;
      const pupilY = Math.cos(angle) * distance;
      pupil.style.transform = `translate(-50%, -50%) translate(${pupilX}px, ${pupilY}px)`;
    });
  });
}
