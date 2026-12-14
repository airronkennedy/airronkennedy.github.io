# Codex data

This folder is the source of truth for every character and their designs across all of my games. The page at /codex/ reads it.

**Future updates go here first.** Change `characters.json` (or `enemies.json`), then change the games to match. Keep facts sourced: if you don't know something, leave the field empty instead of making it up.

**The codex holds concepts, not numbers.** Abilities, passives and kits are written as short plain-words ideas of what a character does, like "grows stronger the longer he stays in one spot". There are no stats blocks and no exact values (damage, percentages, seconds, costs, health, tier values). Those live in each game's own files. Mechanic tags stay, because tags are concepts.

## Files

- `characters.json`: the 42 characters. Top level: `meta`, `designNotes`, `factions`, `tagGlossary`, `characters`.
- `enemies.json`: the foes (`enemies`) and the ten areas (`areas`), same idea.
- `sprites/<id>.png`: character art, copied from Airron's Fall. `sprites/foes/` has the foe art.
- `index.html`, `codex.css`, `codex.js`: the page. No build step.

## Character fields

| Field | What it holds |
|---|---|
| `id`, `name`, `shortName` | Stable id (also the sprite name), full name, short name. |
| `aliases`, `formerNames` | Other names used in games; old Airron's Stand names (for example Vyrra is now Maera). |
| `title`, `role`, `rarity` | Airron's Fall title, archetype, rarity. |
| `faction`, `group`, `homeArea` | Faction; Airron's Stand group; home area (empty, see below). |
| `appearance`, `personality`, `traits`, `quirks` | Look and manner, from `docs/NAME_BIBLE.md`. |
| `backstory`, `quotes`, `relationships` | Lore from the code, quotes found in the source, links to other characters with the source line. |
| `abilities` | Passive (name plus a concept sentence) and the starting weapon (name, what it does, evolved forms). |
| `tags` | Short mechanic identifiers, explained in `tagGlossary`. |
| `standRole` | Tower or hero in Airron's Stand, group, and the 3 path names. |
| `appearances` | One entry per game: `airrons-fall`, `airrons-quest`, `airrons-stand`. Each has that game's kit or role, in concepts, and its source references. |
| `sprite`, `sprites` | Sprite path in this folder, plus the source paths. |
| `sources` | Where each part came from. These are file references, not shown on the page. |

Unknown means empty (`""`, `[]` or `null`). Nothing is filled in by guessing.

### Appearances

- `airrons-fall`: starting weapon, passive concept, and the unlock oath (counts written as "many" or "a while").
- `airrons-quest`: class and subclass, signature ability as a concept, class and subclass abilities, whether they start in the party, and the story lines that mention them. Source: the `riftstrike` repo (that's where Airron's Quest lives).
- `airrons-stand`: `design` is the tower redesign (3 paths, mechanic concept, what they handle); `currentBuild` is what the playable build has right now, and `inBuild` says whether they're in it at all.

Story lines quoted from Airron's Quest are lore excerpts and can mention story details such as odds or choice numbers. They are not mechanics.

Riftstrike and Riftstrike Brawl have their own squad (Airron, Christian, Weston, Wiesen, Lanning, Rico) and don't use these characters. Airron's Quest borrows those six ability kits as templates (`kitTemplate`).

## Fields that are often empty

- `homeArea`: empty for all 42. The game has ten areas, but no keeper is tied to one.
- `quirks`: empty for all 42. The sources have no separate quirk data.
- `personality` and `traits`: only 12 keepers have a personality line in the name bible.
- `relationships`: only 17 keepers have a source that names another character.

## Where it came from (Dec 14, 2026)

- Airron's Fall: `airronkennedy/arena-survival-game` at 78cd816 (`heroes.ts`, `newKeepers.ts`, `objectives.ts`, `newKeeperObjectives.ts`, `foes/roster.ts`, `areas/areas.ts`, `docs/NAME_BIBLE.md`).
- Airron's Quest: `airronkennedy/riftstrike` at 851b5c7 (`scripts/af_roster.gd`, `scripts/quest_rpg.gd`, `scripts/game.gd`, `scripts/story/story_data.gd`, `docs/STORY.md`).
- Airron's Stand: the tower redesign (`towers.json`, design v1, 2026-12-14) and the current build (stand-wt at daa4bfd, the Airron's Stand `towers.js`).
- Old working names from before the rebrand are left out on purpose.

## Tags

Airron's Fall tags come straight from the passive's data fields. Airron's Stand tags were assigned by reading each character's Stand mechanic text. Add a gloss to `tagGlossary` whenever you add a tag.
