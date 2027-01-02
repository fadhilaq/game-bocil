# Bocil Gaming

Web games for my toddler. Plain HTML, CSS and JavaScript. They can be installed as one app and work offline.

| Game | Folder | About |
| --- | --- | --- |
| Ular Tangga Bocil dan Dokter | [`ular-tangga/`](ular-tangga/) | Snakes and ladders in Indonesian or English for ages 3 to 4, with a spoken question (numbers, colours, animals, shapes, family) after every move. Four board sizes, adjustable ladders and snakes, two dice on the largest board, harder timed questions for adults, a team mode, stickers, a leaderboard and a progress report |
| Pupfight | [`pupfight/`](pupfight/) | A gentle upward-scrolling plane game for ages 3 to 4. A puppy throws bones at animals in planes, boats, tanks and rockets, who turn into clouds and stars to collect. Four worlds (sky, ocean, land, space) of five levels each: collecting flights, a mission (rescue, air show or fire-fighting), and a friendly giant. Gifts and a tired plane open a spoken question (numbers, letters, colours, animals, things, shapes). No game over |
| Jet Bocil | [`jet-bocil/`](jet-bocil/) | A darker, metallic jet fighter game for ages 3 to 4, built on the same rules as Pupfight. Guns and homing missiles against machines only: drones, jets, helicopters, tanks and warships, with big machines along the way. Four worlds (air, ground, water, space) of five levels each, all in a different place, with a number rescue as the third level and a giant boss at the end: a flying fortress, a tank fortress, a shark carrier and a mothership. Stars buy jets, camouflage and weapon looks. Fewer and quicker questions, and no game over |

## Run locally

The games use JavaScript modules, so open them through a local server rather than by double-clicking the file:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Test

Requires Node.js 22 or newer.

```bash
node --test
```

With Playwright installed, `node tools/check-play.cjs` plays full games of Ular Tangga in a browser, `node tools/check-play-pupfight.cjs` plays every level of Pupfight, `node tools/check-play-jet.cjs` plays every level of Jet Bocil, `node tools/check-offline.cjs` tests offline use and updates, and `node tools/check-live.mjs` compares the published site with this copy.

## Publish a change

After changing any file, refresh the file list that makes offline play and updates work:

```bash
node tools/build-sw.mjs
```

`node --test` fails if this was forgotten. Devices download a new version completely in the background, then use it when the player presses the update button or next opens the page. Saved names, photos and stickers are kept.

On `localhost` the offline copy is switched off. Add `?sw` to the address to test it.

## Add a game

1. Put it in its own folder with an `index.html`.
2. Add a `<li>` for it in the root `index.html`, and a row in the table above.
3. Load `shared/style.css` before the game's own, and use the modules in `shared/js/` (pictures, questions, question box, sound).
4. Use relative links, and prefix `localStorage` keys with the folder name (such as `ular-tangga:settings`), because all the games share one origin.

## Flight games

Pupfight and Jet Bocil share one engine in `shared/js/flight/`, with the page layout in `shared/flight.css`. Each game only keeps what makes it different: worlds, enemies, pictures, texts, sounds and prices.

| File in `shared/js/flight/` | What it has |
| --- | --- |
| `app.js` | The whole flow: map, workshop, flight, questions, settings, save file. A game calls `startFlight` with its own parts; the list is above that function |
| `world.js` | The rules: enemy shots and beams, bubbles, little bosses, power-ups, missiles. `makeRules` takes a game's enemies and strengths |
| `levels.js` | Level order, goals and locks (`makeLevels`), and which word a level spells |
| `quiz.js` | The questions. `most` limits the number of answers |
| `shop.js`, `backup.js` | Buying with stars, and the save file. Each game has its own file and `localStorage` keys |
| `text.js` | Texts that are the same in every flight game |
| `paint.js`, `sheets.js` | Canvas helpers, and SVG pictures prepared for the canvas |

A change there affects both games, so run both play checks.

### Pupfight

`pupfight/js/levels.js` lists the worlds, and which characters and obstacles each one has. `world.js` has the strength of every enemy. `words.js` has the five-letter words, one per level, whose letters are collected along the way (each needs a picture and recordings). Rescue missions use a run of numbers instead of a word. `sprites.js` has the pictures and `view.js` the landscapes.

`shop.js` lists the goggles, paint, wings and engines that stars can buy, with their prices. They only change how the plane looks. To add one, give it a drawing in `sprites.js`, a name under `sayItem` in both languages in `text.js`, and a recording. `pupfight:progress` keeps all stars ever earned in `stars` and the used ones in `spent`.

### Jet Bocil

`jet-bocil/js/levels.js` has the four worlds; `stages` gives each level its own place, enemies and big machines. To add a world, add it there, its places in `terrain.js` (ground and sky), and its texts. A place can use a painted ground instead of a drawn one: put a square picture whose top and bottom edges match in `jet-bocil/img/<place>.webp` (1024 px, under 300 KB) and add the place to `PHOTOS` in `terrain.js` (`files` there lets one place take turns between several pictures). A machine can use a painted picture too: put a transparent `jet-bocil/img/units/<name>.webp` there, seen from above with enemies facing down, and add its size to `UNITS` in `sprites.js`. Player jets face up, in plain grey, and go in `JET_PHOTOS` in `camo.js`, which adds the camouflage. The drawn version stays as the fallback, so keep it. Progress is saved by level number, so add worlds at the end and never reorder them. `world.js` has the strengths, the order of each boss's attacks (`plan`) and how often questions come; `SIZES` there sets how big the player, enemies, giants and enemy shots are, and their hit areas follow. `lane` in `levels.js` keeps ships and tanks off rocks, ice and docks. `jets.js` draws the player's jets, camouflage and weapons, `machines.js` and `fleet.js` the enemies and bosses, and `blast.js` the explosions. Explosions grow and fade softly, are at least half a second apart in a chain, and never light up the whole screen; keep it that way. `jet-bocil:progress` has the same form as Pupfight's.

### Save files

**Atur → Simpan kemajuan** saves the progress as a small compressed file and reads it back. A file only opens in the game that made it. Old files must stay readable: keep `readProgress` accepting every earlier form.

## Credits

The fonts are [Baloo 2](https://github.com/EkType/Baloo2) and [Fredoka](https://github.com/hafontia/Fredoka-One), SIL Open Font License. The scenery and player portraits were drawn for this project. The site logo and the game icon were supplied by the repository owner. The planes, clouds and gifts in Pupfight, the machines and explosions in Jet Bocil, and both icons were drawn for this project. The painted grounds and machines in `jet-bocil/img/` were generated by the repository owner with Makko.ai. The pictures in `shared/js/art.js` are from [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft, MIT licence.

The recorded voices in `ular-tangga/voice/`, `pupfight/voice/` and `jet-bocil/voice/` were generated with [Piper](https://github.com/OHF-Voice/piper1-gpl). The Indonesian recordings are for non-commercial use only (CC BY-NC-SA 4.0), see `ular-tangga/voice/LICENSE.txt`.

## Voice recordings

Every fixed sentence has a recording. Pupfight also uses the ones of Ular Tangga Bocil dan Dokter, and `pupfight/voice/` has only its extra sentences. Jet Bocil uses both, and `jet-bocil/voice/` has only what is new. After changing or adding a sentence, run `tools/make-voice.py` again (the instructions are at the top of that file), then `node tools/build-sw.mjs`. A sentence without a recording is read by the device's own voice.

## Question bank

The questions of Ular Tangga Bocil dan Dokter are in one Excel file, [`ular-tangga/questions/bank-soal.xlsx`](ular-tangga/questions/bank-soal.xlsx), with a sheet each for children (`Anak`), adults (`Dewasa`) and medical fields (`Medis`). The first sheet explains the columns. Sums, counting, colours and similar questions are made by the game itself.

To change the questions for everyone:

1. Download the file, edit it in Excel or Google Sheets, and save it as `.xlsx`.
2. Try it on your own device: **Atur → Bank soal → Coba file Excel**. Rows that cannot be used are listed.
3. On GitHub, open `ular-tangga/questions` on the `main` branch, choose **Add file → Upload files**, and upload it with the same name.

Nothing needs rebuilding: devices pick up the new file the next time they open the game online. New children's questions are read by the device voice until `tools/make-voice.py` has been run.

The medical questions are for play, not clinical guidance.

## Logo

The files in [`brand/`](brand/) are for use outside the site and are not downloaded by the app.

| File | Use |
|---|---|
| `logo-horizontal.png` | Wide spaces, on any background colour |
| `logo-stacked.png` | Narrow or square spaces, on any background colour |
| `logo-horizontal-no-outline.png` | White or very light backgrounds, such as documents |
| `symbol.png` | The controller alone, for small spaces |
| `logo-one-colour-dark.png`, `logo-one-colour-white.png` | Black-and-white printing, stamps, dark backgrounds |
| `profile-square.png` | Profile picture |
| `share-card.jpg` | Preview picture when the site link is shared |
