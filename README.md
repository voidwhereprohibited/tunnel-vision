# Tunnel Vision

**Play it now:** https://voidwhereprohibited.github.io/tunnel-vision/

A one-button booth game about knowing when to look up. You play against the last person who sat down.

**Hold** any key to fix the core. **Let go** when something red comes at you. The longer you hold, the less you can see. Then you swap: you are in the dark, and you rush the last player while they work. Your own habits become the next player's opponent.

**Two players:** press 2 on the start screen. Left uses A, right uses L.

## Run it
Open `dist/index.html` in a browser. It is one file and needs no server, install or Wi-Fi.

- **Second screen:** open `dist/index.html?board` in another window of the same browser for the live leaderboard. Some browsers only share scores between windows when the file is served, for example with `npx http-server dist`.
- **Staff:** Escape goes back to the start. Shift+Delete, then Y, clears the scores. M on the start screen mutes. After 25 seconds without input, the game resets itself.
- **Input:** any key, a mouse button, a touch, or a gamepad button.

## Work on it
Node 20 or later, no packages to install.

    npm test          # rules and ghosts
    npm run build     # packs src/ into dist/index.html
    npm run balance   # simulated players, to check neither role is unfair

How it was built, and which AI did what: [HOW_IT_WAS_BUILT.md](HOW_IT_WAS_BUILT.md). Why it plays this way: [METHODOLOGY.md](METHODOLOGY.md).

Fonts: Archivo and Archivo Black, SIL Open Font License (`assets/OFL.txt`). Code: MIT.
