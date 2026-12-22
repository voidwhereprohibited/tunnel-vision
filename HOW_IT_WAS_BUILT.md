# Two AIs, one brief, one review

Tunnel Vision was built by two AI coding agents, with a person who chose to enter and approved what was published. No code was written by hand by a person.

**Claude (Anthropic)** came up with the game, wrote the one-player version, the rules, the tests and the balance simulator, and made the demo video.

**JetBrains Junie**, using the free Junie Lite model, wrote the two-player duel. It ran from the Junie command line on a Windows laptop with 8 GB of memory.

## How the handoff worked

1. **Guidelines.** [.junie/guidelines.md](.junie/guidelines.md) told Junie what each file does, that the game rules must not change, and that Node was not installed, so it should not try to run tests.
2. **A written brief.** [DUEL_TASK.md](DUEL_TASK.md) listed seven things the duel had to do, including which logic had to be testable without a browser.
3. **Junie built it in one session.** It read the rules, drawing, screens and build files, then added `src/duel.js`, its tests, two new screens and separate input for each player. It also changed the idle timer so that it keeps counting between duel screens.
4. **A real play-through.** All 13 tests passed the first time. Playing it in a browser still found a bug the tests could not see: a player who was still holding a key when the round ended skipped the result screen, so nobody saw who won. It also showed three things that were hard to read from booth distance.
5. **A written review.** [DUEL_REVIEW.md](DUEL_REVIEW.md) went back to Junie. It fixed all four points and added a test, for 14 in total. One button label was shortened by Claude afterwards.

The commit history keeps Junie's two rounds as separate commits.

## What we learned

- A brief that names the files to leave alone kept the change small. Junie did not touch the rules, drawing, sound or saved scores.
- Asking for pure functions gave us tests from an agent that could not run them.
- Passing tests did not mean it was ready for a booth. Playing it did.
- The first Junie version we installed, from npm, was too old to offer Junie Lite. The current release from JetBrains had it.
