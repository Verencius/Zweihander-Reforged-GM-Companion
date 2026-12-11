// User-supplied Mental Afflictions; imported once. Later Library edits and removals are respected.
const BUNDLED_MENTAL_AFFLICTIONS = {
  "importId": "user-mental-afflictions-2026-12-03",
  "entries": [
    {
      "id": "core-mental-affliction-brain-itch",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Brain Itch",
        "category": "mental",
        "duration": "1D10+1",
        "description": "You suffer 1D10+1 Peril each time you succeed in a Skill Test."
      }
    },
    {
      "id": "core-mental-affliction-fits-of-cackling",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Fits of Cackling",
        "category": "mental",
        "duration": "1D10+1",
        "description": "Whenever an ally you can see fails a Test, you laugh uncontrollably and cannot speak or concentrate until the end of your next Turn."
      }
    },
    {
      "id": "core-mental-affliction-frustrated-screams",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Frustrated Screams",
        "category": "mental",
        "duration": "1D10+1",
        "description": "Every time you fail a Test, you scream in frustration and reveal your location to others."
      }
    },
    {
      "id": "core-mental-affliction-high-strung",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "High Strung",
        "category": "mental",
        "duration": "1D10+1",
        "description": "Every time you fail a Test, you suffer 1D10+1 Peril."
      }
    },
    {
      "id": "core-mental-affliction-muddled-mind",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Muddled Mind",
        "category": "mental",
        "duration": "1D10+1",
        "description": "You move one step down the Peril Condition Track each time you attempt an Intelligence-based Skill Test."
      }
    },
    {
      "id": "core-mental-affliction-nocturnal-fright",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Nocturnal Fright",
        "category": "mental",
        "duration": "1D10+1",
        "description": "You move one step down the Peril Condition Track every hour you’re outside at night."
      }
    },
    {
      "id": "core-mental-affliction-pressing-paranoia",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Pressing Paranoia",
        "category": "mental",
        "duration": "1D10+1",
        "description": "For every hour after sundown you aren’t sleeping, you must succeed in an Awareness Test or suffer 1D10+1 Peril."
      }
    },
    {
      "id": "core-mental-affliction-absent-mindedness",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Absent Mindedness",
        "category": "mental",
        "duration": "2D10+2",
        "description": "You cannot use Reactions in a fight."
      }
    },
    {
      "id": "core-mental-affliction-fawning-response",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Fawning Response",
        "category": "mental",
        "duration": "2D10+2",
        "description": "When a creature deals Damage to you, you waste 1 AP on your next Turn, pleading with them to be reasonable."
      }
    },
    {
      "id": "core-mental-affliction-fight-response",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Fight Response",
        "category": "mental",
        "duration": "2D10+2",
        "description": "You will not back down or run away from a fight."
      }
    },
    {
      "id": "core-mental-affliction-flight-response",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Flight Response",
        "category": "mental",
        "duration": "2D10+2",
        "description": "Whenever you suffer Damage, you Hustle backward to Close for 0 AP."
      }
    },
    {
      "id": "core-mental-affliction-freeze-response",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Freeze Response",
        "category": "mental",
        "duration": "2D10+2",
        "description": "When you suffer new Injuries and Afflictions, you cannot use Move Actions for 1 Round."
      }
    },
    {
      "id": "core-mental-affliction-restless-thoughts",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Restless Thoughts",
        "category": "mental",
        "duration": "2D10+2",
        "description": "When you fail Intelligence-based Skill Tests, you suffer 2D10+2 Peril."
      }
    },
    {
      "id": "core-mental-affliction-skin-crawling",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Skin Crawling",
        "category": "mental",
        "duration": "2D10+2",
        "description": "You refuse to wear armor. (do not count armor treat it as NONE when affliction is active)"
      }
    },
    {
      "id": "core-mental-affliction-frenzied-mind",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Frenzied Mind",
        "category": "mental",
        "duration": "3D10+3",
        "description": "When you fail to Damage a creature with weapons, re-roll to strike an ally instead."
      }
    },
    {
      "id": "core-mental-affliction-fugue-state",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Fugue State",
        "category": "mental",
        "duration": "3D10+3",
        "description": "You cannot do anything but sit and let your mind wander, left Helpless."
      }
    },
    {
      "id": "core-mental-affliction-ghastly-hallucinations",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Ghastly Hallucinations",
        "category": "mental",
        "duration": "3D10+3",
        "description": "You must use devilweed or another Poison to excess daily, or else you suffer from a lack of Sleep."
      }
    },
    {
      "id": "core-mental-affliction-mind-spike",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Mind Spike",
        "category": "mental",
        "duration": "3D10+3",
        "description": "You Flip to Fail Intelligence-based Skill Tests."
      }
    },
    {
      "id": "core-mental-affliction-seeing-red",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Seeing Red",
        "category": "mental",
        "duration": "3D10+3",
        "description": "Whenever you successfully deal Damage to a creature, move one step down the Peril Condition Track."
      }
    },
    {
      "id": "core-mental-affliction-shell-shocked",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Shell Shocked",
        "category": "mental",
        "duration": "3D10+3",
        "description": "You refuse to fight."
      }
    },
    {
      "id": "core-mental-affliction-thousand-yard-stare",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Thousand-yard Stare",
        "category": "mental",
        "duration": "3D10+3",
        "description": "You always go last on the Initiative Ladder. (initiative = 1 when the affliction is active)"
      }
    }
  ]
};
