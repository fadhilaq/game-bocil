# Bocil Gaming

Web games for toddlers (about 3 to 4 years old) that the whole family plays together. Live at https://fadhilaq.github.io/game-bocil/, served by GitHub Pages from `main`. `README.md` covers running, testing, adding a game, voices, the question bank and the logo files; read it too.

## Working with the owner

- The owner is not a programmer. Explain results in plain words, in the language they write in (English or Indonesian), and describe what changes for the players.
- Work on a branch. **Anything on `main` is live at once, so push there only after the owner says so, every time.** Finish, test, show screenshots, then ask.
- For a new game, build a simple first version, let them try it with their child, then extend it.
- This repository is public. Never put real names, family details, photos or keys in it, including in commits.

## Rules for every game

- **Plain HTML, CSS and JavaScript modules.** No framework, build step, runtime dependency, tracker or request to another site.
- **One folder per game** with its own `index.html`, a link in the root `index.html` and a row in the README table. Use relative links. Prefix `localStorage` keys with the folder name, such as `ular-tangga:settings`.
- **Indonesian and English**, Indonesian first. Every visible text comes from a table like `ular-tangga/js/text.js` or `pupfight/js/text.js`, with the same keys in both languages.
- **Phone first:** the play area fills the width and controls sit below. Check 320, 390, 820 and 1280 px wide, with no sideways scrolling. Touch targets are at least 48 px.
- **Toddlers cannot read:** say prompts aloud, use pictures, keep few choices on screen, and never punish harshly. Extra rules and options belong in settings.
- **Sound starts only after a tap**, with separate switches for sound and music. Music gets quieter during speech.
- **Works offline, and nothing is uploaded.** Names, photos, stickers and results stay in `localStorage`. Never rename or reshape saved data without reading the old form; losing a child's stickers is the worst bug here.
- An update must never interrupt a game. Call `watchUpdates` and `keepData` from `pwa.js` the way `ular-tangga/js/app.js` does.

## Look

Storybook meadow: `img/scene.svg` and the two flower pictures as the background, cream panels (`#fffaf0`) with soft brown borders, brown text (`#4a2c20`), gold titles with a brown outline, chunky rounded buttons with a solid lower edge, red for the main action and blue for the second. Headings use Fredoka and text uses Baloo 2, both from `fonts/`. Jet Bocil is the one exception, at the owner's wish: dark steel and realistic machines, set by `jet-bocil/style.css`. Its enemies are machines only, and nobody is hurt. Draw new art as SVG with dark outlines and simple highlights.

The logo is the blue grinning controller. `icons/icon-*` and `apple-touch-icon` belong to the whole app; each game has its own icon, such as `icons/ular-tangga-*`. Keep the white outline when the logo is on a coloured background.

## What can be reused

`shared/` is used by every game: after changing it, check all of them. The rest still lives in `ular-tangga/js/`. When another game needs one of those, move it to `shared/js/` and update Ular Tangga in the same change rather than copying it.

| File | What it has |
|---|---|
| `shared/style.css` | Colours, background, buttons, header, question box, settings. Load it before the game's own `style.css` |
| `shared/js/art.js` | About 60 pictures (animals, food, objects) as SVG |
| `shared/js/avatars.js`, `icons.js` | Player portraits, button icons, mascot |
| `shared/js/sound.js` | Effects, music, recorded speech with the device voice as fallback. `addVoices` adds a game's own recordings to those in `ular-tangga/voice/` |
| `shared/js/quiz.js`, `ui.js` | The question box, and small display helpers |
| `shared/js/challenges.js` | Toddler questions by topic and level, colours, shapes, family roles |
| `shared/js/flight/`, `shared/flight.css` | The engine of Pupfight and Jet Bocil: rules, levels, questions, power-ups, shop, save file and layout. See "Flight games" in `README.md` |
| `adult.js` | Timed adult questions |
| `bank.js`, `xlsx.js` | Reads `questions/bank-soal.xlsx`, skipping and explaining wrong rows |
| `records.js`, `recordsView.js` | Player profiles, automatic levels, stickers, leaderboard, report |

Stickers and results are saved under `ular-tangga:records`. If games should share one album, move that data over without losing it.

## Before asking to publish

1. `node tools/build-sw.mjs` after any file change. It lists the files for offline use; `node --test` fails if it was forgotten.
2. `node --test`, with tests for new rules in `test/`.
3. `node tools/check-play.cjs` plays full games of Ular Tangga, `node tools/check-play-pupfight.cjs` plays Pupfight, `node tools/check-play-jet.cjs` plays Jet Bocil, and `node tools/check-offline.cjs` tests offline use and updates. Each takes up to a minute and they can run at the same time. Write a similar play check for a new game.
4. Look at screenshots at the widths above, in both languages.

After the owner agrees and it is pushed to `main`, run `node tools/check-live.mjs`. Pages can take a minute or more.

## Easy to get wrong

- `questions/bank-soal.xlsx` is edited by the owner and family, sometimes directly on GitHub. Fetch `main` first, never regenerate the file, and keep their rows. It is deliberately not in the `sw.js` list.
- Medical questions are for play. Give a source for new ones, and leave `ditinjau oleh` for the real reviewer to fill in.
- New fixed sentences need recordings (`tools/make-voice.py`, steps at the top of the file). Until then the device voice reads them. Typed names cannot be recorded.
- The Indonesian recordings are for non-commercial use only. Replace them before adding adverts or payment.
- On `localhost` the offline copy is off; add `?sw` to test it.
- Installed iPhone apps lose their data when removed, so never advise reinstalling without saying so.
- Comments in the code are in Indonesian; the README and this file are in English.
