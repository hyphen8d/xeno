# Working on Xeno

An alien virtual pet for Colson (a kid), and anyone else, to play on a Meta Quest 3S, an iPad or a computer. Served by GitHub Pages at https://hyphen8d.github.io/xeno/. `docs/GUIDE.md` explains every feature, and `docs/DEVELOPING.md` the test links, dev mode and what each module does. Read both first.

## Ground rules
- **No build step.** Plain static HTML and ES modules. three.js r187 is vendored in `lib/three/` and resolved through the import map in `index.html`.
- **Never write `?v=` numbers** in imports or script tags. The deploy (`.github/workflows/deploy.yml` running `tools/stamp.cjs`) stamps every script with the commit id. Hand-written numbers break this and fail the check.
- **Many threads merge in parallel.** Keep diffs small and local. Put a new feature in its own module and add only short hook calls elsewhere. Don't reformat or reorder code you aren't changing.
- **Saved progress** goes only through `save.js`. Add new keys to `KEYS` (and to `PARTS`, so dev mode's copy and reset include them). Never rename a `xeno:` key or change what an existing key holds: bump `SCHEMA` and add a `MIGRATE` step. Test links must never write saves. Losing Colson's creature is the worst bug we can ship.
- **The address matters.** Saves belong to the web origin `hyphen8d.github.io`, which this site shares with the old address (`/xr/xeno/`, now a forwarding page in hyphen8d/xr). A custom domain or another account would start everyone from an egg. The Xeno tile on the hub there also reads `xeno:pet`.
- **Version label** is `#ver` in `index.html`, repeated in the README. Change it only when Matthew names a release.

## Game rules from Matthew (don't undo these)
- VR is played **standing in one spot**: no walking, no stooping, everything within reach. A chair must still work. Check anything new at eye heights 1.1, 1.32 and 1.64 m.
- Bare hands are the main way to play in the headset. No camera shake in VR.
- No guilt: Xeno never gets ill, never runs away and never dies, and missed days cost nothing. No poop or pee: food becomes light, and used light becomes crystals.
- Prowler is full grown. The fourth size, Titan, is parked (`TOP` in `care.js`) and never shown to players.
- Show how things work on Xeno's body and in the room, not in text. No glowing outlines. One message at a time.
- Say "pet", never "stroke", and "Missions", never "jobs", in anything the player reads.
- Button labels are in Title Case and have an icon (`icons.js`), no emoji.
- Text that explains something ends with a period (or ! or ?), even when it is one short sentence. Titles, buttons, labels and counts never do. `node tools/sentences.cjs` checks it (part of the smoke test).
- Stylized, not photorealistic, but never flat and simple. Playful mannerisms, realistic body language, smooth animation.
- Don't add clutter to the play view or the menus without asking him.

## Checking your change
1. `python3 -m http.server`, then open http://localhost:8000/ (works without a headset).
2. `node tools/smoke.cjs` (needs Playwright) plays through the game headless. It fails on JS errors, duplicate module loads, hand-written `?v=`, lost saves, or going over the triangle and draw-call budget. The same check runs on every PR, split into the `PARTS` listed in that file: wrap a new block in `if (mine('its name'))` and add it to the lightest part. If your change legitimately needs more triangles, raise `XENO_BUDGET` in the same PR and say why in the PR body. The Quest draws every view twice (no multiview), so treat tris as precious.
3. After moving a plant or a wall prop, run `node tools/plants.cjs`. After the look of Xeno, a prop or the Maker changes, run `node tools/helpcards.cjs` to retake the Help pictures, and with `--readme` for the README's. The README is public and players read it: no spoilers there (later sizes, Mission rewards, what the Maker makes).
4. `window.__xeno` in the console exposes game state and helpers. Smoke tests rely on it.

## Shipping
- Work on a `claude/...` branch and open a PR against `main`. Matthew merges from a card in the project thread.
- Merging to `main` deploys automatically. Allow about a minute, then reload.
- Update `docs/GUIDE.md` when you add or change a feature, and `docs/DEVELOPING.md` for a module or a test link. A new test link also needs a button in the hub's `testmode.js` (hyphen8d/xr).
