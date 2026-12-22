# Methodology (draft)

**Problem.** A booth game has to be learned in seconds, finished in about a minute, and still give the next person in line a reason to play.

**Idea.** In tactical shooters, the player on the objective has to choose between working and looking up. Tunnel Vision is only that choice, on one button. The lit circle is the exact distance at which a rush becomes visible, so the picture is the rule.

**The line plays itself.** Each player's hold lengths, reaction times and strike timing are saved in the browser. The next player faces them, and first sees a short scouting report on them.

**Balance.** `npm run balance` plays simulated people with set reaction times against each other. The first settings let a steady one-second rhythm win almost every time, so work, spin-up and vision were tightened until rhythm alone stopped being safe.

**Booth checks.** Three automated runs played 245 full games with random input, about 200 minutes of game time. Every game reset by itself, the leaderboard stayed in order, a second leaderboard window updated live, and there were no errors.

**Tools.** Claude (Anthropic) wrote the first version. JetBrains Junie: _to be written once Junie has built its part. Describe only what it really did._
