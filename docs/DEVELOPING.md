# Developing Xeno

How the code is put together, how to run and check it, and the links for testing. New here? Start with the [README](../README.md), then the [full guide](GUIDE.md), which explains every feature (and spoils the surprises).

**Jump to:** [Ground rules](#ground-rules) · [Test links](#test-links) · [Dev mode](#dev-mode) · [Run it locally](#run-it-locally) · [How it is made](#how-it-is-made)

## Ground rules

- **No build step.** Plain static HTML and JavaScript modules. Edit a file and reload.
- **Three.js is vendored** in `lib/three/` (r187), so nothing loads from a CDN. [`lib/README.md`](../lib/README.md) lists what others made.
- **Hosting:** GitHub Pages at https://hyphen8d.github.io/xeno/. Merging to `main` runs the Deploy to Pages action ([`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml)), which publishes the site.
- **Version:** the label is in [`index.html`](../index.html) (`#ver`), and the README repeats it.
- **Cache busting is automatic.** Never write `?v=` numbers by hand. On deploy, [`tools/stamp.cjs`](../tools/stamp.cjs) adds `?v=<commit>` to every script link and picture `src`, so browsers always load fresh, matching files.
- **Checks:** every pull request runs [`tools/smoke.cjs`](../tools/smoke.cjs) headless. It plays through the game, fails on errors, duplicate modules or lost saves, and keeps triangles and draw calls under a budget. Run it yourself with `node tools/smoke.cjs` (about two minutes: the parts run a few at a time), or one part with `node tools/smoke.cjs 3/6`. On GitHub each part has its own machine (`PARTS` in that file). Each page is really drawn on one load only, because drawing without a graphics card is slow: see `draw` in `open()` before adding a check that looks at a picture.
- **Saved progress** goes through [`save.js`](../save.js) only. It has a schema number and makes a backup before migrating (`xeno:backup`). Every time the game opens it keeps a good copy (`xeno:good`); a save that can't be read is put aside (`xeno:damaged`, the last 3) and the good copy takes its place. A tab that finds a newer save writes nothing and loads again. `Save.trouble` says what is wrong. [`backup.js`](../backup.js) is the **Back Up Xeno** page: a file with the same parts (`Save.backup()`), checked by `Save.readBackup()` and put back by `Save.putBack()`, which first puts the creature that was there into `xeno:kept`. A new part in `PARTS` goes into the file by itself.
- **Where it came from:** Xeno grew up in [hyphen8d/xr](https://github.com/hyphen8d/xr) and moved here in December 2026, with its history. "xr PR 200" in an older commit means pull request 200 there. The old address, `/xr/xeno/`, forwards here, and both share saved progress.
- **For Claude threads:** see [`CLAUDE.md`](../CLAUDE.md).

## Test links

- [`?dev=1`](https://hyphen8d.github.io/xeno/?dev=1) dev mode, on its own save (see [Dev mode](#dev-mode))
- Tricks open with the Tug Ribbon, so [`?maker=1`](https://hyphen8d.github.io/xeno/?maker=1) has them too; dev mode's Things page has a button for each one it knows. Teaching the first is a Mission of its own (`TEACH` in `own.js`), not a line in `JOBS`: a save holds a place in that list, so a new line in the middle would move everybody's Mission.
- [`?egg=1`](https://hyphen8d.github.io/xeno/?egg=1) start from the egg, [`?stage=1`](https://hyphen8d.github.io/xeno/?stage=1) to [`?stage=4`](https://hyphen8d.github.io/xeno/?stage=4) meet it as a Hatchling, Cub, Prowler or Titan, [`?fast=1`](https://hyphen8d.github.io/xeno/?fast=1) petting it and two fetches is a whole day, [`?stage=1&days=3`](https://hyphen8d.github.io/xeno/?stage=1&days=3) pretend 3 days together have counted (it changes a few seconds after the welcome), [`?away=3`](https://hyphen8d.github.io/xeno/?away=3) the welcome after 3 days away, [`?maker=1`](https://hyphen8d.github.io/xeno/?maker=1) the Maker awake with 60 crystals and every toy

All of them are also buttons in the hub's Test Mode panel: open [`/xr/?test=1`](https://hyphen8d.github.io/xr/?test=1), or tap the hub's version label 5 times quickly. The list is `testmode.js` in hyphen8d/xr.

## Dev mode

Open [`?dev=1`](https://hyphen8d.github.io/xeno/?dev=1) (or tap **Early Access - Beta 1** at the bottom right of the game 5 times quickly, or **Xeno Dev Mode** in the hub's Test Mode panel). **Leave Dev Mode** in the panel goes back to the real Xeno. It plays on its own save (`xeno-dev:...`), so the real creature is never touched.

- **On a screen:** the yellow **Dev** button, or the **`** key. **In the headset:** touch the **Dev** tag in front of you on the right, or press **B** or **Y**, then press the board with a fingertip.
- **Size** jumps to the egg or any size, and **Start Over** clears everything. **Days** adds or removes days, finishes today, or skips to the next visit. **Crystals** adds or spends crystals, fills Xeno with light, makes it dig, and lets it make another heart crystal. **Things** makes or takes away headbands, collars, skins and toys, and wakes the Maker.
- **Real Save** can copy the real Xeno into dev mode to play with. It is also the only place that can reset the real one: it asks first and keeps a copy (`xeno:kept`, the last 5), which **Put Kept Copy Back** brings back. Saves live on each device, so reset the Quest's Xeno on the Quest.
- For code: add a button to `PAGES` in `dev.js` and it shows up on screens and in the headset. New save keys in `KEYS` get a dev copy by themselves; add them to `PARTS` in `save.js` so copy and reset include them.

## Run it locally

```sh
python3 -m http.server
```

Then open http://localhost:8000/. Computer and touch play work locally. VR needs https, so test VR on the live address from the Quest.

## How it is made

`stature.js` measures how high the player's eyes are in the headset; `setHeights()` in `main.js` sets everything to it. Check anything new within reach at three eye heights: 1.1 m (a child in a chair), 1.32 m (an 11-year-old standing) and 1.64 m (a grown-up standing).

`ui.js` holds the shared colors, text and buttons, and `createBoard()`, a headset panel pressed with a fingertip. `icons.js` draws the glyph on every button: give a page button `data-icon="feed"`, or a headset button `icon: 'feed'`. `help.js` lists the Help cards and when each one shows, `menu.js` is the menu on a screen and `panel.js` the same in the headset. The card pictures in `help/` are taken in the game itself: run `node tools/helpcards.cjs` (or `node tools/helpcards.cjs maker,crystal`) when the look of things changes. The README's pictures in `docs/pictures/` come from `node tools/helpcards.cjs --readme`; their shots are in `tools/readmeshots.cjs`.

Parked, still in the code: Titan, the fourth size (`TOP` in `care.js`; only `?stage=4` and dev mode show it), and Xeno's daily wish, a crystal it finds by itself on a walk, and coming to a hand held out and still (`ON` in `care.js`).

`signs.js` runs the floor ring, the size lamps and the door, on top of the room in `ship.js`. What is behind the door isn't decided, so nothing should hint at it.

`cover.js` is where the start screen looks from: whoever is there fills the space beside the words, at every size (`SHOTS`). The logo is `assets/logo.svg` (the o is the egg) and the browser tab icon `assets/icon.svg`. The picture a shared link shows, `assets/share.jpg`, is taken in the game with `node tools/helpcards.cjs --readme share`.

`status.js` is the small card at the top left of a screen. `growth()` in `care.js` counts the days it shows; the shapes of the sizes (`cub`, `prowler`) are in `icons.js`, traced from the models.

`words.js` holds the one-time cards that say what a thing is (`WORDS`; for each Mission, `how` in `own.js` says what to do and `count` what is counted); `hint.js` holds the tips that say what to do. A new name in the game gets a card there, without naming the prize.

`aim.js` is pointing across the room in the headset: it uses the headset's own pointing ray, keeps a target for a moment when a pinch knocks the ray aside, and sends sparks to it. `stations.js` moves the plant, the toy stand and the Maker between their resting places and the player; `PLACES` holds both spots for each. `moves.js` is how each one comes over: the plant scuttles on its roots, the toy stand floats on rings of light with its toys bobbing (`HOW`), and the Maker, with the crystal jar as its body, rises out of a hatch in the floor and unfolds its arms (`LIFT`). `hatch.js` is the lid, let into the moss clear of the growth ring: it glows through its seams, and something knocks under it until the Maker has been woken. `node tools/plants.cjs` checks that nothing growing in the room pokes through a wall, a rib, the nest or another plant, even while it sways: run it after moving a plant.

`solids.js` is what toys and Xeno bump into: the stands, the Maker, the lantern tree, the corner cushions and the nest. The nest is springy, so a toy that lands in it is tossed back out in front and Xeno never has to wade through the pillows. Add anything new that stands on the floor to its list. `solids.round()` finds the way round the bunk, and `go()` in `mind.js` steps aside when Xeno gets nowhere; a ball it cannot reach floats back. `surface.js` finds where the Light Wand's light lands on the nest, the bunk and the ribs, from their real shapes, so a change to those needs nothing there.

`nest.js` is Xeno's nest, as wide as the player's bunk and made of the same horn and cloth. All its sizes are there (`NEST`, and `PAWS` for where Xeno may step), and the room, Xeno and the toys all read them. A full-grown Prowler just fits, curled up nose to tail (`SNUG` in `rig.js`).

`bunk.js` is the player's own bunk: what is in each place, how it gets there and what it does. `bunkplaces.js` says where the bunk and its five places are, `bunkframe.js` builds the bunk into the room's own meshes, `bunkitems.js` holds the models, `bunkfx.js` what they do to the room (lamp light, tunes, fireflies, flowers), `bunkview.js` the close view on a screen and being there in the headset (standing in front of it on your feet, sitting on it in a chair), `bunkvisit.js` what Xeno makes of it all, `bunkmoves.js` the Wind Chime and the Music Box, whose pieces each move by themselves (one skinned mesh each), and `flycatch.js` how the player catches the fireflies. Where Xeno lies at the bed, and up to which size it fits on it, is `LIE` and `FITS` in `bunkvisit.js`. To add a thing: a line in `GOODS` in `own.js`, a model in `bunkitems.js`, what it does in `ACT` in `bunk.js`, and how long Xeno stays with it in `STAY` in `bunkvisit.js`. Everything that stands still is in one mesh, so more things cost no more draws. What is where is saved as `xeno:bunk`.

`shade.js` throws Xeno's shadow with a much simpler copy of its body, which saves about 31k triangles in every view.

`sculpt.js` melts soft shapes into one smooth mesh, `anatomy.js` says which shapes at each age, `skin.js` is the glow and the eyes, `aura.js` the light that spills from Xeno, its tail crystal and ripe fruit onto what is around them, `rig.js` the movement, `swim.js` how it swims through the air while it floats, `mind.js` what it wants, `touch.js` how it answers a hand, `manners.js` its little habits (`__xeno.mind.show('scratch')` in the console plays one), `bud.js` the crystal on its tail, `present.js` how that crystal is handed over, `jaws.js` how it holds a toy and lets it float out to you, `meal.js` how it sniffs, bites and swallows (the seconds each part takes are at the top), `pluck.js` a fruit stretching on its stem until it pops off, `plea.js` how it asks for light after a fetch or a game without any, `heart.js` the red sparks and the heart crystal for petting its favorite spot, `jar.js` the crystals in the jar, which keep their colors and hearts, `warm.js` the violet light he pets into its marks for the Mission, `dig.js` how it digs (`__xeno.mind.show('dig')`), `moss.js` the moss he brushes off, `care.js` the rules for days together, light and trust (all the numbers to tune are there). `things.js` is what the fruit, orb and crystals do and `props.js` how they look, `finish.js` gives small things their brass, leather, cloth or horn (one small texture shared by all of them; a part's colour picks its finish), `egg.js` the egg, `hands.js` the gloves, `ship.js` the room (`shipkit.js` its geometry builder, painted textures and light, `shippaint.js` its leaves, quilts and cushions, `shiptree.js` the lantern tree and plants, `shipmoss.js` the moss carpet with its sprigs and spore lamps (it leaves room for `PLACES`, the pad, the nest and the hatch), `shiplife.js` the sky jellies and what swims past the window), `audio.js` every sound, `hint.js` the tips, `panel.js` the panel in the headset, and `save.js` the saved progress (`xeno:pet`, and `xeno:own` for what he owns). `own.js` holds prices, jobs and what he owns, `maker.js` the Maker, `bench.js` its close-up and card on a screen, `wear.js` headbands, collars and skins, `lively.js` the parts of them that move (antennae, bells: mark a part of a model with `live()`), `coats.js` what the Galaxy and Frost skins need (their one painted picture, and where a hand has melted the ice), `quests.js` Missions (and the parked wishes), `ribbon.js` the Tug Ribbon, `wand.js` the Light Wand, `tricks.js` the tricks he teaches it by drawing shapes: reading the shape, the light he draws, and how Xeno does each trick after 0, 1, 2 and 3 good tries (each holds its own rules and Xeno's side of the game, which `mind.js` runs as its state `game`), and `craft.js` builds small made things as one mesh each. The next body is sculpted in small bites while you play, so growing never freezes the headset. The hand shape in `lib/hand.js` is from the WebXR Input Profiles project (MIT).

The room is lit by low sun through the window. Xeno, its toys, the nest and the pad cast real shadows (one 1024 shadow map). The room's own materials work out where sunlight gets past the window frame and the swaying vines, and lantern light is stored per vertex when the room is built. `ship.react()` tells the room where Xeno and the player's hands are and how Xeno feels: plants lean away, lanterns pulse when it is happy, the window dims when it naps, and one sky jelly drifts to a raised hand.
