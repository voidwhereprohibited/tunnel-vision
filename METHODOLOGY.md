# Methodology

**Problem.** A booth game has to be learned in seconds, finished in about a minute, and still give the next person in line a reason to play.

**Idea.** In tactical shooters, the player on the objective has to choose between working and looking up. Tunnel Vision is only that choice, on one button. The lit circle is the exact distance at which a rush becomes visible, so the picture is the rule.

**The line plays itself.** Each player's hold lengths, reaction times and strike timing are saved in the browser. The next player faces them, and first sees a short scouting report on them.

**Balance.** `npm run balance` plays simulated people with set reaction times against each other. The first settings let a steady one-second rhythm win almost every time, so work, spin-up and vision were tightened until rhythm alone stopped being safe.

**Booth checks.** Before the duel was added, three automated runs played 245 full one-player games with random input. Every game reset by itself, the leaderboard stayed in order, a second leaderboard window updated live, and there were no errors.

**Two at the booth.** Pressing 2 starts a live duel on one keyboard, with A against L. Both sides play each role once. Duels leave the leaderboard and the saved opponent alone.

**Tools.** See [HOW_IT_WAS_BUILT.md](HOW_IT_WAS_BUILT.md).
