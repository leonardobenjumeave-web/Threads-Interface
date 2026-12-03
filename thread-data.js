/*
 * Covens of Umbra, through 3.30.0e.
 * Breakpoints and roll floors: GGG 3.30.0c. Effect descriptions paraphrase the
 * published client tooltips and later patch notes. Missing thresholds are not inferred.
 */
const THRESHOLDS = [3, 6, 8];

const SOURCES = {
  client: "https://poepage.com/poe1/guides/update-3-30/#guide-article-content-update-330-rework-incursion",
  launch: "https://poedb.tw/us/Version_3.30.0",
  gates: "https://poedb.tw/us/Version_3.30.0B",
  breakpoints: "https://poedb.tw/us/Version_3.30.0C",
  patchD: "https://poedb.tw/us/Version_3.30.0D",
  patchE: "https://poedb.tw/us/Version_3.30.0E",
  atlas: "https://poedb.tw/us/Atlas_passive_skill#UnwaveringVision",
  effects: "https://poe2source.com/poe1/threads/"
};

const effect = (title, detail, requirements = {}) => ({ title, detail, ...requirements });

const THREADS = {
  breach: {
    name: "Breach", color: "#c2a3fc", glyph: "✧",
    bonuses: ["20% increased Magic Breach monsters", "40% increased Magic Breach monsters", "60% increased Magic Breach monsters"],
    effects: [
      effect("Extra Unstable Breach", "Adds an Unstable Breach to the map.", { repeat: 3 }),
      effect("Duplicated Breach rares", "Duplicates rares in the final Hive wave or when an Unstable Breach stabilizes."),
      effect("Extra Wombgift from rare monsters", "Rare Breach monsters each drop an extra Wombgift. This rolls less often since 3.30.0d."),
      effect("Extra Genesis Tree sapling", "An extra sapling grants Hiveblood."),
      effect("Unstable Breach boss", "Vruun can spawn after the stabilization rares have been killed."),
      effect("Hive Fortress", "Breach Hives lead to a Hive Fortress."),
      effect("Additional Breach Coffers", "Adds coffers to Hive and Fortress encounters."),
      effect("Empowered Ailith", "Ailith's encounter skills are empowered."),
      effect("Extra rare monster modifier", "Rare Breach monsters gain an additional Breach modifier.", { tier: 6, threads: 2 })
    ]
  },
  abyss: {
    name: "Abyss", color: "#b6cc7e", glyph: "❖",
    bonuses: ["1 extra Abyss pit", "2 extra Abyss pits", "3 extra Abyss pits"],
    effects: [
      effect("Extra Abyssal pits", "Adds pits on top of the fixed breakpoint bonus.", { repeat: 2 }),
      effect("Pit rares spawn in pairs", "Doubles the rares spawned by affected pits."),
      effect("Bone Hoarder mortars", "Pits fire mortars that spawn Bone Hoarders."),
      effect("Abyssal Consort", "A pit spawns an Abyssal Consort. Consorts cannot spawn from a single Abyss Thread.", { threads: 2 }),
      effect("Extra modifier on pit rares", "Rare monsters created by pits gain an extra Abyssal modifier.", { tier: 13, threads: 2 }),
      effect("Extra modifier on Abyss rares", "Rare Abyssal monsters gain an additional Abyssal modifier. Added in 3.30.0d.")
    ]
  },
  legion: {
    name: "Legion", color: "#efbf7c", glyph: "⚑",
    bonuses: ["1 extra Legion encounter", "2 extra Legion encounters", "3 extra Legion encounters"],
    effects: [
      effect("Extra Legion encounters", "Adds encounters on top of the fixed breakpoint bonus.", { repeat: 3 }),
      effect("Both armies have generals", "Each side of the encounter fields a general."),
      effect("All chests are War Hoards", "Replaces Legion chests with War Hoards."),
      effect("Crystalline battlefield", "High-ranking soldiers shatter nearby crystals on death, dropping items."),
      effect("Promoted soldiers", "Lower-rank soldiers are upgraded to higher ranks."),
      effect("High ranks near the Monolith", "Places higher-ranked soldiers near the center."),
      effect("Repeatable stasis", "Soldiers can be freed multiple times, gaining difficulty and reward each time.")
    ]
  },
  bestiary: {
    name: "Bestiary", color: "#ffa798", glyph: "✷",
    bonuses: ["2 extra Red Beasts", "3 extra Red Beasts", "4 extra Red Beasts"],
    effects: [
      effect("Extra Red Beasts", "Adds Red Beasts to the map.", { repeat: 2 }),
      effect("Red Beast invasion", "A large number of Red Beasts invade the area."),
      effect("The Black Mórrigan", "Adds the Black Mórrigan to the area.", { tier: 14 }),
      effect("Sacred Fauna", "Adds Red Beasts that are Sacred Fauna.", { tier: 14 }),
      effect("Wisp-empowered beasts", "Wildwood Wisps of all types empower Yellow and Red Beasts.", { tier: 13, threads: 2 }),
      effect("Explosions near Einhar", "Enemies near Einhar deal physical damage to nearby enemies when they die."),
      effect("Nameless Beasts", "Yellow Beasts are replaced by Nameless Beasts."),
      effect("Extra Red Beast modifier", "Red Beasts gain another Bestiary modifier.", { repeat: 2 })
    ]
  },
  betrayal: {
    name: "Betrayal", color: "#9ec4ab", glyph: "✣",
    bonuses: ["30% increased reinforcement chance", "60% increased reinforcement chance", "90% increased reinforcement chance"],
    effects: [
      effect("Catarina joins", "Catarina accompanies a Syndicate encounter.", { tier: 13, threads: 2 }),
      effect("Buffs from downed members", "Dealing with downed members grants buffs to players and mercenaries."),
      effect("Catarina's corpse sculpture", "The sculpture appears somewhere in the map."),
      effect("Extra Syndicate monster modifier", "Syndicate members gain an extra rare-monster modifier.", { tier: 13, threads: 2, repeat: 2 }),
      effect("Fractured veiled modifiers", "Veiled drops have their veiled modifier fractured."),
      effect("Safehouse containers", "Adds clusters of Syndicate safehouse barrels and chests."),
      effect("Rare bodyguards", "Syndicate targets who aren't reinforcements have two extra rare bodyguards.", { repeat: 2 })
    ]
  },
  blight: {
    name: "Blight", color: "#f2aecd", glyph: "❋",
    bonuses: ["+40% Surpassing Chance for Magic lanes", "+80% Surpassing Chance for Magic lanes", "+120% Surpassing Chance for Magic lanes"],
    unconfirmed: 1,
    effects: [
      effect("Friendly Pustules", "The pump and towers spawn Pustules that provide auras."),
      effect("Mycotic lanes", "Up to two lanes become Mycotic. Their enemies have Onslaught and their chests contain twice as much."),
      effect("Pump miniboss", "Defending the pump spawns a miniboss. More kills during the encounter improve its rewards."),
      effect("Free towers", "Building and upgrading towers costs nothing."),
      effect("Currency lane", "One lane spawns rolling currency monsters."),
      effect("Rogue Exile lane", "One lane spawns Rogue Exiles that each drop a unique item."),
      effect("Sleeping Pantheon god", "Replaces the pump with a god and adds a Pantheon-Touched rare.", { tier: 6, threads: 2 })
    ]
  },
  expedition: {
    name: "Expedition", color: "#e4a584", glyph: "✹",
    bonuses: ["15% Surpassing Chance for an extra Remnant suffix", "30% Surpassing Chance for an extra Remnant suffix", "50% Surpassing Chance for an extra Remnant suffix"],
    effects: [
      effect("Much larger Expedition", "Greatly increases encounter size."),
      effect("Rare Runic monsters", "Runic monsters spawn at least rare."),
      effect("Runic Obelisk", "Activating the obelisk can revive the encounter's magic and rare monsters."),
      effect("Logbook chest", "At least one unearthable chest drops a Logbook."),
      effect("Runic Lieutenants", "Some markers spawn tougher lieutenants that drop extra reroll currency."),
      effect("Extra beneficial Remnant modifiers", "Remnants gain additional upside modifiers.")
    ]
  },
  incursion: {
    name: "Incursion", color: "#8fdbdf", glyph: "◈",
    bonuses: ["20% increased Incursion pack size", "30% increased Incursion pack size", "40% increased Incursion pack size"],
    unconfirmed: 2,
    effects: [
      effect("Golden doors", "Opening a golden door upgrades its connected room."),
      effect("Unlocking object", "An object in the room opens all locked doors."),
      effect("Vaal Vessels", "Rooms contain Vaal Vessels."),
      effect("Gold Piles", "Rooms contain piles of gold."),
      effect("Cursed Treasures", "Claiming treasure drops currency and reduces the remaining Incursion time."),
      effect("Vaal Flesh Merchant", "Rooms can contain a Vaal Flesh Merchant."),
      effect("Room Tempests", "Rooms contain a random type of Tempest."),
      effect("Architect bodyguards", "Architects gain another rare escort per Incursion completed in the map."),
      effect("Architect-only room", "Killing all Architects in this room drops an itemised Temple with your layout and randomized room tiers.")
    ]
  },
  ritual: {
    name: "Ritual", color: "#dda2b3", glyph: "☽",
    bonuses: ["20% increased Favours offered", "40% increased Favours offered", "60% increased Favours offered"],
    effects: [
      effect("Nameless Rituals", "Ritual altars in the area are Nameless.", { tier: 14 }),
      effect("Friendly Tribute wisp", "Being near the wisp increases Tribute gained from slain enemies."),
      effect("Bodach's Ritual", "The last altar transforms after completion and can be run again for more Tribute."),
      effect("Blood Shrine buff", "Completing an altar grants players a Blood Shrine buff."),
      effect("Champion of the King", "The final Ritual lets you spend Tribute to summon a champion."),
      effect("150% increased Favours offered", "Adds a random Favour bonus on top of the fixed breakpoint bonus.", { repeat: 2 })
    ]
  },
  ultimatum: {
    name: "Ultimatum", color: "#e9b361", glyph: "◇",
    bonuses: ["15% increased rare monsters", "15% increased rare monsters · rewards count one extra round", "30% increased rare monsters · rewards count one extra round"],
    effects: [
      effect("Inscribed Ultimatum rewards", "All offered rewards are Inscribed Ultimatums."),
      effect("Catalyst rewards", "All offered rewards are Catalysts."),
      effect("Trialmaster encounter", "The Ultimatum leads to the Trialmaster."),
      effect("Adrenaline hearts", "Killing a heart grants Adrenaline to players and mercenaries. One spawns each round."),
      effect("Double Down", "Allows Double Down at round seven or eight.", { tier: 6, threads: 2 }),
      effect("Cursed Currency", "Currency can be claimed each round to add random currency rewards."),
      effect("Soul Core", "Claiming the Core speeds up rounds and can empower Ultimatum enemies.")
    ]
  }
};
