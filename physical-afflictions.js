// User-supplied Physical Afflictions; imported once. Later Library edits and removals are respected.
const BUNDLED_PHYSICAL_AFFLICTIONS = {
  "importId": "user-physical-afflictions-2026-12-03",
  "entries": [
    {
      "id": "core-physical-affliction-blurry-vision",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Blurry Vision",
        "category": "physical",
        "duration": "1D10+1",
        "description": "You cannot use vision-based Skill Tests"
      }
    },
    {
      "id": "core-physical-affliction-gut-churn",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Gut Churn",
        "category": "physical",
        "duration": "1D10+1",
        "description": "Your Toughness-based Skill Tests are (Hard -20%)."
      }
    },
    {
      "id": "core-physical-affliction-hand-tremors",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Hand Tremors",
        "category": "physical",
        "duration": "1D10+1",
        "description": "Your Combat-based Skill Tests are (Hard -20%)."
      }
    },
    {
      "id": "core-physical-affliction-worn-down",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Worn Down",
        "category": "physical",
        "duration": "1D10+1",
        "description": "You are Stressed (Horror cannot be None)"
      }
    },
    {
      "id": "core-physical-affliction-panicked-breathing",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Panicked Breathing",
        "category": "physical",
        "duration": "1D10+1",
        "description": "Every time you move down the Damage Condition Track, you also move an equal number of steps down the Peril Condition Track."
      }
    },
    {
      "id": "core-physical-affliction-pins-needles",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Pins & Needles",
        "category": "physical",
        "duration": "1D10+1",
        "description": "Your Agility-based Skill Tests are (Hard -20%)."
      }
    },
    {
      "id": "core-physical-affliction-pounding-headache",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Pounding Headache",
        "category": "physical",
        "duration": "1D10+1",
        "description": "Your Perception-based Skill Tests are (Hard -20%)."
      }
    },
    {
      "id": "core-physical-affliction-addiction-susceptibility",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Addiction Susceptibility",
        "category": "physical",
        "duration": "2D10+2",
        "description": "You temporarily gain a Tragic Flaw related to some vice, such as alcohol or gambling."
      }
    },
    {
      "id": "core-physical-affliction-broken-heart-syndrome",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Broken Heart Syndrome",
        "category": "physical",
        "duration": "2D10+2",
        "description": "Any time you move down the Peril Condition Track, roll 1D100. On a result of \"98 to 100\", you move to Exhausted!."
      }
    },
    {
      "id": "core-physical-affliction-chronic-lethargy",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Chronic Lethargy",
        "category": "physical",
        "duration": "2D10+2",
        "description": "You only receive 2 AP on your Turn in a fight scene."
      }
    },
    {
      "id": "core-physical-affliction-chronic-migraines",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Chronic Migraines",
        "category": "physical",
        "duration": "2D10+2",
        "description": "You Flip To Fail Intelligence-based Skill Tests."
      }
    },
    {
      "id": "core-physical-affliction-chronic-pain",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Chronic Pain",
        "category": "physical",
        "duration": "2D10+2",
        "description": "You move one step down the Peril Condition Track at the start of each day"
      }
    },
    {
      "id": "core-physical-affliction-creepy-crawlies",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Creepy Crawlies",
        "category": "physical",
        "duration": "2D10+2",
        "description": "You are Frightened. (Horror cannot be None AND Stressed cannot be selected)"
      }
    },
    {
      "id": "core-physical-affliction-disease-susceptibility",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Disease Susceptibility",
        "category": "physical",
        "duration": "2D10+2",
        "description": "You Flip To Fail to resist Disease."
      }
    },
    {
      "id": "core-physical-affliction-brutal-insomnia",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Brutal Insomnia",
        "category": "physical",
        "duration": "3D10+3",
        "description": "Whenever you try to sleep, roll a Resolve Test. Upon failure, you cannot fall asleep for 1 day."
      }
    },
    {
      "id": "core-physical-affliction-coordination-collapse",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Coordination Collapse",
        "category": "physical",
        "duration": "3D10+3",
        "description": "You Flip To Fail Agility-based Skill Tests."
      }
    },
    {
      "id": "core-physical-affliction-needful-things",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Needful Things",
        "category": "physical",
        "duration": "3D10+3",
        "description": "You must use devilweed or another Poison to excess every day or suffer from Starvation."
      }
    },
    {
      "id": "core-physical-affliction-protracted-healing",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Protracted Healing",
        "category": "physical",
        "duration": "3D10+3",
        "description": "You move one less step up the Damage & Peril Condition Tracks for all healing."
      }
    },
    {
      "id": "core-physical-affliction-sporadic-seizures",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Sporadic Seizures",
        "category": "physical",
        "duration": "3D10+3",
        "description": "Each time you move a step down the Peril Condition Track, roll 1D6. On face \"6\", you are unable to move or speak for 1 hour."
      }
    },
    {
      "id": "core-physical-affliction-stomach-ulcers",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Stomach Ulcers",
        "category": "physical",
        "duration": "3D10+3",
        "description": "Whenever you use Medicine or are affected by a Poison, move three steps down the Peril Condition Track."
      }
    },
    {
      "id": "core-physical-affliction-unnatural-cravings",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Unnatural Cravings",
        "category": "physical",
        "duration": "3D10+3",
        "description": "You must drink laudanum every day, or else you suffer from Starvation."
      }
    }
  ]
};
