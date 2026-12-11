# GM Companion 1.2.0 — 2026-12-10

Republished on 2026-12-11 in [the dedicated GM Companion repository](https://github.com/Verencius/Zweihander-Reforged-GM-Companion). This build directs update checks and release downloads to that repository. The original Sheet App release remains available in its original location.

- Add an application version in the sidebar and About, manual checks for stable GM Companion releases, and SHA-256-verified HTML downloads. Updates keep campaign data in place and require manual file replacement.
- Put Sessions first in navigation; group Book of Campaigns and Book of Survivors between dividers. Use survivor wording throughout the companion and provide a current GM-specific Help guide.
- Combine survivor participation, tags, recap and GM notes in one Session Recap card with larger writing areas and current print content. Add session renaming and confirmed deletion with linked scene/tracker cleanup and lock protection.
- Add campaign History with every session, participating survivor portraits, saved tags and links back to Sessions. Sessions without recap text retain their name, survivors and tags. GM notes remain private to the editor.
- Add minor NPCs with name, profession, short description, faction and place; favorites; Active/Favorites/Archive tabs; and restorable archiving. Major NPCs gain one favorable skill, one unfavorable skill, quirk, disposition and optional social class in a compact editor. Archived records stay out of new selections while historical copies remain intact.
- Add a default faction emblem, click-to-replace symbols, a five-step disposition slider and individual objectives. Show creation only on request, collapse existing cards to their symbol, disposition, goal and active objective, and confirm faction deletion.
- Add named GM libraries, selected-library export with linked dependencies, and independent editable clones. Preserve legacy imports, empty libraries and existing creature links.
- Ignore Forge campaign names during survivor imports: new survivors stay unassigned and updates retain local GM assignments. Keep schema-7 identity and revision compatibility with Character Forge 1.6.1.
- Improve portrait reuse, lazy Codex/Bestiary rendering and queued saves. Internal storage deduplicates portraits while portable backups remain self-contained. Add classification colors while preserving filled size tags.

Existing saved campaigns, recaps, GM notes, portraits and edited library entries are preserved. Legacy multiple favorable skills retain their first skill. Export a GM backup before replacing the app or changing browser/location, close older tabs, then open the replacement **GM Companion.html** from the same folder in the same browser.

Validation: all 82 test files passed, with browser checks for the updated GM workflows, desktop/mobile layout and update downloads. The standalone HTML checksum is recorded in **gm-version.json**.

Software: GPL-3.0. Third-party game content retains its own rights.

# GM Companion 1.1.0

- Schema 7 Character Forge imports retain permanent identity and revisions, warn on missing version IDs, skip older revisions, and support conflict review.
- Expanded Bestiary Core with 78 creatures, linked weapons and traits, structured attributes, armor, damage and peril thresholds, and Deadly initiative slots.
- Independent combat and chase trackers, shared creature state across Deadly slots, portrait controls, and compact combat references.
- Campaign and session survivor portraits, faction symbols and dispositions, separate goals and three-state objectives.
- Session tags, recaps and printable summaries; compact codex rows with entry-type colors.
- Startup correction for saved faction dispositions and image placement fixes.

Existing browser data and edited library entries are preserved. Export a GM backup before changing devices or opening a new URL. New built-in records install once on startup.

Open `GM Companion.html` locally in a modern browser. No server is required.

Software: GPL-3.0. Third-party game content retains its own rights.

# GM Companion 1.0.0

Initial offline release, based on Character Forge 1.6.0.

- Campaign Designer with descriptions, antagonists, and sessions.
- Heroes and campaign assignment, narrative roster, character details, and independent GM notes.
- Shared Player Codex format and separate GM Codex for traits and creatures.
- Campaign, session, and scene rosters, initiative, turns, rounds, and incapacitated toggles.
- Session recaps, stats, and locks protecting session and scene editing.
- Portable GM backups and compatible Character Forge imports.

Open the downloaded HTML file in a modern browser. Data stays in browser storage on that device; use JSON backups to transfer it. No multiplayer server or cloud sync is included.

Validation: JavaScript syntax, full upstream and companion automated tests, standalone packaging. Browser workflows were tested during development; mobile layouts have not been visually confirmed.

Software: GPL-3.0. Third-party game content retains its own rights.

## Downloads

- [Standalone HTML](https://raw.githubusercontent.com/Verencius/Zweihander-Reforged-Sheet-App/gm-v1.0.0/GM%20Companion.html)
- [App ZIP with instructions and license](https://github.com/Verencius/Zweihander-Reforged-Sheet-App/raw/refs/tags/gm-v1.0.0/downloads/GM-Companion-v1.0.0.zip)
- [ZIP SHA-256 checksum](https://raw.githubusercontent.com/Verencius/Zweihander-Reforged-Sheet-App/gm-v1.0.0/downloads/SHA256SUMS.txt)

Full source is available through the Source code downloads below.

Validation: all 73 test files passed.
