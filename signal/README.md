# Signal Planet

A static page that runs the creative loop: **ideas → bots build/automate → publish (TikTok + site) → signals → next actions → ideas.**

Live at `/signal/`. It is the pink planet on the hub (`carmine` slot in `/cosmos.js`).

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page markup (integration notes are in the comment at the top) |
| `signal.css` | Styles, dark theme, mobile first. Change `--acc` to re-theme |
| `signal.js` | All logic. Vanilla JS, no dependencies, no backend |

## Sections

- **Loop**: stage counts, days since last post, 7-day posts, average engagement, a one-line nudge, top next actions, tools.
- **Ideas**: title + notes + "bot help" (None / script / Discord bot / AI-assisted). Tap the status chip to cycle Idea → Building → Published → Shelved. "Log a post" jumps to the post form with the idea selected.
- **Posts**: link, date, hook, views/likes/comments/shares (`1.2k` works), performance notes, and key comments/questions (one per line). Engagement % is computed. Edit a post later to update its numbers. Each saved comment has a "→ Signal" button.
- **Signals**: paste feedback, tag it (content idea, bot feature, website update, question, other), rate it ★–★★★, link it to a post. Filter by tag, show only open ones, or search. "→ Action" and "→ Idea" turn a signal into work.
- **Actions**: checklist ordered by signal strength. "Suggested from signals" lists the strongest signals not yet actioned; "Add top 3" pulls them in at once. Done items collapse.

## Add to another site

1. Copy the `signal/` folder into the site root.
2. Link to it (`/signal/`). The back link uses `../`.
3. Optional: it uses `../assets/cosmic-cliffs.jpg` as a backdrop and falls back to a dark gradient without it.

## Data

Stored in `localStorage` under `airron-signal-v1`, in this browser only. Nothing is uploaded.

- **Move between devices**: Loop → Tools → Export JSON, then Import JSON on the other device (merges by id, never overwrites).
- **Copy weekly brief** puts a Markdown summary on the clipboard (stats, top signals, next actions, ideas in play). Handy to paste into a Discord bot or a note.
- The export is plain JSON: `{ v, ideas[], posts[], signals[], actions[] }`, so a bot or script can read it.
- The page is `noindex` and not behind the access-code gate. Do not store anything private in it.

## Test locally

```
python3 -m http.server 8000   # from the repo root
# open http://localhost:8000/signal/
```
