const counters = document.querySelectorAll(".counter");
const areaFilter = document.querySelector("#area-filter");
const reportsList = document.querySelector("#reports-list");
const reportCount = document.querySelector("#report-count");
const emptyMessage = document.querySelector("#empty-message");

const accountLink = document.querySelector("#account-link");
const userKey = "civic_current_user";

function readStoredValue(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function refreshAccountLink() {
  const user = readStoredValue(userKey);
  const name = typeof user?.name === "string" ? user.name.trim() : "";
  accountLink.textContent = name || "Sign In";
}

function toAreaSlug(text) {
  return String(text || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getAreaInfo(report) {
  const label = String(report.sector || report.roadName || "Other").trim();
  const slug = toAreaSlug(label) || "other";
  return { slug, label };
}

function updateAreaOptions(reports) {
  const previousValue = areaFilter.value;
  const seen = new Map();

  for (const report of reports) {
    const area = getAreaInfo(report);
    if (!seen.has(area.slug)) {
      seen.set(area.slug, area.label);
    }
  }

  areaFilter.innerHTML = "";
  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All areas";
  areaFilter.appendChild(allOption);

  for (const [slug, label] of seen.entries()) {
    const option = document.createElement("option");
    option.value = slug;
    option.textContent = label;
    areaFilter.appendChild(option);
  }

  if (previousValue === "all" || seen.has(previousValue)) {
    areaFilter.value = previousValue;
  } else {
    areaFilter.value = "all";
  }
}

function renderRecentReports(reports) {
  reportsList.innerHTML = "";

  for (const report of reports) {
    const area = getAreaInfo(report);
    const article = document.createElement("article");
    article.className = "report-card";
    article.dataset.area = area.slug;

    const title = document.createElement("h3");
    title.textContent = report.title || "Reported Issue";

    const location = document.createElement("p");
    location.textContent = "📍 " + (report.location || "Location not specified");

    const timeEl = document.createElement("time");
    timeEl.className = "timestamp";
    const isoTimestamp = report.timestamp || report.createdAt || "";
    if (isoTimestamp) {
      timeEl.dateTime = isoTimestamp;
    }
    timeEl.textContent = report.time || "Recently";

    article.appendChild(title);
    article.appendChild(location);
    article.appendChild(timeEl);
    reportsList.appendChild(article);
  }
}

async function refreshDashboard() {
  refreshAccountLink();

  try {
    const res = await fetch("/api/index");
    if (!res.ok) throw new Error("Failed to fetch dashboard data");
    const data = await res.json();
    const totals = data.totals || { reported: 0, "in progress": 0, resolved: 0 };
    const reports = Array.isArray(data.reports) ? data.reports : [];

    for (const counter of counters) {
      const value = totals[counter.dataset.status] ?? 0;
      counter.dataset.target = String(value);
      counter.textContent = String(value);
    }

    updateAreaOptions(reports);
    renderRecentReports(reports);
    animateCounters();
    filterReports();
    updateTimestamps();
  } catch {
    filterReports();
  }
}

function animateCounters() {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reducedMotion) {
    counters.forEach((counter) => {
      counter.textContent = counter.dataset.target || "0";
    });
    return;
  }

  const duration = 1400;
  let startTime = null;

  counters.forEach((counter) => {
    counter.textContent = "0";
  });

  function updateCounters(currentTime) {
    if (startTime === null) {
      startTime = currentTime;
    }

    const progress = Math.min((currentTime - startTime) / duration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 3);

    counters.forEach((counter) => {
      const target = Number(counter.dataset.target || 0);
      counter.textContent = Math.floor(target * easedProgress);
    });

    if (progress < 1) {
      requestAnimationFrame(updateCounters);
    }
  }

  requestAnimationFrame(updateCounters);
}

function filterReports() {
  const selectedArea = areaFilter.value;
  const reportCards = document.querySelectorAll(".report-card");
  let visibleCount = 0;

  reportCards.forEach((card) => {
    const matches =
      selectedArea === "all" || card.dataset.area === selectedArea;

    card.hidden = !matches;

    if (matches) {
      visibleCount += 1;
    }
  });

  const label = visibleCount === 1 ? "report" : "reports";
  reportCount.textContent = `Showing ${visibleCount} ${label}`;
  emptyMessage.hidden = visibleCount > 0;
}

function getRelativeTime(reportDate, currentTime) {
  const difference = currentTime - reportDate.getTime();
  const seconds = Math.floor(Math.abs(difference) / 1000);

  if (seconds < 60) {
    return difference >= 0 ? "Just now" : "In less than a minute";
  }

  const units = [
    { name: "year", seconds: 31536000 },
    { name: "month", seconds: 2592000 },
    { name: "day", seconds: 86400 },
    { name: "hour", seconds: 3600 },
    { name: "minute", seconds: 60 }
  ];

  const unit = units.find((item) => seconds >= item.seconds);
  const amount = Math.floor(seconds / unit.seconds);
  const label = amount === 1 ? unit.name : `${unit.name}s`;

  return difference >= 0
    ? `${amount} ${label} ago`
    : `In ${amount} ${label}`;
}

function updateTimestamps() {
  const currentTime = Date.now();
  const timestamps = document.querySelectorAll(".timestamp");

  timestamps.forEach((timestamp) => {
    const reportDate = new Date(timestamp.dateTime);

    if (Number.isNaN(reportDate.getTime())) {
      return;
    }

    timestamp.textContent = getRelativeTime(reportDate, currentTime);
    timestamp.title = reportDate.toLocaleString();
  });
}

areaFilter.addEventListener("change", filterReports);

window.addEventListener("storage", (event) => {
  if (event.key === null || event.key === userKey) {
    refreshAccountLink();
  }
});

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    refreshDashboard();
  }
});

refreshDashboard();

setInterval(updateTimestamps, 60000);
