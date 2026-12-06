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
      `<p style="color:#b91c1c;">Error loading tracker data: ${err.message}</p>`;
  }
}

function renderHeader(meta) {
  const updatedEl = document.getElementById("board-updated");
  if (updatedEl && meta?.board_updated) {
    updatedEl.textContent = `Updated ${meta.board_updated}`;
  }
}

function renderCounters(counties) {
  const documented = counties.filter(c => c.has_documented_activity).length;
  const bans = counties.filter(c => c.status_bucket === "Permanent Ban").length;
  const pauses = counties.filter(c => c.status_bucket === "Temporary Pause").length;
  const pilots = counties.filter(c => c.is_pilot).length;

  document.getElementById("stat-documented").textContent = `${documented} / ${counties.length}`;
  document.getElementById("stat-bans").textContent = bans;
  document.getElementById("stat-pauses").textContent = pauses;
  document.getElementById("stat-pilots").textContent = pilots;
}

function setupControls() {
  const searchInput = document.getElementById("county-search");
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderBoard();
  });

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeBucket = btn.dataset.bucket;
      renderBoard();
    });
  });
}

function renderBoard() {
  const container = document.getElementById("board-container");
  const filtered = allCounties.filter((c) => {
    const matchesBucket = activeBucket === "ALL" || c.status_bucket === activeBucket;
    const matchesSearch =
      !searchQuery ||
      c.name.toLowerCase().includes(searchQuery) ||
      c.region.toLowerCase().includes(searchQuery) ||
      c.card.what_is_happening.toLowerCase().includes(searchQuery);
    return matchesBucket && matchesSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<p class="empty-state">No counties match your current filter.</p>`;
    return;
  }

  let html = "";
  for (const region of REGION_ORDER) {
    const group = filtered.filter(c => c.region === region);
    if (group.length === 0) continue;

    html += `<section class="region-section">
      <h2>${region} <span class="region-count">(${group.length})</span></h2>
      <div class="card-grid">
        ${group.map(renderCard).join("")}
      </div>
    </section>`;
  }

  container.innerHTML = html;
}

function renderCard(c) {
  const chipClass = c.confidence === "VERIFIED" ? "chip-filled" : "chip-outlined";
  const pilotTag = c.is_pilot ? `<span class="pilot-badge">PILOT</span>` : "";
  const expiresLine = c.pause_expires
    ? `<div class="meta-line">Paused through ${c.pause_expires}</div>`
    : "";

  return `
    <article class="county-card">
      <div class="card-top">
        <h3>${c.name} ${pilotTag}</h3>
        <span class="status-chip ${chipClass}">${c.status_chip}</span>
      </div>
      ${expiresLine}
      <p class="card-happening"><strong>What's happening:</strong> ${c.card.what_is_happening}</p>
      <p class="card-next"><strong>What's next:</strong> ${c.card.what_is_next}</p>
      <div class="card-footer">
        <span class="confidence-tag">${c.confidence} · Checked ${c.last_verified}</span>
        <a href="./counties/${c.id}.html">View full profile →</a>
      </div>
    </article>
  `;
}

initBoard();
