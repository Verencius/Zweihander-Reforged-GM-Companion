# GM Companion 1.7.1 — 2026-12-13

- Rename the survivor summary heading from “Renowns” to “Renown”. Existing character data is unchanged.

Before updating, use Settings → Export Backup or save your CampaignForge folder, then close old app tabs. Open GM Companion v1.7.1.html in the same browser. If your campaigns are missing, reconnect your existing CampaignForge folder or use Settings → Restore Backup.

Validation: JavaScript syntax and the corrected heading were checked in both generated HTML files. App/source ZIP rebuilds and SHA-256 checksums were verified.

Software: GPL-3.0. Third-party game content retains its own rights.

# GM Companion 1.7.0 — 2026-12-13

- Add an optional session premise, saved separately from Recap and GM notes. Edit it at the top of Session Recap; it also appears in History and printed recaps and respects session locking. Existing sessions and backups remain compatible.
- Move Rename session and Delete session into the Session Recap header, with the inline name editor inside that card. Keep session selection and creation together in the top card, separated by OR.
- Include the app version in the standalone download filename: GM Companion v1.7.0.html. App ZIPs and in-app updates use the versioned filename; the source build retains GM Companion.html as a stable alias.
- Update in-app Help, both companion guides and regression checks.

Before updating, use Settings → Export Backup or save your CampaignForge folder, then close old app tabs. Open GM Companion v1.7.0.html in the same browser. A new filename can show separate browser storage; reconnect your existing CampaignForge folder or use Settings → Restore Backup if your campaigns are missing. Use one app tab or computer at a time.

Validation: all 89 automated test files passed. Browser checks verified the simplified Sessions card and the controls and premise field in Session Recap. App/source ZIP rebuilds and SHA-256 checksums were verified.

Software: GPL-3.0. Third-party game content retains its own rights.

# GM Companion 1.6.1 — 2026-12-13

- Put favorite NPCs and Bestiary creatures first within their combat picker groups and chase search results. Preserve the existing order within each group and keep archived NPCs excluded.
- Show all four calculated Damage and Peril thresholds in Bestiary profiles, including older records that only store a base value. Keep armor information where applicable and a dash for Peril immunity. For example, Damage 7 becomes 7 / 13 / 19 / 25 and Peril 9 becomes 9 / 15 / 21 / 27.
- Update in-app Help, both companion guides and regression checks.

To update, choose Settings → Export Backup, close old app tabs, replace GM Companion.html, and reopen it in the same browser. CampaignForge folder access remains remembered when browser permission allows.

Validation: all 88 automated test files passed. Browser checks verified favorite-first combat picker order and complete Bestiary thresholds. App/source ZIP rebuilds and SHA-256 checksums were verified.

Software: GPL-3.0. Third-party game content retains its own rights.

# GM Companion 1.6.0 — 2026-12-13

- Add star favorites to Bestiary creatures, with All creatures / Favorites views and search in both. Favorites work with locked creatures and persist through browser reloads, complete backups and CampaignForge folder saves without changing creature stats or library exports.
- Match GM Codex library management to the Player Codex panel. Put Edit details and Remove Library beside each custom library, while retaining controls for the selected library. Built-in, locked and referenced libraries remain protected.
- Show library removal in a centered confirmation popup. Cancel receives initial focus; Cancel or Escape closes it and returns focus to the removal control. Existing NPC and session copies are kept.
- Highlight CampaignForge's current state with a bold colored panel: connected, busy, paused or disconnected.
- Update in-app Help, both companion guides and regression checks.

To update, choose Settings → Export Backup, close old app tabs, replace GM Companion.html, and reopen it in the same browser. CampaignForge folder access remains remembered when browser permission allows. Use one app tab or computer at a time and wait for cloud sync before switching.

Validation: all 88 automated test files passed. Browser checks verified favorites, library removal controls, initial Cancel focus, Escape cancellation and the centered popup. App/source ZIP rebuilds and SHA-256 checksums were verified.

Software: GPL-3.0. Third-party game content retains its own rights.

# GM Companion 1.5.1 — 2026-12-13

- Combine CampaignForge folder saving and portable backups in Settings → Saving and backups. Remove the separate Google Drive / OneDrive data-file setup controls.
- Keep Export Backup and Restore Backup only in Settings. Remove their Sessions and About shortcuts; the unsaved-changes warning opens Backup settings.
- Replace the Files and syncing foldout with concise, visible instructions. Clarify that CampaignForge can use any chosen local folder, including a synced Google Drive or OneDrive folder, and that initial setup requires choosing a parent folder.
- Update in-app Help and both companion guides. Existing complete GM JSON data files remain compatible with Restore Backup.

To update, use Settings → Export Backup, close old app tabs, replace GM Companion.html, and reopen it in the same browser. CampaignForge folder access remains remembered when browser permission allows. Use one app tab or computer at a time and wait for cloud sync before switching.

Validation: all 87 automated test files passed. Browser checks verified the Settings layout and version label. App/source ZIP rebuilds and SHA-256 checksums were verified.

Software: GPL-3.0. Third-party game content retains its own rights.

# GM Companion 1.5.0 — 2026-12-13

- Add CampaignForge folder storage in the launch banner and Settings. Select a parent folder once; the app creates CampaignForge inside it or opens an existing CampaignForge folder.
- Create and automatically update a separate JSON file for each campaign. Shared Codex libraries and unassigned survivors use a shared file. Stable filenames survive campaign renames.
- Remember folder access in browser storage and automatically load it on launch when permission remains granted. Reconnect CampaignForge renews expired access. The first folder selection requires a user action in Chrome or Edge; the HTML app cannot silently choose an arbitrary disk folder.
- Queue autosaves after edits. Keep the previous committed file versions and commit the workspace index last, so interrupted saves can reopen the previous complete workspace. Offer Retry save after write failures.
- Preserve browser autosave and portable backup exports. Pause on external edits or conflicting unsaved browser changes; let the user choose Load folder data or Save browser data. Disconnect keeps files, and removed campaigns stay off the workspace list while their files remain available for recovery.
- Update in-app Help, both companion guides and regression checks. Google Drive / OneDrive folders can be selected locally; their sync clients handle uploading. Use one app tab or computer at a time.

Start with **Set up CampaignForge** on the launch banner or in **Settings → CampaignForge folder**. Keep the complete folder together when moving or syncing it. Existing campaigns are saved to the new folder on setup; opening a different existing workspace asks before replacing browser data.

Existing campaign data and schema-7 compatibility are preserved. Export Backup, close old app tabs, replace GM Companion.html, and reopen it from the same folder and browser.

Validation: all 87 automated test files passed. Folder tests cover split/join round trips, queued saves, stable filenames, remembered startup, permission renewal, external changes, canceled replacements, interrupted commits including survivor transfers, retry after initial-save failure, malformed/future data, and disconnect preservation. Filesystem operations are tested with mocked browser handles; actual folder permission is granted by the user in the browser. App/source ZIP rebuilds and SHA-256 checksums were verified.

Software: GPL-3.0. Third-party game content retains its own rights.

# GM Companion 1.4.0 — 2026-12-12

- Add 78 dark ink-and-wash Bestiary combat portraits on parchment, based on creature names and descriptions. Humanoids and groups are included; the Barrel-bellied Orc is depicted as a huge wild boar.
- Show groups for all five Mob-tagged entries: Harpy Flock, Gibbering Horde, Lemurian Host, Peasant Mob and Swarm. Other entries show a single combatant.
- Embed compact 256 × 256 portraits in the standalone offline HTML. Install missing default artwork once and upgrade earlier default Mob portraits while preserving custom images and deliberately removed portraits. Creature statistics and existing NPC/tracker snapshots remain unchanged.
- Enlarge participating-survivor portraits in History for clearer faces and names.
- Update in-app Help, both companion guides, artwork prompt records, and reproducible source packaging. The source ZIP includes compact images, archived Mob references and generation prompts; full-size generation originals are retained separately in the development workspace.

Existing campaign data and schema-7 compatibility are preserved. Export Backup, close old app tabs, replace GM Companion.html, and reopen it from the same folder and browser. No server or separate image downloads are needed.

Validation: all 86 automated test files passed on the final build. App/source ZIPs, source rebuilds, artwork coverage and SHA-256 checksums were verified. Browser checks confirmed that existing single-creature Mob defaults update to group portraits.

Artwork was generated with the built-in image generation tool. Software: GPL-3.0. Third-party game content retains its own rights.

# GM Companion 1.3.0 — 2026-12-11

- Add portable-backup warnings, a close-page prompt for unbacked changes, and Google Drive / OneDrive synced-folder JSON files with create/open/save/disconnect controls, optional file autosave, and external-change detection. Open the HTML locally; the cloud client performs synchronization. Reconnect the data file each visit.
- Add searchable factions, Headquarters, automatic saving of existing factions, top-right archive/removal controls, favorites, and read-only archived factions.
- Assign major and minor NPCs to factions using working dropdowns or faction member controls. Show member lists, major NPC badges and member dispositions; preserve links across renames and backups.
- Make NPC lists searchable and compact, with portraits on the left, star-only favorites below portraits, top-right actions, locked grey archived NPCs, and creation forms closed until requested. Major editors gain Profession and Faction fields plus compact separate Description/Motives rows.
- Make Bestiary read-only; retain full creature creation and editing in GM Codex. Group GM Codex, Bestiary and Player Codex between sidebar dividers. Remove unused Forge settings from Companion.
- Stack session recap and GM notes on separate full-width rows, and rename portable backup controls to Export Backup / Restore Backup.
- Include the Session Add survivor fix, persistent missing-identity markers and improved GM library management from the development build.
- Update in-app Help, both companion guides, regression checks and reproducible release packaging.

Existing campaign data and schema-7 compatibility are preserved. Export Backup before replacing the HTML, close old tabs, and reopen from the same folder and browser. New factions still require Create faction; existing faction edits autosave. NPC edits retain their Save NPC action.

Validation: all 85 automated test files passed on the final 1.3.0 build. App/source ZIP contents and SHA-256 checksums were verified; rebuilding the source ZIP reproduced identical HTML and release metadata. Browser preview checks cover the changed workflows. File save/conflict/permission behavior is covered by mocked filesystem tests; actual cloud upload is handled by the user's sync client.

Software: GPL-3.0. Third-party game content retains its own rights.

## Included development changes — 1.2.1-dev.20261211

- Add dismissible character import warnings and corner exclamation marks for survivors without a permanent Character Forge ID. Identity markers remain after dismissal and disappear after a current identified export is linked.
- Match GM Codex library management to Player Codex: loaded-library listing and metadata, creation, whole-library locks, selected exports and confirmed custom-library removal. Locks protect Codex/Bestiary edits, moves, clones and imports, persist through reloads/backups and preserve individual entry locks.

- Fix Sessions → Add survivor and the matching campaign add form: a selector named id shadowed the form ID, causing the handler to be skipped and the browser to navigate instead. Form dispatch now reads the ID attribute directly, keeping the add action in the app. Existing saves are unchanged.
- Add a browser regression check for mouse/keyboard submission, candidate filtering, empty selection, locks, preserved notes/recaps, reload persistence and no page navigation.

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
