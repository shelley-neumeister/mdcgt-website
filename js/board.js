const REGION_ORDER = [
  "Western Maryland",
  "Central Maryland — I-270 / I-95 Corridor",
  "Southern Maryland",
  "Baltimore Region",
  "Eastern Shore & Upper Bay"
];

let allCounties = [];
let activeBucket = "ALL";
let searchQuery = "";

async function initBoard() {
  try {
    const res = await fetch("./data/counties.json");
    if (!res.ok) throw new Error("Could not load data/counties.json");
    const data = await res.json();

    allCounties = data.counties || [];
    renderHeader(data.meta);
    renderCounters(allCounties);
    renderBoard();
    setupControls();
  } catch (err) {
    document.getElementById("board-container").innerHTML =
      `<p style="color:#9E2B25;font-weight:600;">Error loading tracker data: ${err.message}</p>`;
  }
}

function renderHeader(meta) {
  const updatedEl = document.getElementById("board-updated");
  if (updatedEl && meta?.board_updated) {
    updatedEl.textContent = `Statewide Status Board · Updated ${meta.board_updated}`;
  }
  const footerDateEl = document.getElementById("footer-updated");
  if (footerDateEl && meta?.board_updated) {
    footerDateEl.textContent = meta.board_updated;
  }
}

function renderCounters(counties) {
  const documented = counties.filter(c => c.has_documented_activity).length;
  const bans = counties.filter(c => c.status_bucket === "Permanent Ban").length;
  const pauses = counties.filter(c => c.status_bucket === "Temporary Pause").length;
  const pilots = counties.filter(c => c.is_pilot).length;

  const docEl = document.getElementById("stat-documented");
  if (docEl) {
    docEl.innerHTML = `${documented}<span class="mono" style="font-size:16px;color:var(--mist);"> / ${counties.length}</span>`;
  }
  const banEl = document.getElementById("stat-bans");
  if (banEl) banEl.textContent = bans;

  const pauseEl = document.getElementById("stat-pauses");
  if (pauseEl) pauseEl.textContent = pauses;

  const pilotEl = document.getElementById("stat-pilots");
  if (pilotEl) pilotEl.textContent = pilots;
}

function setupControls() {
  const searchInput = document.getElementById("county-search");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderBoard();
    });
  }

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeBucket = btn.dataset.bucket;
      renderBoard();
    });
  });
}

function getSeverityClass(bucket) {
  if (bucket === "Permanent Ban") return "severity-ban";
  if (bucket === "Temporary Pause") return "severity-pause";
  if (bucket === "Active Proposal" || bucket === "Under Discussion") return "severity-active";
  return "severity-quiet";
}

function getChipClass(c) {
  if (c.confidence !== "VERIFIED") return "chip--outlined";
  if (c.status_bucket === "Permanent Ban") return "chip--ban";
  if (c.status_bucket === "Temporary Pause") return "chip--pause";
  if (c.status_bucket === "Active Proposal") return "chip--active";
  return "chip--outlined";
}

function renderBoard() {
  const container = document.getElementById("board-container");
  const filtered = allCounties.filter((c) => {
    const matchesBucket = activeBucket === "ALL" || c.status_bucket === activeBucket;
    const matchesSearch =
      !searchQuery ||
      c.name.toLowerCase().includes(searchQuery) ||
      c.region.toLowerCase().includes(searchQuery) ||
      c.card.what_is_happening.toLowerCase().includes(searchQuery) ||
      c.card.what_is_next.toLowerCase().includes(searchQuery);
    return matchesBucket && matchesSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<p class="county-note muted" style="padding:24px 0;">No jurisdictions match your current search or filter.</p>`;
    return;
  }

  let html = "";
  for (const region of REGION_ORDER) {
    const group = filtered.filter(c => c.region === region);
    if (group.length === 0) continue;

    const pauses = group.filter(c => c.status_bucket === "Temporary Pause").length;
    const bans = group.filter(c => c.status_bucket === "Permanent Ban").length;
    const active = group.filter(c => c.status_bucket === "Active Proposal").length;

    const summaryParts = [`${group.length} jurisdiction${group.length === 1 ? "" : "s"}`];
    if (active > 0) summaryParts.push(`${active} active`);
    if (bans > 0) summaryParts.push(`${bans} ban`);
    if (pauses > 0) summaryParts.push(`${pauses} pause${pauses === 1 ? "" : "s"}`);

    html += `
      <section class="region">
        <div class="section-head">
          <h2>${region}</h2>
          <span class="count mono">${summaryParts.join(" · ")}</span>
        </div>
        <div class="county-grid">
          ${group.map(renderCard).join("")}
        </div>
      </section>
    `;
  }

  container.innerHTML = html;
}

function renderCard(c) {
  const slug = c.id === "prince-georges" ? "pg" : c.id;
  const severity = getSeverityClass(c.status_bucket);
  const chipClass = getChipClass(c);
  const pilotBadge = c.is_pilot ? `<span class="pilot-star mono">PILOT</span>` : "";
  const noteClass = c.status_bucket === "No Known Activity" ? "county-note muted" : "county-note";

  return `
    <a class="county-card-link" href="counties/${slug}.html">
      <div class="county-card ${severity}">
        <div class="county-name-row">
          <span class="county-name">${c.name}</span>
          ${pilotBadge}
        </div>
        <div class="chip-row">
          <span class="chip ${chipClass}">${c.status_chip}</span>
        </div>
        <p class="${noteClass}">${c.card.what_is_happening}</p>
        <p class="county-note" style="font-size:12px;color:var(--mist);"><b>Next:</b> ${c.card.what_is_next}</p>
        <div class="card-view-link">View full profile</div>
      </div>
    </a>
  `;
}

initBoard();
