# Game Bocil

Web games for my toddler. Plain HTML, CSS and JavaScript. They can be installed as one app and work offline.

| Game | Folder | About |
| --- | --- | --- |
| Ular Tangga Ceria | [`ular-tangga/`](ular-tangga/) | Snakes and ladders in Indonesian or English for ages 3 to 4, with a spoken question (numbers, colours, animals, shapes, family) after every move. Four board sizes, adjustable ladders and snakes, two dice on the largest board, harder timed questions for adults, a team mode, stickers, a leaderboard and a progress report |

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
3. Use relative links, and prefix `localStorage` keys with the folder name (such as `ular-tangga:settings`), because all the games share one origin.

## Credits

The fonts are [Baloo 2](https://github.com/EkType/Baloo2) and [Fredoka](https://github.com/hafontia/Fredoka-One), SIL Open Font License. The scenery and player portraits were drawn for this project. The app icon was supplied by the repository owner. Pictures in Ular Tangga Ceria are from [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft, MIT licence.

The recorded voices in `ular-tangga/voice/` were generated with [Piper](https://github.com/OHF-Voice/piper1-gpl). The Indonesian recordings are for non-commercial use only (CC BY-NC-SA 4.0), see `ular-tangga/voice/LICENSE.txt`.

## Voice recordings

Every fixed sentence in Ular Tangga Ceria has a recording. After changing or adding a sentence, run `tools/make-voice.py` again (the instructions are at the top of that file), then `node tools/build-sw.mjs`. A sentence without a recording is read by the device's own voice.
