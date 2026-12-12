Bestiary combat artwork
======================

Original illustrations generated with the built-in image_gen tool, using each creature's name and catalog description. Style: dark ink and wash on parchment. Mob-tagged entries show combat groups; other entries show one combatant in a combat stance. The Barrel-bellied Orc is a huge quadrupedal wild boar, as requested.

- `originals/`: full-size illustrations; the manifest selects the current combat or mob version.
- `portraits/*.jpg`: resized 256 × 256 JPEG copies used by the app.
- `combat-prompts.json`: complete prompt set and source descriptions.
- `manifest.json`: creature IDs and selected asset paths.
- `contact-sheet.jpg`: overview of the selected artwork.
- `gallery.html`: browsable gallery linking to full-size originals.

Source ZIPs include the compact portraits and prompt metadata. Full-size originals and review galleries are retained in the development workspace separately.

Earlier explorations and the five original single-creature Mob portraits are retained alongside the selected artwork. The five `*-mob.png` images replace those single-creature portraits in the app. Existing custom images and deliberately removed portraits are preserved during the update.

Run `./prepare-bestiary-art.ps1 -RequireComplete` to resize the selected originals, then `node build-bestiary-art.cjs` to build the embedded portrait bundle. Run `python package_gm.py` to rebuild the standalone HTML.

The app installs bundled portraits once for existing Bestiary creature entries with no image. Existing custom portraits are preserved. Removing or replacing an installed portrait in GM Codex is respected on subsequent app launches. Creature statistics are unchanged.
