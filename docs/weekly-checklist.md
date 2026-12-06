Phase 1: Check What Needs Attention (5–10 min)
[ ] Check Monday's GitHub Action: Open the Actions tab → click the latest Validate MDCGT County Data run → note any counties flagged as stale (>45 days) or any broken links.

[ ] Scan Alerts: Review Google Alerts for "data center" Maryland / "data center" moratorium Maryland and any county council agendas for active or pilot counties (Frederick, Montgomery, Prince George's, Charles).

[ ] Check Expirations: Look at pause_expires dates in data/counties.json for any moratorium ending within the next 60 days.

[ ] Pick this week's targets: List only the 1–3 counties that have new news, a broken link, or a staleness warning. (Skip counties with no changes.)

Phase 2: Verify & Draft the Update in Claude (15 min)
[ ] Open prompts/update-county.md in the repo and copy the prompt.

[ ] Copy the target county's current block from data/counties.json.

[ ] Run the prompt in Claude with the new article links, council resolutions, or notes, plus today's date (YYYY-MM-DD).

[ ] Spot-check Claude's output before copying:

[ ] Click every URL in sources to confirm it actually loads (never trust an unclicked link).

[ ] Confirm confidence is VERIFIED only if a primary record or confirmed multi-source reporting is cited.

[ ] Read card.what_is_happening and card.what_is_next out loud—are they plain English with zero bill numbers or unexplained acronyms?

Phase 3: Submit the Update via Pull Request (5 min)
[ ] Open data/counties.json on GitHub.com and click the pencil icon (Edit).

[ ] Update meta.board_updated at the top to today's date (YYYY-MM-DD).

[ ] Replace only the updated county's JSON block (keep the commas between county blocks intact).

[ ] Click Commit changes... → select Create a new branch for this commit and start a pull request (name it something like update-calvert-2026-12-13).

[ ] Click Propose changes → Create pull request.

Phase 4: Automated Gatekeeper & Publish (5 min — Project Lead)
[ ] Wait ~15 seconds on the Pull Request page for Validate MDCGT County Data to show a green checkmark. (If it's a red X, click Details to see the exact line to fix.)

[ ] Click the Files changed tab and scan the highlighted green/red lines to verify only the intended county changed.

[ ] Click Merge pull request → Confirm merge. GitHub Pages will automatically update the live site within 60 seconds.
