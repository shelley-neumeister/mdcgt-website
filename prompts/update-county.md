You are updating a single jurisdiction record for the Maryland Data Center Governance Tracker (MDCGT).

### Task
Review the new source material below and update the provided JSON object for this jurisdiction. Return ONLY:
1. A valid JSON object matching the exact schema below (no markdown commentary inside the JSON).
2. A brief 3-bullet "Verification Check" after the JSON listing: what changed, what remains unverified, and any dates or URLs I should manually spot-check.

### Epistemic Rules (Strict)
- `VERIFIED`: Use ONLY when supported by a cited primary source (ordinance, resolution, council docket, official county record) or confirmed multi-source local reporting with a real URL and date. Never invent or guess a URL.
- `ASSESSMENT`: Use for synthesis, editorial interpretation, or unconfirmed trends. Keep all interpretive commentary inside `details.assessment_note`, never mixed into `card.what_is_happening`.
- `UNKNOWN`: Use when no public record establishes the claim. "No Known Activity" means nothing surfaced in public sources—never claim "no proposals exist" unless an official confirmed it on the record.
- If a date, MW figure, or developer is not in the provided sources, set the field to `null`.

### Readability Rules (For the Average Maryland Resident)
- `card.what_is_happening` (max 220 chars): 1 plain-English sentence at an 8th-grade reading level. No policy codes (e.g., DRRA, LDR-155, CB31-2026) and no unexplained acronyms. Put bill numbers in `details.governance_actions`.
- `card.what_is_next` (max 160 chars): 1 clear sentence stating the next milestone, expiration date, or "No active proposals or votes scheduled."
- Power scale: Whenever `power_mw` is known, populate `homes_equivalent` using ~750–850 homes per MW as a rough residential anchor (e.g., "roughly 120,000 homes" for 150 MW).

### Allowed Enum Values
- `status_bucket`: "Permanent Ban" | "Temporary Pause" | "Active Proposal" | "Under Discussion" | "No Known Activity"
- `confidence`: "VERIFIED" | "ASSESSMENT" | "UNKNOWN"
- `stage`: "Rumored" | "Proposed" | "Approved" | "Under Construction" | "Withdrawn"
- `governance_actions[].type`: "Moratorium" | "Permanent Ban" | "Zoning Ordinance" | "Task Force" | "Resolution"
- `sources[].type`: "primary" | "reporting"
- All dates must be `YYYY-MM-DD` or `null`.

### Current County JSON
[PASTE CURRENT COUNTY JSON BLOCK HERE]

### New Information / Links / Notes
[PASTE ARTICLES, COUNCIL MINUTES, OR NOTES HERE]

### Today's Date
[YYYY-MM-DD]
