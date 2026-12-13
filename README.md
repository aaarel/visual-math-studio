# Visual Math Studio (מתמטיקה ליאו ורומי)

Original visual-math games, A4 printable worksheet & tabletop card-game generators, parent teaching guides, and a native **Android Tablet App (`.apk`) with automatic GitHub OTA updates** — inspired by Greg Tang's visual pedagogy and tailored into two completely separate Hebrew-first (RTL), 100% offline tracks.

- **Unified Offline Family Hub:** `index.html` — landscape-first, kid-proof launcher for Leo and Romi with live star totals, a 2-second-hold parent OTA menu, and quick links to both A4 printable generators.

## Phase 1: Romi (Age 8.5, Grade 3 / כיתה ג׳)

- **`romi/romi-math-kingdom.html`** — 120Hz-ready interactive 6-island Hebrew adventure game (Make 10s/100s, Funny Numbers, *Best of Times* + Area Models, Number-Bond Division, Bar-Model Word Problems, 3rd-Grade Angles & Triangles Lab, Champions Arena).
- **`romi/romi-printables.html`** — Offline 7-sheet A4 Hebrew printable generator with infinite fresh seeds & parent answer key.
- **`romi/parent-guide.md`** — 8-week curriculum roadmap & 6 short video scripts.

## Phase 2: Leo (Age 5.5, Preschool / גן חובה → Entering 1st Grade)

- **`leo/leo-snowy-flight.html`** — 120Hz-ready Snowy Peaks Flight Math adventure (*טייס פסגות השלג*) with parallax snowy mountains, customizable aircraft & Hangar (6 aircraft including Mountain Rescue Helicopter & Golden Eagle, 13 co-pilots/sky trails/snow gear), **6 Alpine Flight Zones × 4 stages (24 stages, 7–10 rounds each = 171 guided rounds + Endless Turbo Mix!)**: Subitizing 5/10/double-10 frames & 4-rep match, Ten-Frame & Teen Tower Builders (11–20), Shift-1 Number Bonds & Twin-Wing Doubles, Balance Scale `=` & Bridge UP/DOWN through 10, Rotated Shapes/Polygons/Skip-Counting (`+2/+5/+10`), and Sky Captain Adventure (Flight Snake `±1/±2`, Mini-Kakooma Triples, Visual Mini-Stories, Captain Turbo Mix).
- **`leo/leo-printables.html`** — Offline 7-sheet A4 Hebrew preschool/1st-grade printable & tabletop game generator (Ten-Frames + Draw to 10, Number Bonds 5–10, Mini Flight Snake `±1/±2` + Mini-Sum Triples, Vertical Teens 11–19 + Visual Add/Sub, Rotated Shapes/Comparisons/Patterns, DIY Cut-and-Play 4-Suit Card Deck, Ten-Frame Runway Race & Make-10 Tic-Tac-Toe).
- **`leo/parent-guide.md`** — 6-week foundation roadmap & 5 short video scripts.

## Phase 3: Android Tablet App & Automatic GitHub OTA Updates

Built specifically for **Lenovo Tab P11 (2nd Gen)** (11.5" 2000×1200 120Hz, Precision Pen 2, Family Link / Google Kids Space) and compatible with any Android 8+ landscape tablet:

- **`android/`** — Native Kotlin Android wrapper (`com.visualmathstudio.family`) with immersive edge-to-edge landscape fullscreen, `WebViewAssetLoader` on a stable origin (preserving kids' stars and progress across OTA & APK updates), strict same-origin kid sandbox, and atomic SHA-256-verified background Wi-Fi OTA updates with rollback support.
- **`scripts/build_ota_bundle.mjs`** — Packages all 5 offline HTML deliverables into `dist-ota/` with a SHA-256 `manifest.json` (and optionally copies into `android/app/src/main/assets/www/` via `--copy-android`).
- **`.github/workflows/build-and-deploy.yml`** — GitHub Actions CI/CD workflow that runs all 22 unit tests, builds both Vite apps, deploys the OTA bundle to GitHub Pages, and compiles `FamilyMathStudio.apk`.
- **`TABLET_SETUP_GUIDE.md`** — Step-by-step setup guide for GitHub repo + Pages, APK installation on Lenovo Tab P11 (including Family Link / Google Kids Space approval), and pushing future OTA updates.

### Local Testing, Building & OTA Bundling

```bash
# Run all 22 math-engine unit tests
node --test romi/test/*.test.mjs leo/test/*.test.mjs

# Rebuild single-file offline bundles
(cd romi/app && npm run build && cp dist-game/index.html ../romi-math-kingdom.html && cp dist-printables/printables.html ../romi-printables.html)
(cd leo/app && npm run build && cp dist-game/index.html ../leo-snowy-flight.html && cp dist-printables/printables.html ../leo-printables.html)

# Generate SHA-256 OTA bundle & sync into Android APK assets
node scripts/build_ota_bundle.mjs --copy-android
```
