# Tunnel Vision
One-button booth game. Plain JavaScript modules, no dependencies, no network.
- `src/core.js`: the rules. Pure and deterministic. Do not change `RULES`.
- `src/main.js`: screens and input. `src/draw.js`: canvas. `src/store.js`: saved scores. `src/index.html`: markup and styles.
- `tools/build.mjs` packs everything into `dist/index.html`. It only understands one-line `import { a } from './x.js';` and `export function|const|let`.
- Node is not installed on this machine. Do not install anything, and do not run the tests or the build. They are run elsewhere.
- On-screen words are short, plain sentences.
