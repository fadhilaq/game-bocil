# Game Bocil

Web games for my toddler. Plain HTML, CSS and JavaScript, with no build step.

| Game | Folder | About |
| --- | --- | --- |
| Ular Tangga Ceria | [`ular-tangga/`](ular-tangga/) | Snakes and ladders in Indonesian or English for ages 3 to 4, with a spoken question (numbers, colours, animals, shapes, family) after every move. Four board sizes, adjustable ladders and snakes, two dice on the largest board, and harder timed questions for adults |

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

## Add a game

1. Put it in its own folder with an `index.html`.
2. Add a `<li>` for it in the root `index.html`, and a row in the table above.
3. Use relative links, and prefix `localStorage` keys with the folder name (such as `ular-tangga:settings`), because all the games share one origin.

## Credits

Pictures in Ular Tangga Ceria are from [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft, MIT licence.
