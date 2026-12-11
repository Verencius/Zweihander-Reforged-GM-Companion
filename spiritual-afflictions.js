// User-supplied Spiritual Afflictions; imported once. The roll-table prefix 90 to 93 is not part of Weight of the Void’s name.
const BUNDLED_SPIRITUAL_AFFLICTIONS = {
  "importId": "user-spiritual-afflictions-2026-12-04",
  "entries": [
    {
      "id": "core-spiritual-affliction-corruptive-whispers",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Corruptive Whispers",
        "category": "spiritual",
        "duration": "1D10+1",
        "description": "Whenever you gain Corruption, gain 1 more point."
      }
    },
    {
      "id": "core-spiritual-affliction-daylight-nightmares",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Daylight Nightmares",
        "category": "spiritual",
        "duration": "1D10+1",
        "description": "You move one step down the Peril Condition Track every hour you’re outside during the day."
      }
    },
    {
      "id": "core-spiritual-affliction-desecrated-tongue",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Desecrated Tongue",
        "category": "spiritual",
        "duration": "1D10+1",
        "description": "You may speak in tongues of an unknown Beyonder. After the Affliction ends, you remember none of the language, but the Beyonder's true name is seared into your brain."
      }
    },
    {
      "id": "core-spiritual-affliction-maligned-wytchsight",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Maligned Wytchsight",
        "category": "spiritual",
        "duration": "1D10+1",
        "description": "Creatures who gaze at you with Wytchsight see a black, fully corrupted aura."
      }
    },
    {
      "id": "core-spiritual-affliction-pronounced-malignancies",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Pronounced Malignancies",
        "category": "spiritual",
        "duration": "1D10+1",
        "description": "Any Malignancies you have or receive are completely visible to anyone around you."
      }
    },
    {
      "id": "core-spiritual-affliction-twisted-vision",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Twisted Vision",
        "category": "spiritual",
        "duration": "1D10+1",
        "description": "You cannot see during daylight hours."
      }
    },
    {
      "id": "core-spiritual-affliction-wrack-of-ruin",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Wrack of Ruin",
        "category": "spiritual",
        "duration": "1D10+1",
        "description": "Reduce your Damage Threshold by -1."
      }
    },
    {
      "id": "core-spiritual-affliction-communicable-blight",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Communicable Blight",
        "category": "spiritual",
        "duration": "2D10+2",
        "description": "Whenever you suffer a Malignancy, another survivor also gains one."
      }
    },
    {
      "id": "core-spiritual-affliction-infernal-call",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Infernal Call",
        "category": "spiritual",
        "duration": "2D10+2",
        "description": "You Flip to Fail Toughness Tests to resist Corruption. In addition, whenever you gain it, you suffer twice the amount."
      }
    },
    {
      "id": "core-spiritual-affliction-misfortune-s-toll",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Misfortune's Toll",
        "category": "spiritual",
        "duration": "2D10+2",
        "description": "It costs you 2 Fortune Coins instead of one to use them."
      }
    },
    {
      "id": "core-spiritual-affliction-noxious-soul",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Noxious Soul",
        "category": "spiritual",
        "duration": "2D10+2",
        "description": "Allies who can see you Flip to Fail Toughness Tests to resist Corruption. In addition, whenever they gain it, they suffer twice the amount."
      }
    },
    {
      "id": "core-spiritual-affliction-spiritual-blindness",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Spiritual Blindness",
        "category": "spiritual",
        "duration": "2D10+2",
        "description": "Whenever you roll an Occultism Test to cast magic, roll 1D6. If it lands on face \"6\", the spell fails."
      }
    },
    {
      "id": "core-spiritual-affliction-umbral-cloud",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Umbral Cloud",
        "category": "spiritual",
        "duration": "2D10+2",
        "description": "A tumultuous and corruptive cloud is ever present around you for those peering with Wytchsight. You awaken each day suffering 2D10+2 Peril."
      }
    },
    {
      "id": "core-spiritual-affliction-withering-willpower",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Withering Willpower",
        "category": "spiritual",
        "duration": "2D10+2",
        "description": "At the start of each day, roll a Resolve Test. If you fail, move two steps down the Peril Condition Track. If you Critically Fail, permanently reduce your Willpower by -2%."
      }
    },
    {
      "id": "core-spiritual-affliction-demonic-corruption",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Demonic Corruption",
        "category": "spiritual",
        "duration": "3D10+3",
        "description": "You are marked with a black spot on your body. Each time you gain Corruption, it spreads. You will be seen as a creature from beyond the Vault of Night for those who are sensitive to it."
      }
    },
    {
      "id": "core-spiritual-affliction-demonic-lure",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Demonic Lure",
        "category": "spiritual",
        "duration": "3D10+3",
        "description": "The GM will secretly roll 1D6 at the start of each day. If it ever lands on face \"6\", you will inevitably face a Lower Demon before the duration ends."
      }
    },
    {
      "id": "core-spiritual-affliction-horrific-visions",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Horrific Visions",
        "category": "spiritual",
        "duration": "3D10+3",
        "description": "You Flip To Fail Skill Tests when encountering a situation like the one that provoked this Affliction."
      }
    },
    {
      "id": "core-spiritual-affliction-malevolent-influence",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Malevolent Influence",
        "category": "spiritual",
        "duration": "3D10+3",
        "description": "You cannot add your [BB] to Damage Thresholds. (adjust thresholds when affliction is active)"
      }
    },
    {
      "id": "core-spiritual-affliction-puppeteered-spirit",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Puppeteered Spirit",
        "category": "spiritual",
        "duration": "3D10+3",
        "description": "Your mind is steered by a distant, malevolent entity. Role-play only your Tragic Flaw (but gain RP as if you invoked both your Inner Strength and Tragic Flaw)."
      }
    },
    {
      "id": "core-spiritual-affliction-spectral-possession",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Spectral Possession",
        "category": "spiritual",
        "duration": "3D10+3",
        "description": "You are possessed by a dark spirit. At times of your GM's choosing, you must roll an Occultism Test or lose control of your body for the next minute."
      }
    },
    {
      "id": "core-spiritual-affliction-weight-of-the-void",
      "kind": "affliction",
      "library": "Core",
      "locked": true,
      "values": {
        "name": "Weight of the Void",
        "category": "spiritual",
        "duration": "3D10+3",
        "description": "You are Terrified. (Horror cannot be None, Stressed, Frightened)"
      }
    }
  ]
};
