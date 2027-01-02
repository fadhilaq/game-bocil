# Bocil Gaming

Web games for my toddler. Plain HTML, CSS and JavaScript. They can be installed as one app and work offline.

| Game | Folder | About |
| --- | --- | --- |
| Ular Tangga Bocil dan Dokter | [`ular-tangga/`](ular-tangga/) | Snakes and ladders in Indonesian or English for ages 3 to 4, with a spoken question (numbers, colours, animals, shapes, family) after every move. Four board sizes, adjustable ladders and snakes, two dice on the largest board, harder timed questions for adults, a team mode, stickers, a leaderboard and a progress report |
| Pupfight | [`pupfight/`](pupfight/) | A gentle upward-scrolling plane game for ages 3 to 4. A puppy throws bones at animals in planes, boats, tanks and rockets, who turn into clouds and stars to collect. Four worlds (sky, ocean, land, space) of five levels each: collecting flights, a mission (rescue, air show or fire-fighting), and a friendly giant. Gifts and a tired plane open a spoken question (numbers, letters, colours, animals, things, shapes). No game over |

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

With Playwright installed, `node tools/check-play.cjs` plays full games of Ular Tangga in a browser, `node tools/check-play-pupfight.cjs` plays every level of Pupfight, `node tools/check-offline.cjs` tests offline use and updates, and `node tools/check-live.mjs` compares the published site with this copy.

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

## Pupfight levels

`pupfight/js/levels.js` lists the worlds, which characters and obstacles each one has, and how much to collect per level. `words.js` has the five-letter words, one per level, whose letters are collected along the way (each needs a picture and recordings). Rescue missions use a run of numbers instead of a word. `world.js` has the rules (enemy shots and beams, bubbles, little bosses, the power-ups kept in the bag), `sprites.js` the pictures and `view.js` the landscapes.

`shop.js` lists the goggles, paint, wings and engines that stars can buy, with their prices. They only change how the plane looks. To add one, give it a drawing in `sprites.js`, a name under `sayItem` in both languages in `text.js`, and a recording. `pupfight:progress` keeps all stars ever earned in `stars` and the used ones in `spent`.

`backup.js` saves that progress as a small compressed file and reads it back, from **Atur → Simpan kemajuan**. Old files must stay readable: keep `readProgress` accepting every earlier form.

## Credits

The fonts are [Baloo 2](https://github.com/EkType/Baloo2) and [Fredoka](https://github.com/hafontia/Fredoka-One), SIL Open Font License. The scenery and player portraits were drawn for this project. The site logo and the game icon were supplied by the repository owner. The planes, clouds and gifts in Pupfight, and its icon, were drawn for this project. The pictures in `shared/js/art.js` are from [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft, MIT licence.

The recorded voices in `ular-tangga/voice/` and `pupfight/voice/` were generated with [Piper](https://github.com/OHF-Voice/piper1-gpl). The Indonesian recordings are for non-commercial use only (CC BY-NC-SA 4.0), see `ular-tangga/voice/LICENSE.txt`.

## Voice recordings

Every fixed sentence has a recording. Pupfight also uses the ones of Ular Tangga Bocil dan Dokter, and `pupfight/voice/` has only its extra sentences. After changing or adding a sentence, run `tools/make-voice.py` again (the instructions are at the top of that file), then `node tools/build-sw.mjs`. A sentence without a recording is read by the device's own voice.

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
