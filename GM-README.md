# Zweihänder Reforged GM Companion

Open the versioned HTML app, such as **GM Companion v1.7.0.html**, in a modern browser. It is a self-contained offline app; the online preview runs the same app, with campaign data saved locally in the browser. Current stable release: [GM Companion 1.7.0](https://github.com/Verencius/Zweihander-Reforged-GM-Companion/releases/tag/gm-v1.7.0) (2026-12-13).

The app's **Help** tab provides the current task-based guide. It covers campaign preparation, survivor imports, NPCs, factions, combat, chases, both Codex libraries, read-only Bestiary browsing, creature editing in GM Codex, and backups.

## Downloads

- [Latest release](https://github.com/Verencius/Zweihander-Reforged-GM-Companion/releases/latest)
- [GM Companion 1.7.0 app ZIP](https://github.com/Verencius/Zweihander-Reforged-GM-Companion/raw/refs/tags/gm-v1.7.0/downloads/GM-Companion-v1.7.0.zip)
- [Standalone HTML](https://github.com/Verencius/Zweihander-Reforged-GM-Companion/releases/download/gm-v1.7.0/GM.Companion.v1.7.0.html)
- [Source ZIP](https://github.com/Verencius/Zweihander-Reforged-GM-Companion/raw/refs/tags/gm-v1.7.0/downloads/GM-Companion-v1.7.0-Source.zip)
- [SHA-256 checksums](https://raw.githubusercontent.com/Verencius/Zweihander-Reforged-GM-Companion/gm-v1.7.0/downloads/GM-Companion-v1.7.0-SHA256SUMS.txt)

## CampaignForge folder autosave

Choose **Set up CampaignForge** on the launch banner or in **Settings → Saving and backups**. Select a parent folder: the app creates `CampaignForge` inside it, or uses the folder directly when you select an existing `CampaignForge` folder. This browser permission step is required the first time. Chrome and Edge support this feature.

The app remembers the folder when browser storage allows it. On launch it checks permission and automatically loads the workspace; use **Reconnect CampaignForge** when permission needs renewal. A new campaign gets a JSON file and later edits save automatically after a short pause. Shared libraries and unassigned survivors use `shared.json`; `workspace.json` records the active campaign files. Filenames use stable IDs, so renaming campaigns keeps their file. Keep the whole folder together when moving or syncing it.

Campaign and shared files retain the previous committed version, and the workspace index commits last. An interrupted save can load the previous complete workspace. Failed writes show **Retry save**, and browser autosave continues. External file changes pause writing. If browser edits and folder data differ at launch, choose **Load folder data** or **Save browser data**; neither copy is overwritten automatically. Restoring a portable backup also pauses folder autosave until you choose which copy to keep.

Removed campaigns disappear from the workspace list; their files remain on disk for recovery and are not automatically reimported. **Disconnect folder** keeps the files and browser data. Folder access may need to be granted again after browser cleanup, moving the HTML, or using another device. For Google Drive or OneDrive, choose a synced parent folder, use one computer or app tab at a time, and wait for sync before switching. The app confirms local writes; your cloud client handles uploading.

## Saving and backups

**Settings → Saving and backups** combines CampaignForge folder saving with **Export Backup** and **Restore Backup**. CampaignForge can live in any local folder you choose, including a synced Google Drive or OneDrive folder. No separate cloud connection or JSON data-file setup is needed. The HTML app can be kept separately and opened locally. Your sync app uploads the folder; use one computer or app tab at a time and wait for sync before switching.

Browser autosave keeps data on the current device. A warning appears when changes have not been saved to CampaignForge or exported as a backup; leaving the page also prompts while changes remain unsaved to a file. Its **Backup settings** button opens Settings. Folder saving requires desktop Chrome or Edge; portable backup export and restore work in other browsers.

**Export Backup** downloads a complete GM JSON backup for recovery or transfer. **Restore Backup** validates it and asks before replacing browser data. Existing complete GM JSON data files can also be restored this way. Restoring pauses an attached CampaignForge folder until you choose which copy to keep. Backup buttons appear only in Settings.

## Start a campaign

1. Create a campaign in **Book of Campaigns**, then select it in the sidebar.
2. Open **Book of Survivors → Import character** to import a Character Forge character export or full backup. This picker accepts JSON files under 2 MB; export survivors individually from a larger backup.
3. New survivors are **Unassigned**. Use their Campaign dropdown or drag unlocked cards onto campaign targets. Campaign names from Forge do not create or assign GM campaigns. Updating an existing survivor preserves its current GM assignment.
4. In **Sessions**, select an existing session, or enter a new name and choose **Create session**. Add an optional **Premise** in Session Recap. Book of Survivors controls which survivors are active in the campaign; Sessions controls session attendance.
5. Add NPCs, factions, session notes and tags, then use **Trackers** to create combat or chase trackers.

## Survivors and player updates

Survivors opens the survivor roster and read-only character details. GM notes are independent of player character fields and are included in GM backups. Edit player-owned fields in Character Forge, export a newer character and import it here.

Schema 7 identity/revision matching updates the player sheet while retaining local roster IDs, GM notes, campaign assignments, session attendance and initiative history. Higher source revisions update; identical repeats do nothing; older revisions are skipped with a warning. Different content at the same revision requires inline review. Legacy exports without version IDs show a dismissible warning. Dismiss warning hides the banner without changing the imported character; a corner exclamation mark remains on its Book of Survivors card, Survivors roster row and session portrait until a current identified export is explicitly linked. Legacy records are never matched by name; explicitly add a new survivor or link an existing legacy record.

Single-character imports and full Forge backups ignore source campaign names for GM campaign creation and assignment. Full Forge backups can still merge their Player Codex entries. Original source metadata is retained for identity comparison and faithful source re-export; it does not determine GM campaign membership. Previously created GM campaigns are not deleted by survivor imports.

**Book of Campaigns** and **Book of Survivors** sit together below Trackers, between dividers above GM Codex, Bestiary and Player Codex. Use it for imports, campaign assignment and active status; **Survivors** opens the read-only roster and character details.

The **Unassigned** drag target removes campaign membership. Character locks protect assignment changes; unlock a card before moving it. Historical session selections remain attached to their local records.

## Campaigns and sessions

Book of Campaigns manages campaign names and descriptions. Book of Survivors manages campaign assignments and survivor activity. Sessions are created and managed in the separate Sessions tab. Use Active in campaign or Inactive in campaign on a survivor card to toggle availability in the selected campaign. Unassigning a survivor does not delete their character.

Sessions shows survivor portraits only; adding NPCs to a session keeps their copies available internally without placing them among survivors. The sidebar starts with Sessions, then Survivors. An **OR** separates the existing-session selector from the new-session form. The optional **Premise** at the top of Session Recap records the opening situation or central hook and saves automatically. The combined Session Recap card holds survivor participation controls, tags, premise, recap text and GM notes; each text field retains its existing saved content. The larger recap and GM notes fields are on separate full-width rows and can be resized vertically. Tags reference faction, NPC or creature names; they do not add tracker participants. **Print recap** prints the selected premise, recap, GM notes, tags and attendance. **Rename session** and **Delete session** are in the Session Recap header. **Rename session** opens an inline name editor inside that card. **Delete session** asks for confirmation, then removes that session and its recap, GM notes, scenes and trackers. Locked sessions must be unlocked before rename or deletion. The Lock session control stays in the recap card. **Lock session** protects participation, notes and its trackers; unlock it to edit them.

## History

History appears below Trackers. It shows every session in the selected campaign, newest sessions first, with each recorded premise, participating survivor portraits and saved tags beneath each recap. Sessions without recap text show their name, survivors and tags without a blank recap area. Open session returns to that session in Sessions, preserving its lock state.

History reads participation from each session, including survivors later deactivated or moved to another campaign. Deleted/unavailable survivor records show a generic placeholder. GM notes remain in the session editor. History does not create copies or alter existing session data; edits to a recap appear here automatically.

## NPCs

NPCs belong to the selected campaign. Create minor NPC opens a compact form for name, profession, a short description (up to 1,000 characters), faction and place. Major NPCs keep their portrait and stat-block tools. Select one favorable skill and one unfavorable skill from the full skill dropdowns, record a quirk, select Lowborn, Commoner or Aristocrat social class, and choose Hostile, Indifferent (default) or Friendly disposition. A skill cannot be both favorable and unfavorable. Older entries with multiple favorable skills keep the first one; use the dropdown to choose another. Social class stays unspecified until chosen. Initiative comes from assigned stats or is adjusted in trackers; it is not shown as a separate NPC editor field. The compact major editor puts Name, Profession and Faction on one row, followed by separate single-line, resizable Description and Motives rows. Record Description and Motives separately. Legacy combined text remains in Description. Internal NPC IDs, revisions and timestamps are retained for persistence but hidden from cards and editors. NPC import from Character Forge has been removed.

Choose a creature under **Stat block from GM Codex**, then **Assign stat block**. The UI shows the assigned name; its source version is retained internally, and mechanical data stays copied internally for trackers and backups. Library edits do not change an existing copy automatically. Assign the current stat block again to refresh it.

In the major NPC editor, click the generic portrait to upload an image; click an existing image to change or remove it. Minor NPCs always show a placeholder. NPC portraits are center-cropped to **256 × 256 pixels**, independently of general portrait settings. Uploads use the existing 20 MB source limit. Saved images remain portable in backups.

Search NPCs by name, profession, description, faction and social details. Creation forms open only when requested. Use the star beneath the portrait on any NPC to add or remove a favorite. The Active, Favorites and Archive tabs separate the roster. Favorites contains active starred NPCs; archived NPCs retain their star and return to Favorites when restored.

**Archive NPC** deactivates a record without deleting it. Archived NPCs are greyed out and locked against editing, favorite changes and removal; Restore NPC makes them available again. They are excluded from new session, combat, chase and tag choices. Existing session and tracker copies remain unchanged.

Choose NPC participants when creating trackers. NPC cards have no Add to session button. Existing instances remain independent of later NPC edits. For a mechanical variant, clone a library entry into a custom library, edit the copy and assign that stat block.

## Factions

Factions store name, headquarters, symbol, disposition, description, goals and objectives per campaign. Search by faction details or member names. Active, Favorites and Archive separate the lists; the star beneath a symbol toggles favorites. Archive faction locks a greyed-out faction until restored. Archive and Remove controls are at the top right. Click Create new faction to show the creation form. Existing faction cards start collapsed, showing their symbol, disposition, goal and first pending objective; expand a card to edit it. A generic brass shield emblem appears when no custom symbol is uploaded; custom symbols are retained. The download also includes a transparent 256 × 256 faction symbol PNG for reuse. Click the symbol to replace its image; Use default symbol restores the generic emblem. The disposition slider has five positions: Hostile, Unfriendly, Neutral, Friendly and Allied. Add or remove individual objectives as needed; click their status to cycle through ○ pending, ✓ achieved and ✕ failed. Existing faction changes save automatically and refresh the collapsed summary; new factions require Create faction. Removing a faction requires confirmation. These records are included in GM backups.

Both NPC types have a working Faction dropdown. Each faction lists its members, their disposition and profession; major NPCs have bold names and a Major NPC badge. Add NPC → Assign NPC assigns or moves membership; Unassign removes membership without deleting the NPC. Archived factions and NPCs must be restored before changing membership. Renaming a faction preserves linked members.

## Trackers

Trackers are separate from session attendance and legacy scenes. Close tracker hides its detail view while retaining it; Remove tracker deletes it. Session locks protect changes.

### Combat

Create a combat tracker with at least one active session survivor and optional campaign NPCs or Bestiary creatures. Favorite NPCs and creatures appear first within their picker groups; chase candidate searches use the same order. Roll or enter initiative, use Next turn to advance, and adjust AP, Peril, Damage and threshold modifiers. AP costs and most narrative trait effects remain manual.

Deadly xN gives the same creature N independently rolled initiative slots. The slots share AP, condition tracks and incapacitation. The skull control excludes an incapacitated participant from turn order. NPC and creature weapon/trait references are available beside the tracker.

### Chases

Choose Short (3 rounds), Long (6) or Extended (9). Active session survivors appear initially; search for NPCs/Bestiary creatures or add an ad-hoc participant. Drag participants into Escapees or Pursuers, or use their role buttons. Only escapees can receive a head start.

Round 1 is the initial pursuit roll: 2D10 + Agility Bonus, or 3D10 + Agility Bonus for an escapee with a head start. Later rounds use 2D10 + Agility Bonus. Round 1 rolls on creation. Roll or enter results in the table; enabled NPC/creature autorolls fill missing results when a round starts, or through Autoroll round. Cumulative totals highlight the lowest completed total, including ties. Escapees occupy the first columns; role colors distinguish the groups.

Switch to combat creates a linked combat with the chase participants, initiative and NPC/creature Peril state. The original chase remains available; repeating the switch opens the linked combat.

## Libraries and Bestiary

**Player Codex** contains shared spells, rituals, talents, professions, afflictions and injuries compatible with Character Forge. Named libraries, search, locks and Export Library are available. GM entries and GM notes are excluded from Player Codex exports. Add to Character controls are not shown in GM Companion.

**GM Codex** stores creature, trait and weapon entries. The Loaded libraries panel matches Player Codex, listing each library’s name, version, updated time and author. Edit details changes custom-library metadata. Create a library with a name and optional author; empty libraries survive reloads and backups. Lock Library protects all its entries, including all creature editing, while leaving entries available for use and export. Unlock Library preserves individual entry locks. Locks, version and author metadata survive GM backups and GM library exports/imports. Each custom library row has Edit details and Remove Library controls, matching the Player Codex management panel. Remove Library also remains available for the selected library and opens a confirmation popup. Choose Remove library and entries to confirm, or Cancel / Escape to keep the library; built-in libraries, locked libraries/entries and libraries referenced by other libraries are protected. Entry and creature editors in GM Codex have a Library selector. Export GM library exports the selected library and its linked weapon/trait dependencies; choose All libraries for a complete export. Import GM library accepts existing `zweihander-gm-codex` JSON files, remaps imported creature links and skips unchanged entries in the same library.

Clone creates an unlocked, independent entry in a custom library. Creature clones also copy linked weapons and traits, reusing unchanged dependency copies already there. Source entries remain intact.

**Bestiary** is read-only and shares creature records with GM Codex. Search and expand rows to read profiles. Create, edit, lock and remove creatures in GM Codex. Custom creatures show their library name. The editor separates size, classification, attributes/bonuses, armor and Deadly. Bestiary profiles show all four calculated thresholds. Damage thresholds use BB + armor, then +6/+12/+18; Peril uses WB +3, then +6/+12/+18, or a dash for Peril immunity. Add or remove linked weapon/trait entries through their pickers.

Use the star beside each creature to toggle favorites, including creatures in locked libraries. Choose Favorites to show only starred creatures; search works in both views. Favorites are saved with GM data, portable backups and the CampaignForge shared file. Starring leaves creature stats, revisions and library exports unchanged.

Bestiary portraits use **256 × 256 pixels**. Risk tags use green/orange/red, Boss gold and Mindless silver. Animalian is forest green; Beyonder midnight violet; Corrupted oxblood; Humanoid slate blue; Primeval burnt umber; Supernatural spectral teal. Sizes retain filled parchment tags.

The bundled Bestiary Core contains 78 creatures with linked weapon and trait records from the supplied references. Each has a dark ink-and-wash combat portrait on parchment, showing combat groups for Mob-tagged entries and one combatant for other entries. The app installs compact 256 × 256 artwork once where a portrait is missing, preserving custom portraits. Change or remove images in the GM Codex creature editor; removed images stay removed. Full-size artwork and the generation prompts are kept in the source workspace under `assets/bestiary-art`. One-time imports add missing records without overwriting local edits. Library changes do not retroactively alter NPC or tracker copies.

## Saving and backups

Data is stored locally in the current browser profile. There is no account or automatic cross-device synchronization. Wait for the saved status before leaving. If autosave fails, keep the page open and choose **Settings → Export Backup**.

**Settings → Export Backup** includes characters, campaigns, sessions, NPCs, factions, both Codex libraries, trackers and GM notes. **Restore Backup** validates and asks before replacing the current database, including campaign assignments. It is a separate workflow from survivor imports and continues to restore GM campaigns normally.

GM backups can contain private notes and campaign secrets. Share a survivor export or Player Codex library when you intend to share player-facing data. Before changing devices, browsers or storage locations, export a GM backup. If an app reports an unsupported newer database schema, update the app; do not clear browser data or manually downgrade its version marker.

## Application version and updates

HTML files in app ZIPs and verified update downloads include the release version in their filename. Save CampaignForge or export a backup before switching filenames: browsers can store separate data for each local HTML file. If data is not shown, choose the existing CampaignForge folder or use Restore Backup. To retain the same browser-storage location, rename the download to your previous app filename before opening it. Keep one app tab open. The stable `GM Companion.html` source/preview filename remains available for compatibility.

The sidebar version link opens About → Version & Updates. Current stable version: **1.7.0** (2026-12-13).

Check for updates runs only when clicked and requires internet access. It checks published stable GM Companion releases in [the dedicated GM Companion repository](https://github.com/Verencius/Zweihander-Reforged-GM-Companion), reads the matching release manifest, and offers Download update for a newer version. Downloads are verified against the release's SHA-256 checksum and saved as GM Companion.html. The running app and browser data are not replaced automatically. Export a GM backup, close the app, replace its HTML file in the same folder and reopen it. If offline, checking reports an error while the app remains usable. A development build newer than the stable release reports that status instead of offering a downgrade.

## Settings and support

Settings keeps display and upload preferences in this browser. NPC and Bestiary portraits remain fixed at 256 pixels; faction symbols are also resized to 256 × 256 pixels. About links to the repository and optional Buy Me a Coffee support; a support link also appears in the sidebar.

## Development and data compatibility

Set the application release metadata in `GM_APP_RELEASE` in `gm.js`, then run `python package_gm.py` to generate the standalone HTML and update `gm-version.json`. Copy the HTML to `dist/index.html` for the preview. The build does not replace Character Forge's standalone artifact or manifest.

The GM runtime extends the shared Character Forge engine. `gm-identity.js` validates schema-7 source identity, `gm-import.js` handles player imports and review, `gm-antagonists.js` handles campaign NPCs, and `gm.js` supplies campaign, tracker, library and Help features. See `DATABASE.md` for the shared exchange contract.

GM records retain their separate versioned store. Internal browser snapshots deduplicate portrait data and fall back to IndexedDB when standard storage is full. Startup loads the newest successfully saved snapshot before enabling editing. Portable exports retain self-contained image data. Pending durable saves keep only the current write and latest replacement. Entry bodies are built on expansion; shared image URLs are released when unused.

Run `node run-tests.cjs` for the regression suite. Browser checks under `qa/` cover imports, GM libraries, NPC workflows, portrait handling, reloads and full-storage fallback; they use an isolated headless browser against the preview server. Code is GPL-3.0; game content retains its own rights.

## Source and attribution

GM Companion is derived from [Zweihänder Reforged Character Forge](https://github.com/Verencius/Zweihander-Reforged-Sheet-App). The shared engine and its regression checks are retained here for compatibility; open **GM Companion.html** to use the Companion. See [UPSTREAM.md](UPSTREAM.md) for the source revision and [CHARACTER-FORGE-README.md](CHARACTER-FORGE-README.md) for the original Forge documentation.
