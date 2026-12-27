# Spellwake

[Play Spellwake](https://olivier-w.github.io/spellwake/) in a browser with WebGL 2.

Light five towers to bring back dawn. Tap the wizard to open the map. You can switch towers and keep your board and undo history in each one. Tap the book for rules and restart options. The wand shows a possible chain.

![Spellwake](Spellwake.png)

Start on the top left potion. Drag right, down, right, right and up. Release to clear three potions and three stars. The blue charm clears the rest of the row. This move earns 15 sparks and the first gold star.

- Connect at least three matching items. Move diagonally or trace back to correct a slip. After three matches, you can start another group in the same drag.
- Charms appear on new tiles at random. A chain of six guarantees a charm. In Briar Tower, five items suffice. Gale clears a row. Nova clears the surrounding square. Time adds two moves. One charm can trigger another.
- Each tower starts with 15 moves. You can earn a gold star for the extra challenge or advance without it. The browser saves your place after each cast. Another night starts a fresh run.

## Starfall Manor

Open **Manor** below the board. Tap a room to enter it. Drag to turn and tilt the house. Pinch or use the zoom buttons to look closer, then drag to pan. Tap the center button to reset the view. The square button hides the controls.

Tap a bookcase, a plant, the telescope, or the fireplace. Tap a cat to pet it, or tap the floor to call it over. Tap **Decorate** to place a piece or tap a piece in the room to change it.

Each tower win gives you a key until you have enough to open all four rooms. Choose the order. The first room costs one key. The others cost two, three, and four keys.

- Each win also gives you one new treasure from the tower. After you collect all four designs from that tower, you can still win pieces from other towers. There are 20 treasures.
- Pick a chair, painting, relic, or rug. Tap **Place** to keep it in the room. You can move it to another room later.
- To get a specific piece, preview it and tap **Find in**. Win that tower to get the piece. You can select one piece at a time.
- Fill all four spots in a room to meet its cat. Tap the cat in a furnished room to bring it to the board.

Your manor, cats, and collection stay with you when a new night starts. The game saves them on this device.

## Tower goals

- **Ember**. Collect 75 sparks. Long chains give more sparks.
- **Tide**. Clear tiles below the pearls to sink two waves of three. Link five to move all pearls down one extra row.
- **Briar**. Clear a tile on a vine or next to it to remove the thorns. Do this again to cut the vine.
- **Storm**. Trigger a charm to clear clouds in its column. Link five for a free strike. Clouds move right after each cast.
- **Dawn**. Match the symbols from left to right. A chain of six fills the next symbol if no group matches.

The [sound preview](Spellwake.wav) uses the same sounds that play in the game. Run `bun sound-check.js` to render the preview again. Compare chains of 3, 5, 8, and 18 tiles. The last two casts also trigger charms.

## Play on an iPhone

Open the game in Safari while online. To put it on your Home Screen, use Share and select **Add to Home Screen**. Open the game from the new icon once while online. Try loading it again in Airplane Mode before your trip.

The game saves progress on the device. Use the same browser or Home Screen icon to resume. Clearing site data removes the saved game and the offline copy.

### Test iPhone haptics

Safari cannot control vibration during a drag. The iPhone test build uses [Expo Go](https://apps.apple.com/us/app/expo-go/id982107779) and [Expo Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/).

1. Connect your computer and iPhone to the same trusted network.
2. Install the dependencies with `bun install --frozen-lockfile` in the project folder and again in `mobile`.
3. From the project folder, run `bun run iphone`. Scan the terminal QR code with the iPhone camera. Open it in Expo Go.
4. Try the first move above. Open the spellbook. Under **Haptics**, choose **Off**, **Low**, **Med**, or **High**. High is the default. Med gives the original feedback. The sound button works separately.

The test build uses its own save. Keep the server running to open or reload the game. Press **Ctrl+C** in the terminal to stop it. If you feel no taps, turn off Low Power Mode and check your iPhone haptic settings.

## Build and test

- Run `bun install --frozen-lockfile` to install the dependencies.
- Run `bun test` to test the rules and sound effects.
- Run `bun run start` to play locally at [127.0.0.1](http://127.0.0.1:4321/).
- Run `bun run build` to generate the standalone `Spellwake.html` file and update `docs/index.html`.

GitHub Pages serves the `docs` folder on `main`. Rebuild the game before you commit a change to the site.
