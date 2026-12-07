document.addEventListener("DOMContentLoaded", () => {
    let reports = [];

    const reportsContainer = document.getElementById("reportsContainer");
    const searchInput = document.getElementById("searchInput");
    const tabs = document.querySelectorAll(".tab");
    const countReported = document.getElementById("countReported");
    const countProgress = document.getElementById("countProgress");
    const countResolved = document.getElementById("countResolved");

    let currentTab = "All";
    let searchQuery = "";

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function parseLocation(loc) {
        if (!loc) return "Location not specified";
        if (typeof loc === "object" && loc !== null) {
            const parts = [loc.roadName, loc.sector, loc.city].filter(Boolean);
            return parts.length > 0 ? parts.join(", ") : "Location not specified";
        }
        return String(loc).trim() || "Location not specified";
    }

    function updateStats() {
        countReported.textContent = reports.filter(r => (r.status || "Reported") === "Reported").length;
        countProgress.textContent = reports.filter(r => (r.status || "Reported") === "In Progress").length;
        countResolved.textContent = reports.filter(r => (r.status || "Reported") === "Resolved").length;
    }

    function renderReports() {
        reportsContainer.innerHTML = "";

        const filteredReports = reports.filter(report => {
            const status = report.status || "Reported";
            const matchesStatus = currentTab === "All" || status === currentTab;

            const title = report.title || (report.roadName ? `Issue on ${report.roadName}` : "Reported Issue");
            const locStr = parseLocation(report.location || report);

            const matchesSearch = title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  locStr.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  status.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesStatus && matchesSearch;
        });

        if (filteredReports.length === 0) {
            const empty = document.createElement("p");
            empty.className = "empty-state";
            empty.textContent = "No reports found matching this filter.";
            reportsContainer.appendChild(empty);
            updateStats();
            return;
        }

        filteredReports.forEach(report => {
            const card = document.createElement("div");
            card.className = "report-card";

            const status = report.status || "Reported";
            let badgeClass = "";
            if (status === "Reported") badgeClass = "reported";
            if (status === "In Progress") badgeClass = "progress";
            if (status === "Resolved") badgeClass = "resolved";

            const title = report.title || (report.roadName ? `Issue on ${report.roadName}` : "Reported Issue");
            const location = parseLocation(report.location || report);
            const time = report.time || "Recently";
            const priority = report.priority || "Standard";
            const reportId = report.id || "";

            card.innerHTML = `
                <h4>${escapeHtml(title)}</h4>
                <p>📍 ${escapeHtml(location)}</p>
                <p>◷ ${escapeHtml(time)} · Priority: ${escapeHtml(priority)}</p>
                <span class="badge ${badgeClass}">${escapeHtml(status)}</span>
                <div class="card-actions">
                    <button type="button" class="advance-btn" data-id="${escapeHtml(reportId)}">Advance Status</button>
                    <button type="button" class="delete-btn" data-id="${escapeHtml(reportId)}">Delete</button>
                </div>
            `;
            reportsContainer.appendChild(card);
        });

        updateStats();
    }

    async function loadReports() {
        try {
            const res = await fetch("/api/submitted");
            if (!res.ok) throw new Error("Failed to fetch reports");
            const data = await res.json();
            reports = Array.isArray(data) ? data : [];
            renderReports();
        } catch (err) {
            reportsContainer.innerHTML = '<p class="empty-state">Unable to load reports from server.</p>';
        }
    }

    reportsContainer.addEventListener("click", async (e) => {
        if (e.target.classList.contains("advance-btn")) {
            const rawId = e.target.getAttribute("data-id");
            e.target.disabled = true;
            try {
                const res = await fetch("/api/submitted/" + encodeURIComponent(rawId), {
                    method: "PATCH"
                });
                if (!res.ok) throw new Error("Failed to update status");
                const updated = await res.json();
                const reportIndex = reports.findIndex(r => String(r.id) === String(rawId));
                if (reportIndex !== -1) {
                    reports[reportIndex] = updated;
                }
                renderReports();
            } catch (err) {
                e.target.disabled = false;
            }
        }

        if (e.target.classList.contains("delete-btn")) {
            const rawId = e.target.getAttribute("data-id");
            e.target.disabled = true;
            try {
                const res = await fetch("/api/submitted/" + encodeURIComponent(rawId), {
                    method: "DELETE"
                });
                if (!res.ok) throw new Error("Failed to delete report");
                reports = reports.filter(r => String(r.id) !== String(rawId));
                renderReports();
            } catch (err) {
                e.target.disabled = false;
            }
        }
    });

    searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderReports();
    });

    tabs.forEach(tab => {
        tab.addEventListener("click", (e) => {
            tabs.forEach(t => t.classList.remove("active"));
            e.target.classList.add("active");
            currentTab = e.target.getAttribute("data-status");
            renderReports();
        });
    });

    try {
        const user = JSON.parse(localStorage.getItem("civic_current_user"));
        const accountLink = document.getElementById("account-link");
        if (user && user.name && accountLink) {
            accountLink.textContent = user.name;
        }
    } catch (e) {}

    loadReports();
});
