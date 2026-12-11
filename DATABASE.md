# Zweihander Reforged database contract

Character Forge and the future Zweihander Reforged GM Companion can exchange data using this contract. This release adds format versioning; it does not yet connect the apps or synchronize their browser storage.

## Independent versions

- **App version:** the Character Forge release, currently 1.6.0.
- **Database schema:** integer `6`. This governs data compatibility and migrations, independently of app releases.
- **Bundled catalog version:** `2026.12.04.4`. This identifies the seed catalog packaged with the writing app, not an exact checksum or revision of a user's edited libraries. A different catalog version does not make an otherwise supported schema incompatible.

Saved database metadata and exported JSON contain:

```json
{
  "database": {
    "id": "zweihander-reforged",
    "schemaVersion": 7,
    "catalogVersion": "2026.12.04.4"
  }
}
```

The identifier is shared and does not change between Character Forge and GM Companion. A companion reader should check it and `schemaVersion` before changing any data. Extra metadata properties are reserved for compatible extensions.

## Export envelopes

Existing envelope names and their `version: 1` remain unchanged, so older Character Forge readers can still read known fields:

| Format | Payload |
| --- | --- |
| `zweihander-forge` | One character in `values`, with `locked` and optional campaign name |
| `zweihander-forge-library` | Shared reference `entries`, named `libraries`, and `libraryLocks` |
| `zweihander-forge-backup` | Characters, campaigns, reference Library entries, names, locks, and active character ID |

Each new export also includes `database`. The envelope version and database schema are separate: changing one envelope does not automatically require changing all of them.

The machine-readable Library contract is [database-schema.json](database-schema.json). Its `$defs.databaseMetadata` also describes the metadata used in character exports and full backups. Generate it after changing reference fields:

```sh
node generate-database-schema.cjs
```

Library entries preserve `id`, `kind`, `library`, `locked`, and the string-valued `values` object. Supported kinds are `spell`, `ritual`, `talent`, `profession`, `affliction`, and `injury`. Talents use `ancestral`, `professional`, or `general`; blank legacy categories remain readable. Profession talent references use the referenced talent's entry ID. Names alone are not identifiers: custom libraries and variants can contain similarly named entries. Importers must preserve or consistently remap IDs and references, never overwrite a match merely because its name is similar, and enforce library/entry locks.

Ritual Library values include optional `conditions`, displayed after `material`. Character copies store it as `ritual_conditions_1` through `ritual_conditions_10`. Missing conditions in older entries remain blank. The field is optional; legacy entries without it remain readable under schema 2.

Character spell additions reject names already present on that character, ignoring case, repeated whitespace and curly/straight apostrophes. This applies to Library actions, the Magic picker and manual name edits. Library spell drafts also reject same-name entries within their named library; separate libraries may contain their own versions. Existing character records are not silently deleted.

Character spell and ritual lists are unbounded. The existing flat fields `magic_<field>_<index>` and `ritual_<field>_<index>` continue beyond the original 20 and 10 template slots; positive indices start at 1. `spells_count` and `rituals_count` retain manual blank entries. Optional booleans `spells_locked` and `rituals_locked` protect each list independently and travel with character exports and full backups. Missing lock fields mean unlocked. Older fields remain readable without renaming or truncation. Ritual conditions likewise continue as `ritual_conditions_<index>` beyond entry 10.

On startup, existing Addle-Coved, Shadow Slip and Imposter spell records are copied with their saved text into **Core**. Identical spell entries already in any library are reused, and character data is untouched. `zweihander-forge-character-spells-import-v1` records the names already processed on this device so later Library edits and deletions are respected. This copies saved records; it does not supply or reconstruct missing spell descriptions.

The former **Character spells** library is merged into Core once, tracked by `zweihander-forge-character-spells-core-merge-v1`. Moved records retain their IDs and full values. Identical Core records are reused, references to consolidated IDs are remapped, and differing versions remain separate. Source library protection becomes individual entry locks; Core retains its own lock, authorship and catalog version. The empty source library and its metadata are removed. This requested migration can merge protected libraries without unlocking them. A later deliberately created library with the old name is not repeatedly merged.

Library exports also carry optional `libraryMetadata`, an array of `{name, author, version, updatedAt}` records for the exported libraries. Full backups use `referenceLibraryMetadata` for the same records. The name matches a named library, case-insensitively. These fields are optional under schema 2; older backups without metadata are accepted.

Core is authored by **Zweihander Reforged** and its version is the bundled catalog version. Its initial timestamp is the catalog release date. Custom library authors and versions are user-defined. `updatedAt` is a UTC ISO 8601 timestamp for creation, content changes or metadata edits; a date-only value represents a bundled release date. Empty strings mean not recorded, including unknown dates in legacy custom libraries. Character edits and lock changes do not update a library timestamp. Editing Core contents updates its timestamp while retaining the bundled catalog version.

Backup merging fills missing metadata from the incoming backup while preserving existing populated custom-library details. Core authorship and version always follow the bundled catalog. Metadata cannot be edited while a library is locked.

## Migration and rejection

Missing database metadata means legacy schema `0`. The `0 → 1` migration adds metadata without changing character fields, portraits, campaign assignments, Library IDs, descriptions, or lock flags. The `1 → 2` migration retains those fields while declaring the extended Library contract, including ritual conditions, library metadata and the spell Distance value `NearFar` (displayed as Near/Far). Schema 1 saves and exports migrate automatically. Earlier apps that support only schema 1 reject schema 2 data before their catalog initializers or storage writes can discard unsupported fields. Original bare character objects and World Anvil `variables` objects remain accepted. Existing conflict-safe backup merging still applies after migration.

Malformed metadata, another database identifier, or a schema newer than the reader supports is rejected before import mutates saved data. When local storage declares an unsupported schema, startup stops before catalog migrations or storage writes. Persist also rechecks the local version before writing. A future schema increment must add an explicit migration step rather than silently treating unknown data as the current format.

## Browser storage

`zweihander-reforged-database-version` stores the metadata object. Existing `zweihander-forge-*` storage keys and payloads are retained for compatibility. Storage-key suffixes are historical names and are not the database schema version. Display preferences remain app-specific.

`zweihander-forge-active-character-id` stores Character Forge's last selected character ID as an app-specific preference. Startup restores it when the character exists, otherwise selecting the first saved character or creating a blank character if none remain. It does not change the shared schema or character payloads; full backups retain their existing `activeCharacterId` field.

`zweihander-forge-library-metadata-v1` stores the loaded libraries' metadata array independently of the existing library names and entries.

`zweihander-forge-loaded-libraries-expanded` stores the Loaded libraries panel’s expanded/collapsed state as an app-specific preference, preserved across rerenders and browser refresh.

Browser storage is origin-scoped; standalone `file:` pages must not assume that another file can read the same storage. A future shared storage service or explicit import/export integration is required for live sharing. The schema contract provides a common exchange format, not a concurrency or synchronization protocol.

## Bundled Core Rulebook spells

`spell-cards.js` contains all 248 spell entries from the user-supplied `ZWEIHANDER_RPG_Reforged_Edition_CoreRulebook_v1_2_pdf.pdf`, PDF pages 308–369 (printed pages 303–364). This source supersedes the v1.0 spell cards and includes Addle-Coved. Source metadata records the PDF SHA-256, page range, page for each spell, version 1.2, and the approved Lay On Hands Distance override to Close, which the Core book also omits. Rule wording and punctuation are retained; repeated whitespace, PDF font-spacing artifacts and wrapped lexical hyphens are normalized. UI enum values preserve their original display labels.

The one-time import `core-rulebook-v1-2-spells-2026-12-03` adds missing spells to Core and replaces existing same-name Core spell values with the authoritative rulebook values. Same-name Core duplicates are consolidated, preserving the first ID and any individual lock. Custom libraries and character spell copies are not overwritten. New official entries are locked. This explicitly requested authoritative migration works without unlocking Core; normal edit guards still apply afterward. Later deliberate edits and removals are respected through the existing catalog-import marker storage.

`import_spell_cards.py <source.pdf>` regenerates the source catalog with optional development dependency `pypdf`. The audited `spell-name-normalization.json` repairs title spacing without changing letters and is recorded by checksum in the catalog. These files are not required to run Forge or rebuild the extracted catalog into the standalone app.

## Schema 3: Library conditions

The `2 → 3` migration preserves existing payloads and declares two additional Library entry kinds: `affliction` and `injury`. Each uses string fields `name`, `category`, `duration` and `description`. Affliction categories are `physical`, `mental` and `spiritual`; Injury categories are `blunt`, `cut` and `fire`. Blank category is permitted for imported entries. Names are limited to 120 characters, formulas to 80, descriptions to 1600, matching tracker storage. Duration accepts a positive integer or `NdS ± modifier` dice expression whose entire range fits 1–39 days. Expressions are parsed; arbitrary code is never evaluated.

The existing serialized `condition_trackers` character value remains an array of tracker objects. Trackers copied from Library add optional hidden string fields `category` and `durationFormula`; numeric `duration` remains the chosen or rolled number of days. Original tracker objects without those fields remain valid. These descriptors survive editing, character JSON and backups but are omitted from Overview, tracker note printing and character sheets. Changing a tracker’s type drops a category that is invalid for its new type.

The app-specific preference `zweihander-forge-random-condition-duration` controls rolling on Library additions, defaulting to false. Off opens the Condition Trackers Library form with an inline Duration (days) field accepting 1–39 days, prefilled with the formula’s maximum. Add to Character confirms the addition; Cancel does not add or save a tracker. No browser prompt is used. Pending form state is scoped to the current character and is not included in exports. On rolls each die independently once, adds the modifier, and saves the result. Refresh, settings changes and rendering do not reroll existing trackers. The setting is independent of character locks; all character additions and edits still respect locks.

Apps supporting only schema 2 reject schema 3 metadata before their Library validation or startup writes can discard the new entry kinds. Schema 3 introduced these entry kinds; schema 4 extends Injury duration handling as described below.

## Bundled Physical Afflictions

`physical-afflictions.js` supplies 21 locked Core `affliction` entries tagged `physical`, with the user-provided effects and Duration formulas. The one-time marker `user-physical-afflictions-2026-12-03` shares the catalog import marker store. Same-name Physical Core records retain IDs, populated values and individual locks; missing category or description values are filled. Other libraries and unrelated ID collisions are preserved. New entries are locked. Later deliberate Library edits and removals are respected.

Rules are derived from active Physical Affliction tracker names, with case and punctuation normalization. Completed trackers (`elapsed >= duration`) do not apply, and duplicate active names apply once. Numeric modifiers and non-numeric skill warning metadata are calculated without changing character base attributes or source formulas. Horror restrictions normalize the selected stage to its allowed minimum and block invalid controls; ending an Affliction permits recovery without automatically clearing a worse selected Horror stage. This content update changes the bundled catalog version, not the database schema.

## Bundled Mental Afflictions

`mental-afflictions.js` supplies 21 locked Core `affliction` entries tagged `mental`, with the user-provided effects and Duration formulas. Its marker is `user-mental-afflictions-2026-12-03`. Physical and Mental imports share `initializeBundledConditions`, with category-specific matching, collision-safe IDs, missing-field filling and preservation of existing populated values, locks, custom libraries and one-time import markers. No shared schema change is needed; the catalog version changes for the new entries.

Active Mental rules are derived from normalized tracker names and the hidden category. Completed trackers, Injury trackers and trackers tagged with another category do not apply. Duplicate names apply once. Skin Crawling produces an ignored `armorState` used for calculations and sheet display; stored armor fields are never overwritten. Thousand-yard Stare adds a final override part so Initiative equals 1 regardless of prior modifiers. Warning metadata travels through the actual weapon attack skill, with weapon-specific warnings retained for attack substitutions. These derived fields are not added to exported character values; character JSON and backups retain the original trackers and equipment.

## Bundled Spiritual Afflictions

`spiritual-afflictions.js` supplies 21 locked Core `affliction` entries tagged `spiritual`. Its one-time marker is `user-spiritual-afflictions-2026-12-04`; it uses the same category-aware importer as Physical and Mental entries. The dice-table range “90 to 93” is not included in Weight of the Void’s name. These are content and calculation changes within schema 3.

Active Spiritual tracker names derive the Wrack of Ruin Damage Threshold modifier, Malevolent Influence’s exclusion of Brawn Bonus from Damage Thresholds, and Weight of the Void’s Terrified minimum. Valid Fellowship alternatives, armor and unrelated threshold sources remain available. Neither source attributes nor equipment fields are overwritten. Ending the effect restores ordinary threshold calculations and permits Horror recovery. Conditional skill warning metadata is derived and is not stored in character values; casting/resistance-only flags are excluded from substituted weapon attacks. Corruption amounts and permanent attributes are not automatically changed by narrative outcome rules. Tracker category, name, duration and description continue to travel through existing exports and backups.

## Bundled Blunt Injuries

`blunt-injuries.js` supplies 21 locked Core `injury` entries tagged `blunt`. Its marker is `user-blunt-injuries-2026-12-04`. `initializeBundledConditions` accepts kind and category explicitly, preserving the existing Affliction imports and giving Injuries the same one-time, collision-safe behavior. This is a catalog update within schema 3.

Active Blunt Injuries use the existing tracker type/category, normalized name and elapsed/duration fields. Duplicate names apply once. Primary penalties are derived score parts, so the saved base attributes remain intact. Test-rank suppression derives `effectiveRank` and `rankIgnoredBy` while retaining the purchased `rank`; those are calculation results rather than new character fields. Soldier’s Heart uses final Fellowship Bonus to reduce D-mode weapon formulas without modifying stored damage expressions. Conditional Load and skill warnings are derived display metadata. Numeric Injury calculations remain active in normal sheet and print calculations; warning markers follow Export current state. Exports and backups continue to preserve only the original character fields and tracker metadata, not these derived results.


## Schema 4: immediate Injury results and Cut/Fire catalogs

The explicit `3 → 4` migration preserves existing character and Library payloads, IDs, hidden tracker metadata and locks. An Injury Library entry can now use case-insensitive `NONE` in its string `duration`. Afflictions still require a duration expression whose entire range fits 1–39 days. Schema 3 readers reject schema 4 metadata before writes, preventing their older duration validation from discarding a Library containing NONE. Timed tracker storage remains unchanged.

A NONE-duration Injury is an immediate result. Adding it displays its effect without rolling or requesting days, saving a tracker, erasing other Injuries or giving Wrestling Style (Sadistic) an Injury bonus. It can resolve even when all 100 tracker slots are occupied, but character locks still block the action. Legacy trackers named Martyr’s Mercy or carrying `durationFormula: "NONE"` are excluded from active Injury calculations.

`cut-injuries.js` and `fire-injuries.js` each supply 22 locked Core entries, with markers `user-cut-injuries-2026-12-04` and `user-fire-injuries-2026-12-04`. Exact repeated Fire Martyr’s Mercy rows are consolidated. The two Fire Partial Blindness entries keep their original names and different descriptions, durations and IDs. Library summaries and picker labels show the original formula for same-name duration variants; the one-time seeder matches those variants by category, normalized name and formula. Existing populated values and individual locks are retained; later deliberate edits or removals are respected.

Active same-name rules are category-aware: Cut Internal Bleeding subtracts 30 from Agility, Blunt subtracts 20 from Combat. An untagged legacy Internal Bleeding is treated as Cut when its description identifies Agility or −30%; otherwise it keeps the historical Blunt interpretation. Other Cut primary penalties are derived −30 score parts. Both primary scores and dependent bonuses recalculate without changing source fields. Fire Partial Blindness severity follows its preserved `durationFormula` or Flip to Fail description, rather than the rolled/entered number of days. Duplicate rules apply once per variant.

Cut and Fire conditional warning metadata follows the affected skill, with context in its tooltip. Skewered Shoulder adds a Load warning for any weapon with a non-placeholder Load value; Broken Fingers remains Ranged-only. Multiple Load restrictions share one marker. Casting-only rules are excluded from substituted weapon attacks. These derived warnings and numeric penalties are not serialized into the source character. AP costs and limits, triggered Peril and daily effects remain instructions rather than a simulated fight engine.


## Schema 5: 39-day trackers

The explicit `4 → 5` migration preserves saved payloads, character IDs, Library entries and locks. Injury and Affliction trackers now accept 1–39 days, including manual durations, Library day counts and dice formulas whose entire range fits those bounds. Progress clamps to the chosen duration. Completing day 39 ends the active effect just as completing shorter trackers does. Printed notes include all 39 boxes; existing durations are not extended or rerolled. Older apps reject schema 5 metadata before they can truncate the longer durations or reject their Library formulas. The bundled catalog content and its version are unchanged.


## Portrait upload preference

`zweihander-forge-portrait-resolution` is an app-specific browser preference: `256` (default) or `512`. It controls the PNG dimensions of future center-cropped portrait uploads, not existing images or display/print layout. Changing it does not rewrite a character’s saved portrait. Character JSON and full backups continue storing the same data-URL `portrait` string, retaining its pixels. The preference is not exported and does not change the shared schema.


## Magic favorites and view preferences

Optional boolean character fields `magic_favorite_<index>` and `ritual_favorite_<index>` mark a saved spell or ritual as a favorite. Missing or false means not favorited. These fields use the existing flat character extension format and travel in character JSON and full backups. They move with their record when a preceding entry is removed; screen sorting never reindexes saved fields. They do not add fields to shared Library entries. Schema 6 declares this record metadata, with an explicit 5 → 6 migration preserving existing payloads. Older readers reject schema 6 before writes, preventing their earlier row-removal logic from attaching a favorite to a different record.

`zweihander-forge-magic-view-v1` is an app-specific browser preference containing separate `spell` and `ritual` objects with `sort`. Spell sort values are `name`, `principle` and `wellspring`; rituals use `name`. Favorites are always grouped first, with the selected sort applied inside each group. All entries remain visible; legacy `favoritesOnly` values are ignored. Defaults are alphabetical. Invalid stored settings fall back to defaults. These preferences affect only screen lists, not printed magic contents/order, and are not exported. Expansion state is transient and scoped to character/kind/slot.

Removing an unlocked custom library requires an inline confirmation and rechecks the target contents and locks. Individually locked entries block removal; Core cannot be removed because it is the built-in default. Successful removal drops the selected entries, name and metadata while preserving character copies and other libraries. Cross-library profession templates retain their saved talent descriptions and references; a missing referenced entry does not silently resolve to a different same-name talent. Export or restore remains the existing explicit backup workflow.

## Shared schema 7 compatibility

Character Forge 1.6.1 and GM Companion accept shared schema 7. The GM build preflights source metadata via gm-identity.js. See GM-README.md for its import policy. Characters retain the Forge fields characterId/revision/updatedAt at the top level and a raw forgeSource snapshot of values/locked/campaign. Their receiving-app id remains local and is the key used by GM notes, session/scene attendance and initiative. All three source identity fields must be supplied together. Missing identity metadata denotes a legacy record, never an invitation to match by name.

Forge source revisions and timestamps are retained verbatim apart from UTC millisecond normalization; GM-only changes never increment them. Higher revisions update player values; identical repeats are no-ops; older revisions are skipped; equal revisions with different content require inline review. Duplicate identities are ambiguous and cannot silently choose a target. GM backups preserve all fields; source exports use the retained source lock and campaign rather than GM-local assignment/lock changes.

Both entry points enable migration 6 → 7 without rewriting saved character values on load. Character Forge retains optional characterId/revision/updatedAt fields in single exports and restored character records. Player content edits advance existing source revisions and timestamps; unchanged saves do not. Legacy records without identity remain accepted. The Library machine schema now declares version 7; it describes Library exports, not complete GM snapshots. Unsupported future database versions and malformed source metadata are rejected before catalog or storage writes.
