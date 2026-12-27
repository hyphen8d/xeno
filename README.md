<p align="center">
  <a href="https://hyphen8d.github.io/xeno/"><img src="docs/pictures/hero.webp" alt="The Xeno logo, with an egg for the letter o, and the words: An alien pet that chose you. Beside it Xeno, a small blue alien creature with glowing spots, stands on its round cushion in a wooden spaceship." width="100%"></a>
</p>

<h3 align="center">You wake on a quiet ship, next to an egg that has chosen you.</h3>

<p align="center">
  Warm it with your hands. Meet what hatches. Look after it while it grows.
</p>

<p align="center">
  <b><a href="https://hyphen8d.github.io/xeno/">▶ Play Xeno</a></b>
  <br>
  <sub>Free, in your browser, with nothing to install. <b>Version: Early Access - Beta 1</b></sub>
</p>

---

Xeno is an alien virtual pet that lives in your browser. It is made for bare hands on a **Meta Quest 3S**, and also plays on an **iPad** or a **computer**. It leans into your hand, chases what you throw, watches what you do and dozes off when nothing is going on.

<p align="center">
  <img src="docs/pictures/petting.webp" alt="Moving picture: a hand pets the top of Xeno's head, and Xeno closes its eyes and leans into it." width="80%">
</p>

## A pet without the guilt

- **It is always fine.** Xeno never gets ill, never runs away and never dies.
- **Take a break any time.** Missed days cost nothing. It is only ever happier to see you.
- **Nothing to clean up.** Xeno lives on light, and used-up light turns into crystals.
- **No tricks.** No ads, no streaks to keep, nothing to buy with real money.

## What you do together

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/pictures/egg.webp" alt="Two gloved hands held close to a large blue egg with glowing veins." width="100%">
      <h3>Hatch it</h3>
      Hold your hands close to the egg. Its veins light up, it wobbles, and then it cracks.
    </td>
    <td width="50%" valign="top">
      <img src="docs/pictures/feed.webp" alt="Xeno opens its mouth wide for a golden fruit that a hand holds out." width="100%">
      <h3>Feed it light</h3>
      Pick a glowing fruit and hold it near Xeno's mouth. Watch the light slide down its throat, and see what it can do after.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/pictures/play.webp" alt="Xeno crouches on its cushion, ready to run, while a hand holds up an orange orb." width="100%">
      <h3>Play fetch</h3>
      Things fall slowly here. Throw the orb, and Xeno leaps, catches it in the air and brings it back to you.
    </td>
    <td width="50%" valign="top">
      <img src="docs/pictures/crystal.webp" alt="Xeno seen from the side, its body glowing blue, with a pale blue crystal on the tip of its tail." width="100%">
      <h3>Grow crystals</h3>
      Feed it, then play. The light travels down to the tip of its tail, and a crystal grows there for you.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/pictures/bunk.webp" alt="Xeno lies on a patchwork quilt with stars, on a wooden bunk in the ship." width="100%">
      <h3>Share a room</h3>
      The bunk is yours. Wake the Maker, turn crystals into things for the two of you, and make the place your own.
    </td>
    <td width="50%" valign="top">
      <img src="docs/pictures/nap.webp" alt="Xeno asleep on its round cushion." width="100%">
      <h3>Get to know it</h3>
      Every day it loves being petted in another spot. Find it. The more days you spend together, the more it trusts you.
    </td>
  </tr>
</table>

There is more to find, and it stays a surprise here. If you want to know everything anyway, the [full guide](docs/GUIDE.md) explains every feature. **It is full of spoilers.**

## How to play

Open **[hyphen8d.github.io/xeno](https://hyphen8d.github.io/xeno/)** on the device you want to play on.

| | Meta Quest, bare hands | iPad or computer |
| --- | --- | --- |
| **Start** | Open the page in the Quest's browser, then **Enter VR** | **Play On Screen** |
| **Pet Xeno** | Move your hand over it | Drag over it |
| **Feed, Play, Make** | Press the button on the panel at your front left, or point at the name and pinch | Tap the button, or the thing itself |
| **Go to your bunk** | Press **Bunk** on the panel, or point at the bunk and pinch | Tap the bunk |
| **Give it fruit** | Pinch a fruit and hold it to Xeno's mouth | Drag the fruit to its mouth |
| **Throw** | Grab the orb and throw it | Drag the orb and flick up |
| **Look around** | Just look | Drag anywhere else |
| **Menu** | The panel at your front left is the menu: press it with a finger | **Menu**, or the Escape key |

**In the headset** you stand in one spot: no walking, and nothing to pick up off the floor. Everything comes to your own height, and playing in a chair works too. So do controllers: grab with the grip or trigger, turn with the right stick and step with the left.

Stuck? **Help** has a picture card for everything you can do right now.

## Your Xeno is safe

Xeno is saved on the device you play on, so a Quest and an iPad each have their own. The game keeps a second copy and goes back to it if the save is ever damaged.

A browser can clear what a site has saved, so **Back Up Xeno** on the start screen also saves a small file outside it. The same page puts a backup back, also on another device. If a Xeno already lives there, it shows you both before anything changes.

## This is a beta

The game is complete, and now it needs playing. If something breaks, feels wrong or could be better, write to [matt@gial.co](mailto:matt@gial.co?subject=Xeno) or [open an issue](https://github.com/hyphen8d/xeno/issues). It helps to say which device you play on.

## How it is made

Xeno is plain HTML and JavaScript, drawn with [three.js](https://threejs.org/) and WebXR. There is no build step, and nothing loads from anyone else's server. The creature, the ship and every sound are made in code. To run it yourself:

```sh
git clone https://github.com/hyphen8d/xeno.git
cd xeno
python3 -m http.server
```

Then open http://localhost:8000/.

- [Developing Xeno](docs/DEVELOPING.md): how the code is put together, checks, test links and dev mode
- [Full guide](docs/GUIDE.md): every feature explained, with spoilers
- [Libraries](lib/README.md): what others made, and their licences

More games are at [hyphen8d.github.io/xr](https://hyphen8d.github.io/xr/).
