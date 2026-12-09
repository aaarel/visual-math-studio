# Visual Math Studio (סטודיו מתמטיקה ויזואלית — ליאו ורומי)

Original visual-math games, A4 printable worksheet & tabletop card-game generators, and parent teaching guides inspired by Greg Tang's visual pedagogy — tailored into two completely separate Hebrew-first (RTL), 100% offline Google Chrome tracks.

- **Unified Offline Family Launcher:** `index.html` — opens directly in Google Chrome and links to both Leo's and Romi's games & printable generators.

## Phase 1: Romi (Age 8.5, Grade 3 / כיתה ג׳) — Ready!

- **`romi/romi-math-kingdom.html`** — 60fps interactive 6-island Hebrew adventure game (Make 10s/100s, Funny Numbers, *Best of Times* + Area Models, Number-Bond Division, Bar-Model Word Problems, 3rd-Grade Angles & Triangles Lab, Champions Arena).
- **`romi/romi-printables.html`** — Offline 7-sheet A4 Hebrew printable generator with infinite fresh seeds & parent answer key.
- **`romi/parent-guide.md`** — 8-week curriculum roadmap & 6 short video scripts.

## Phase 2: Leo (Age 5.5, Preschool / גן חובה → Entering 1st Grade) — Ready!

- **`leo/leo-snowy-flight.html`** — 60fps Snowy Peaks Flight Math adventure (*טייס פסגות השלג*) with parallax snowy mountains, customizable airplanes & Hangar (4 planes, 10 co-pilots/sky trails/snow gear), 5 Alpine Flight Zones × 3 stages (Subitizing 5/10 frames & 4-representation match, Ten-Frame Builder & Vertical Teen Towers 11–19, Shift-1 Number Bonds, Balance Scale `=` & Grade-1 Make-10 Bridge, Rotated Shapes Radar & Patterns).
- **`leo/leo-printables.html`** — Offline 7-sheet A4 Hebrew preschool/1st-grade printable & tabletop game generator (Ten-Frames + Draw to 10, Number Bonds 5–10, Mini Flight Snake `±1/±2` + Mini-Sum Triples, Vertical Teens 11–19 + Visual Add/Sub, Rotated Shapes/Comparisons/Patterns, DIY Cut-and-Play 4-Suit Card Deck, Ten-Frame Runway Race & Make-10 Tic-Tac-Toe).
- **`leo/parent-guide.md`** — 6-week foundation roadmap & 5 short video scripts.

### Rebuilding & Running All Tests

```bash
export PATH="$HOME/.local/node/bin:$PATH"
node --test romi/test/*.test.mjs leo/test/*.test.mjs
cd leo/app && npm run build && cp dist-game/index.html ../leo-snowy-flight.html && cp dist-printables/printables.html ../leo-printables.html
```
