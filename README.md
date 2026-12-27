# Spellwake

[Play Spellwake](https://olivier-w.github.io/spellwake/) in a browser with WebGL 2.

Light five towers to bring back dawn. Tap the wizard to see your progress. Tap the book for rules and restart options. The wand shows a possible chain.

![Spellwake](Spellwake.png)

Start on the top left potion. Drag right, down, right, right and up. Release to clear three potions and three stars. The blue charm clears the rest of the row. This move earns 15 sparks and the first gold star.

- Connect at least three matching items. Move diagonally or trace back to correct a slip. After three matches, you can start another group in the same drag.
- Each complete group adds sparks. Longer chains increase the bonus. The gold bar tracks the tower charge. Purple shows the expected gain.
- Charms appear on new tiles at random. A chain of six guarantees a charm. In Briar Tower, five items suffice. Gale clears a row. Nova clears the surrounding square. Time adds two moves. One charm can trigger another.
- Each tower starts with 15 moves. You can earn a gold star for the extra challenge or advance without it. The browser saves your place after each cast. Another night starts a fresh run.

The [sound preview](Spellwake.wav) uses the same sounds that play in the game. Run `bun sound-check.js` to render the preview again. It includes short and long chains, two spells and the victory cue.

## Play on an iPhone

Open the game in Safari while online. To put it on your Home Screen, use Share and select **Add to Home Screen**. Open the game from the new icon once while online. Try loading it again in Airplane Mode before your trip.

The game saves progress on the device. Use the same browser or Home Screen icon to resume. Clearing site data removes the saved game and the offline copy.

## Build and test

- Run `bun install --frozen-lockfile` to install the dependencies.
- Run `bun test` to test the rules and sound effects.
- Run `bun run start` to play locally at [127.0.0.1](http://127.0.0.1:4321/).
- Run `bun run build` to generate the standalone `Spellwake.html` file and update `docs/index.html`.

GitHub Pages serves the `docs` folder on `main`. Rebuild the game before you commit a change to the site.
