Add a live two-player duel to Tunnel Vision. Read .junie/guidelines.md first.

1. On the attract screen, pressing the 2 key (Digit2 or Numpad2) starts a duel. Any other key still starts the normal one-player game. Add one short line telling people about it near the existing prompt.
2. Left player uses the A key. Right player uses the L key. Track the two keys separately, so both can be down at once. In a duel, other keys do nothing except Escape, which returns to the attract screen.
3. Round 1: left is the worker, right is the hunter. Round 2: they swap. Before each round show a brief screen saying who does what and with which key. It starts once each player has pressed their own key, and shows who is ready. Then use the existing 3-2-1 countdown.
4. Rounds use createRound and step from src/core.js unchanged, with both inputs live. Draw the arena as the worker sees it, so the hunter's angle is hidden until the rush becomes visible.
5. After round 2, show a result screen: both scores (scoreWork plus scoreHunt), who won or a draw, and each player's readTell numbers. A key press or 12 seconds returns to the attract screen. Duels are not saved to the leaderboard and do not replace the saved ghost.
6. If nobody presses anything on a duel screen for 25 seconds, return to the attract screen.
7. Put rules that can be tested without a browser (ready state, role swap, deciding the winner) in a new file src/duel.js as pure functions, add 'duel' to the parts list in tools/build.mjs before main, and add tests in test/duel.test.js using node:test.

Change only what this needs. Finish with a short summary of what you changed and anything you were unsure about.
