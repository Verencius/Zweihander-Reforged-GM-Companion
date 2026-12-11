# Zweihänder Reforged Character Forge

An offline character sheet builder based on the accompanying World Anvil templates. Current app version: **1.6.1** (2026-12-08).

## Start

Download **Character Forge.html** and open it in a modern browser. This single file contains the entire app: no installation, account, server, or internet connection is required.

## Features

- Editable identity, equipment, magic, advancement and condition tracks.
- A bundled Core catalog of all 248 spells from the supplied v1.2 Core Rulebook, PDF pages 308–369 (printed pages 303–364), superseding the older spell cards. The one-time import replaces same-name Core spell values with the rulebook wording and consolidates Core duplicates, preserving IDs and locks; custom libraries and character copies remain intact. Lay On Hands uses Close and Near/Far is a supported range.
- Unlimited spell and ritual name lists with Library additions, expandable details, removal and independent saved list locks. Duplicate spell names on a character are blocked, including manual renames and additions from another library. Existing Addle-Coved, Shadow Slip and Imposter records are copied into Core on load.
- Affliction and Injury day trackers with synchronized Overview summaries and one-page note printing.
- Live attribute, skill, threshold, armor, carrying-limit and initiative calculations.
- Portrait tokens with automatic center crop and a remembered 256 × 256 or 512 × 512 upload resolution in Settings.
- Gallery cards with profession, ancestry, gender and total RP.
- Campaign tabs with dropdown and drag-and-drop character assignment.
- Character locking that prevents editing and deletion until explicitly unlocked.
- Browser autosave, portable JSON export/import, and confirmed character removal.
- A collapsible side menu and a Settings tab for choosing the Overview's Peril Threshold position.
- Weapon Type choices (M / R / S), calculated attack success and automatic talent damage modifiers.
- Per-character Backstory and Notes, with a remembered Backstory fold state and optional notes-only printing.
- A loaded-library list with remembered expanded/collapsed state, authors, versions and timestamps; custom details can be edited and are included in Library exports and full backups. Core is authored by Zweihander Reforged.
- A shared Library for Spells, Rituals, Talents and Professions, with named custom libraries, entry and library locks, search counts, JSON export and bundled Core talents.
- Library imports and clear controls on Advancement; profession names use the highest tier with a filled name and purchased Professional Talent.
- The talent-enabled Bag Of Curiosities with 18 supplies, edited on Equipment and displayed on Overview.
- A4 character printing with two core pages, an optional Advancement sheet, recorded magic across as many sheets as needed (four entries per sheet in one combined layout, with spells before rituals), and an optional tracker notes page.

Purchased Professional **Wrestling Style (Sadistic)** adds +3% to all skills per Damage Condition Track step below Alive during fight scenes (+3% through +15%). An active Injury tracker doubles the rate to +6% per step (+6% through +30%); completed or removed Injuries stop doubling it. Add a tracker with Condition set to Injury. Multiple Injuries or repeated talent purchases do not stack the rate. Peril penalties still apply normally. The bonus appears in skill breakdowns and weapon attack success, and prints only when Export current state is checked.

## Saving your characters

Characters and campaign assignments are stored in this browser on this device. Forge reopens the last selected character after refresh or restart. If that character is missing, Forge opens the first saved character, or a blank character if none remain. Export JSON backups before moving the app, clearing browser data or changing browsers. Character exports include the portrait, lock state and campaign name. Character data is not bundled into this repository.

## Calculations

Purchased +5% attribute adjustments are applied before taking the attribute’s tens digit. Purchased bonus advances, ancestral bonuses and custom bonuses are added afterward. Thresholds and other dependent values use those final bonuses.

Recognized talent and equipment keywords are explained in the app. Only purchased talent names activate their automatic effects; descriptions remain notes. The first nine purchased Basic advances are free. Special-case formulas follow the source templates where applicable; the Core library contains the supplied General, Ancestral and Professional Talents; users can also save their own spells, rituals, talents and profession templates.

## Print / PDF

Choose A4, 100% scale, disable browser headers/footers, and enable background graphics for the parchment treatment. **Include Advancement sheet** adds its own page; **Include Affliction Trackers** appends all tracker notes on one page. **Include Notes** appends Backstory and Notes; **Print only notes** prints those fields without the character sheets. **Export current state** includes track-stage dots, Peril-adjusted success, Temporary Damage Bonus and Horror annotations; it is unchecked by default. Long content scales to fit. Print layout has automated structural checks; visual pagination may vary by browser and still needs local review.

## Weapons and talent effects

On Equipment, choose **M** (Melee), **R** (Ranged) or **S** (Blackpowder). The selected letter highlights; Overview and printouts show that selection under **Type**, with attack success under **%**. Existing weapons default to M. Purchased ranks, supported ancestral attack bonuses, talismans and Peril feed the percentage.

Select **D** (Damage) or **P** (Peril), then enter the weapon's base formula. The selected output type receives applicable talent bonuses. Automatic talent bonuses appear in the adjusted formula without changing the saved input. Hover damage for its breakdown. Melee and Ranged attack traits add their +1 Damage only to the matching weapon type. Forged in Battle uses related skill ranks, Iron Giant adds 1D6 to every type, and Calloused Body uses the higher final CB or BB for Melee damage references. Warg-blooded does not grant Agility Bonus.

Purchased professional **Stand & Deliver** uses Persuasion for M attacks when its chance after applicable Peril penalties is higher than Melee. Equipment suggests a beneficial [FB] replacement for [AB] or [CB]; **Use [FB]** applies the chosen edit. **Battle Frenzy** adds 1D6 to M damage while Seriously Wounded, Grievously Wounded or Dying, stacking with Iron Giant. **The End Is Nigh** keeps +3 Damage Threshold and disables restoring the Damage Condition Track to Alive while purchased.

Purchased professional **Betwixt Two Worlds** automatically uses Occultism when its effective attack chance is higher and adds Elemental to equipped weapons. **Raise My Shield** adds Protective to equipped shields and bucklers unless they already have it. Added qualities appear in Equipment hints, Overview and print while leaving entered qualities unchanged.

Professional **Salt Of The Earth** adds +3 Peril Threshold and +1 Damage Threshold. **Sturdy Build** ignores Peril penalties for Brawn-based skills; **Wharf Rat** does so for Agility-based skills. Other supported professional exemptions apply only to their named skills, at every Peril stage, including Exhausted. The in-app talent guide lists all supported names and effects. Weapon attack substitutions compare chances after the applicable penalties.

General **Holdout** allows up to three Concealed weapons to occupy free Small Objects slots; normally one can do so. Reserved slots display `concealed weapon [name]`. **Two-weapon Fighting** adds +2 Damage or Peril when exactly two qualifying weapons are equipped. General **Hard To Kill** adds +3 to both thresholds while Dying or Exhausted, and **Indifference** prevents Stressed.

Ancestral **Seal Skin** adds +1 to every Damage Threshold. **Clay Construct** ignores the -5% and -10% Peril skill penalties; -15% and Exhausted apply normally. **Saltborne** uses +3 or the combined eligible Peril bonus from other talents, whichever is higher, while equipment and situational modifiers still apply.

**Temporary Damage Bonus** sits at the right of the weapons hint row on Overview. Positive or negative values apply to every weapon type. Clear it or enter 0 when it ends. It saves with the character and prints only with **Export current state**.

## Notes and Bag Of Curiosities

**Notes**, above Condition Trackers, contains separate Backstory and Notes fields for each character. Backstory can be folded, and the app remembers that preference. Purchased professional **Bag Of Curiosities** expands Supplies on **Equipment** to 18 editable rows and displays the same entries on **Overview**. The first six remain the standard supplies. Disabling the talent retains the additional entries. Backstory, Notes and supplies are included in character JSON and full backups, and character locks protect editing.

## Shared Library

The Library stores reusable Spells, Rituals, Talents and Professions across characters. Select Core or create a named custom library, then add entries there. Use **Save & Lock** to protect a new entry, or **Lock Library** to protect a whole selected library. Locked entries can still be exported and added to characters. **Export Library** downloads timestamped JSON for the selected library.

Search shows matching entries out of the total in the selected library and category. Collapsed talent rows show Professional, General or Ancestral Talent. Supplied Core catalogs import once; existing names and custom variations are preserved. **Add to Character** copies an entry into an empty compatible slot without marking it Purchased. Advancement also offers **+** to choose from Library and **−** to clear a row. A profession template can be used at any tier and leaves the player’s ancestral talent choice intact.

## Database compatibility

App releases, database schema versions and bundled catalog versions are independent. This build uses database schema **6** and catalog **2026.12.04.4**. About displays both. Local saves, character JSON, shared Library exports, full backups and `version.json` include metadata with the shared `zweihander-reforged` database identifier. Legacy unversioned data is migrated without changing the saved fields. Newer unsupported schemas are rejected before writes.

The [shared database contract](DATABASE.md) and [Library JSON schema](database-schema.json) define the exchange format for future GM Companion integration. This release establishes compatibility metadata; it does not yet synchronize the two apps. Existing storage keys and export envelope formats remain compatible.

## Development

Edit `index.html`, `app.js`, `style.css`, `schema.js`, and the bundled `*-talents.js` catalogs. Rebuild the single-file edition with Python 3:

```sh
node generate-database-schema.cjs
python package_app.py
```

Run the checks with Node.js:

```sh
node run-tests.cjs
```

The suite currently contains 72 test files. The app itself has no runtime dependencies. Python and Node.js are needed only for development.

Peril, Damage and Horror stages are selected directly on Overview. Personal contains Scars, Corruption and Malignancies; Equipment contains weapons, supplies, silver and six object/penalty rows. The Condition Trackers tab manages Affliction and Injury recovery progress.

Use the icon at the top-right of the side menu to hide it; the top-left icon restores it. In **Settings**, enable **Peril Threshold on the left** to move Peril before Attributes and Skills. It appears on the right by default. These display preferences are remembered in this browser.

## Full-library backup

In Gallery, choose **Export full backup** to download `Zweihander - Full Backup - YYYY-MM-DD_HH-mm-ss.json`. It contains every character and its embedded portrait, gallery data, campaigns, assignments, character lock states, the active character ID, shared Library entries, named libraries and their lock states. Images are included as data URLs; no separate image folder is needed.

Use **Restore backup** in Gallery to load this format (up to 50 MB). Restore validates the complete file, asks for confirmation, and adds its characters alongside the existing library. Character IDs are remapped to avoid collisions, matching campaign names are reused, and existing characters—including locked characters—are not overwritten. Importing the same backup repeatedly adds additional copies of its characters. Keep the downloaded backup independently of browser storage.

### App versions and updates

About shows the installed version and offers an on-demand GitHub update check. When a newer version is available, Download update verifies the standalone HTML file against the SHA-256 value in version.json. Export a full backup, close the app, replace the existing Character Forge.html in the same folder, and reopen it.

For a new release, increment APP_RELEASE.version in app.js and set its date, then run python package_app.py. Commit app.js, the rebuilt Character Forge.html, and the generated version.json together. The version manifest and standalone HTML must come from the same build.

## Condition trackers

Use **Add tracker** on Condition Trackers for a manual entry, or **Add from Library** on Condition Trackers or Overview. Enter a condition type, name, Duration (1–39), Days passed, and a single-line description. Checking a day fills it and earlier boxes; unchecking clears it and later boxes. Progress is shown as passed / total, for example `3 / 39`.

Tracker summaries update automatically beneath Attributes and Skills. Manual notes remain separate and start two lines tall, with vertical resizing. Trackers are included in character JSON and full backups; character locks protect them from edits and removal.

**Print all notes** prints every tracker together on one A4 page. Up to six notes retain their 3 × 3-inch size; larger sets scale down together. Notes record progress without automatically advancing days or applying penalties.

Printed magic has no outer heading or panel border. Each magic page uses a fixed 2×2 grid. The browser measures each entry at print width: short entries fill one slot, and longer entries fill two vertically stacked slots (one full-height column). Additional entries continue onto further pages in spell-first order, with at most four entries per page.

Schema 1 saves remain readable. Schema 2 extends Library fields and spell ranges; older apps reject the newer format before writing. Core spell source provenance is recorded in `spell-cards.js`. Optional development script `import_spell_cards.py` uses pypdf and the audited `spell-name-normalization.json` to regenerate the catalog from the v1.2 Core Rulebook. Rule words and punctuation are retained; repeated whitespace and PDF font-spacing artifacts are repaired, and wrapped lexical hyphens are joined. Lay On Hands retains the approved Close distance because the book omits it.

Purchased Professional **Hitter Type (Lead-off)** shows a saved, non-negative whole-number hit tracker on Overview immediately left of MAX weapons while a Basebrawl Mace is equipped. Each hit adds +3% only to active Basebrawl Mace attacks using the selected M/R/S combat skill; other weapons and general skill totals do not benefit. Higher Persuasion or Occultism substitutions compare against that boosted combat skill without receiving the bonus themselves. Reset returns the tracker to zero. Unequipping the mace hides the tracker and suspends the bonus while retaining the count. Character locks protect editing and reset; printing includes the bonus only with Export current state checked.

## Library Afflictions and Injuries

Use **Add Affliction** or **Add Injury** in Library to save a name, category, Duration and effect. Duration accepts a day count or dice formula such as `1d10 + 1`, `2d10 + 2` or `3d10 + 3`; all possible results must fit the existing 1–39 day tracker. Affliction categories are Physical, Mental and Spiritual; Injury categories are Blunt, Cut and Fire. Categories are available in Library editing and search, and grouped in the condition picker, but are hidden from Overview and printouts.

Choose **Add from Library** on Overview or Condition Trackers, or **Add to Character** on a Library entry. With **Settings → Randomly determine Affliction / Injury duration** enabled, Forge rolls each die independently and adds the modifier once. The result is saved once and never rerolled by refresh, navigation or changing Settings. With the setting off (the default), the Library picker shows a Duration (days) field inside Forge, with the formula’s maximum prefilled. Confirm Add to Character to save it; Cancel adds nothing. Browser prompts are not required. Trackers begin at day zero and retain their original formula and category as hidden metadata. Character exports and backups preserve these fields; shared Library exports include the source entries. Existing Library and character locks still apply.

Database schema 5 supports 39-day trackers and immediate NONE-duration Injury results. Schemas 1–4 migrate automatically. Older apps reject schema 5 data before writes to avoid truncating durations or losing Library entries.

## Supplied Physical Afflictions

Core includes the 21 supplied Physical Afflictions, with their descriptions and seven entries for each Duration formula: `1D10+1`, `2D10+2` and `3D10+3`. New bundled entries are locked. The one-time import preserves existing populated Core entries, custom libraries, entry IDs and later edits or removals. Add a Library entry to a character’s trackers to activate its rules; reaching the tracker’s duration or removing it ends its effects.

Gut Churn applies −20% to Toughness; Hand Tremors to Combat-based skills; Pins & Needles to Agility-based skills; Pounding Headache to Perception-based skills. Talents that ignore Peril still leave these penalties in place. Non-numeric restrictions add a red `*` with a rule tooltip: Chronic Migraines on Intelligence skills, Coordination Collapse on Agility skills, Disease Susceptibility on Toughness for Disease resistance, Brutal Insomnia on Resolve for sleep, and Blurry Vision on Awareness, Insight and Survival for vision-based tests. Weapon warnings and chances follow the actual attack skill. A numeric penalty alone does not add an asterisk. Duplicated tracker names apply once.

Worn Down requires at least Stressed; Creepy Crawlies requires at least Frightened and disables both None and Stressed. Worse Horror states are preserved. Indifference still blocks Stressed, so its combination with Worn Down uses at least Frightened. Finishing or removing the affliction re-enables recovery; it does not automatically clear the chosen Horror stage. Daily, healing, AP and triggered effects remain tracker instructions and are not rolled or advanced automatically. Export current state includes the skill modifiers and red markers in print; clean printing uses the unaffected skill totals.

## Supplied Mental Afflictions

Core includes the 21 supplied Mental Afflictions, tagged Mental with the provided descriptions and day formulas. They use the same one-time, locked-entry import as Physical Afflictions, preserving custom libraries and later deliberate edits or removals. Each becomes active when copied to a character’s trackers and ends when completed or removed.

**Skin Crawling** treats armor as None in calculations and on Overview/print: no armor threshold, Brawn requirement or quality effects apply. Armor-dependent benefits stop, unarmored traits become available, and Heavy armor no longer blocks Spiritual Defense. Saved equipment stays intact on Equipment and automatically resumes when the affliction ends. **Thousand-yard Stare** fixes final Initiative at **1**, after all other modifiers; the calculation breakdown shows its override.

Red percentage asterisks identify non-numeric skill restrictions and conditional test consequences. Mind Spike, Muddled Mind and Restless Thoughts mark Intelligence skills; Pressing Paranoia marks Awareness. Brain Itch, Fits of Cackling, Frustrated Screams, High Strung and Fugue State mark all skills. Frenzied Mind and Shell Shocked mark Combat skills and weapon attacks, including substituted Persuasion or Occultism attacks. Hover for the supplied rule. Other triggered effects remain tracker instructions; the app does not automatically roll outcome-based Peril, advance time or enforce actions and movement. Skill markers print with Export current state checked.

## Supplied Spiritual Afflictions

Core includes the 21 supplied Spiritual Afflictions, tagged Spiritual with the supplied descriptions and Duration formulas. New entries are locked, and the one-time import preserves custom libraries and later deliberate edits or removals. The roll-table prefix “90 to 93” is omitted from **Weight of the Void**’s name.

**Wrack of Ruin** subtracts 1 from Damage Thresholds. **Malevolent Influence** removes Brawn Bonus from those thresholds while preserving armor and other bonuses; a purchased Upper Crust or Bend Like a Reed can still provide Fellowship Bonus, including when it is lower than the prohibited Brawn Bonus. It does not reduce Brawn itself, change armor requirements or remove [BB] from weapon damage. **Weight of the Void** forces Terrified and disables None, Stressed and Frightened. Completing or removing a tracker ends its threshold effect or releases its Horror restriction; choose the appropriate recovered Horror state yourself.

Conditional percentage warnings mark Toughness for Infernal Call’s Corruption resistance, Occultism for Spiritual Blindness or Spectral Possession, Resolve for Withering Willpower, all skills for Horrific Visions, and Awareness/Insight/Survival for Twisted Vision’s daylight restriction. Casting- or resistance-specific Occultism warnings are excluded from weapon attacks using that skill. Noxious Soul affects allies rather than the character’s own Toughness. Other outcome-dependent Corruption, daily rolls, role-play, Fortune costs and GM events remain tracker instructions; the app does not automatically process those outcomes.

## Supplied Blunt Injuries

Core includes the 21 supplied Blunt Injuries, tagged Blunt with the provided descriptions and day formulas. New entries are locked and imported once, preserving custom libraries and later deliberate edits or removals. Add them through the existing Library tracker form. Completing or removing a tracker ends its effect without deleting source attributes, equipment or purchased ranks.

The seven serious attribute Injuries subtract 20 percentage points from their named primary attribute, before recalculating its bonus and all dependent values. Broken Ribs removes rank contributions from Brawn-based Tests; Major Concussion removes them from Intelligence-based Tests. Purchased ranks and rank boxes remain intact, and suppressed trained ranks do not qualify for Jack of All Trades. Twisted Ankle subtracts 3 Initiative; Thousand-yard Stare’s final Initiative of 1 still takes precedence.

Soldier’s Heart subtracts final Fellowship Bonus from D (Damage) weapon output only. P (Peril) output is unaffected, per the selected behavior. The reduction stacks with other modifiers and never changes the saved base formula. Broken Fingers adds a red `*` beside a present Load value for R weapons, with a Coordination-test tooltip; blank/placeholder loads and M/S weapons are excluded. Equipment updates this marker as Load or Type changes. Other red percentage warnings identify Black Eye’s sight restriction, the Broken Fingers Coordination requirement, Bruised Torso’s Athletics restriction, Hyperextended Elbow’s Melee restriction and Cracked Skull’s general restrictions. Numeric Injury effects remain in sheet and print calculations; red markers print with Export current state checked. Other AP, movement, reaction and triggered effects remain tracker instructions.


## Cut and Fire Injuries

Core now includes 22 locked Cut Injuries and 22 locked Fire Injuries from the supplied lists. The repeated Fire Martyr’s Mercy is consolidated. Both Partial Blindness effects keep their original name, with Duration shown in Library and picker labels to distinguish them. Imports preserve custom libraries, saved entries and later deliberate edits or removals.

Cut severe Injuries apply −30 percentage points to their specified primary attribute, recalculating dependent bonuses without changing the saved base. Cut Internal Bleeding (Agility −30) remains separate from Blunt Internal Bleeding (Combat −20). Conditional skill warnings appear beside percentages; Skewered Shoulder marks any present weapon Load value. Completion or removal ends these effects. AP costs/limits, triggered Peril, daily effects and conditional rolls remain tracker instructions.

Martyr’s Mercy uses Duration NONE and resolves without a duration prompt/roll or an active Injury tracker. Other Injuries remain intact. Database schema 4 supports NONE; schemas 1–3 migrate automatically without changing saved payloads. Core catalog version is `2026.12.04.4`.

Injury and Affliction trackers support up to **39 days**, including Library formulas, manual durations, progress boxes and printed notes. Existing trackers retain their saved duration. Database schema 5 protects longer durations from truncation by older apps.


## Trying 512 × 512 portraits

In **Settings → Portraits**, choose **512 × 512 (Higher detail)**, then open **Personal → Replace image** and upload the original image. The setting is remembered in this browser and applies only to new uploads. The default remains 256 × 256. Existing portraits stay unchanged until replaced, and switching the setting does not restore detail previously discarded at 256. Both resolutions retain the same display and print layout. Character exports and full backups keep the saved portrait pixels; 512 images generally take more storage.


## Compact magic lists and favorites

Overview and Magic show compact, expandable spell and ritual rows. Spells show Principle, Wellspring, Thread and Materials; rituals show Time to Conduct, Duration and Materials. Expand to read full descriptions or edit on Magic. Stars mark per-character favorites, which always appear first while all other entries remain visible. Character and list locks protect favorite changes. Favorites are saved with character JSON and full backups and follow the correct entry when another record is removed.

Spells sort alphabetically by default. **Type / Principle** orders Petty, Lesser and Greater spells; **Wellspring** groups by wellspring, with alphabetical names breaking ties. The selected order applies separately within the favorite and non-favorite groups. Rituals sort alphabetically within each group. Sort preferences are remembered in this browser and shared between Overview and Magic. Older saved favorites-only filters are ignored. Sorting only changes screen display: full-text printouts still include all spells before all rituals, retaining the existing grid and pagination.

## Removing a custom library

Select an unlocked custom library, unlock any individually locked entries, and choose **Remove Library**. The inline confirmation identifies its name and entry count. Confirm to remove the library, entries and metadata from this browser, or Cancel. Character copies and other libraries are preserved. Export Library first to keep a copy. Core remains the built-in default library. A pending removal is blocked if the target changes or becomes locked before confirmation.

Database schema 6 declares per-character magic favorites. Existing schemas 1–5 migrate without changing saved payloads; older readers reject schema 6 before writes so their earlier row-removal logic cannot misassign a favorite.

## GM Companion

The companion app is described in [GM-README.md](GM-README.md). Download its separate [GM Companion 1.2.0 release](https://github.com/Verencius/Zweihander-Reforged-Sheet-App/releases/tag/gm-v1.2.0). Character Forge remains a separate app.


## Schema 7 compatibility fix (1.6.1)

Character Forge now opens database schema 7 used by GM Companion, as well as legacy schemas 0–6. This fixes the schema-7/newer-than-supported-6 startup error without downgrading or clearing saved data. When replacing a local HTML file, close older app tabs and keep the same filename, folder and browser so browser storage remains available.

Existing characterId, revision and updatedAt metadata survives single-character import/export, full backups and reloads. Forge increments an existing source revision when player character content changes; unchanged saves and GM-only edits do not increment it. Legacy characters without source identity remain accepted. Unsupported future schemas still stop before writes.
