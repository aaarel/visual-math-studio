# Visual Math Studio (ממלכת המספרים)

Original visual-math games, A4 printable worksheet & tabletop card-game generators, and parent teaching guides inspired by Greg Tang's visual pedagogy (*CPA Ladder, Make 10s/100s, Funny Numbers, Area Models, Number-Bond Division, Bar Models & 3rd-Grade Geometry*).

## Phase 1: Romi (Age 8.5, Grade 3 / כיתה ג׳) — Ready!

All deliverables under `romi/` run **100% locally and offline in Google Chrome** with zero internet dependencies (Rubik Hebrew+Latin fonts, SVG graphics, 60fps Canvas, and Web Audio synthesizer are bundled inline):

- **`romi/romi-math-kingdom.html`** — 60fps interactive 6-island Hebrew adventure game (`dir="rtl"`, `localStorage` persistence, companion buddy & dress-up treasure shop, daily quests, 12 medals, zero-punishment hints).
- **`romi/romi-printables.html`** — Offline A4 Hebrew printable generator (7 sheets: Multi-Op Snake, Puzzle-Within-a-Puzzle Triples, Pictarithms Tree, Shape-Up Diamonds, Hebrew Word Problems + Bar Models, Rotated Angles & Triangles Geometry, and Print-and-Play Math Limbo + Target Cards) with infinite fresh seeds & parent answer-key toggle.
- **`romi/parent-guide.md`** — Bilingual Hebrew/English 8-week curriculum roadmap, hands-on 3rd-grade geometry lab, and 6 ready-to-film 60–90s video scripts.

### Rebuilding & Running Tests

```bash
export PATH="$HOME/.local/node/bin:$PATH"
node --test romi/test/*.test.mjs
cd romi/app
npm run build
cp dist-game/index.html ../romi-math-kingdom.html
cp dist-printables/printables.html ../romi-printables.html
```

## Phase 2: Leo (Age 5.5, Preschool / גן חובה → 1st Grade) — Planned
Separate preschool/K–1 foundation suite (Ten-Frames, Subitizing, Make-10 Number Bonds, matching printables & parent guide) — ready to build next after feedback on Romi's suite.
