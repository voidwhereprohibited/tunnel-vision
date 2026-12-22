// Packs the game into one HTML file that runs with no server and no Wi-Fi.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const at = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const read = (p) => readFileSync(at(p), 'utf8');
const strip = (code) => code.replace(/^import [^;]+;\n/gm, '').replace(/^export /gm, '');
// Each file keeps its own scope, so names in one can't clash with another.
const parts = { core: 'src/core.js', store: 'src/store.js', draw: 'src/draw.js', sound: 'src/sound.js', duel: 'src/duel.js', main: 'src/main.js' };
let js = '';
for (const [id, path] of Object.entries(parts)) {
  const code = read(path);
  const names = [...code.matchAll(/^export (?:async )?(?:function|const|let) (\w+)/gm)].map((m) => m[1]);
  const uses = [...code.matchAll(/^import (\{[^}]+\}) from '\.\/(\w+)\.js';/gm)].map((m) => `const ${m[1]} = $${m[2]};`).join('\n');
  js += `const $${id} = (() => {\n${uses}\n${strip(code)}\nreturn { ${names.join(', ')} };\n})();\n`;
}
const font = (file, family, weight) => `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(at(`assets/${file}`)).toString('base64')}) format("woff2")}`;
const fonts = font('archivo-latin-600-normal.woff2', 'Archivo', 600) + font('archivo-black-latin-400-normal.woff2', 'Archivo Black', 400);
const html = read('src/index.html').replace('/*FONTS*/', () => fonts).replace('/*SCRIPT*/', () => js);
mkdirSync(at('dist'), { recursive: true });
writeFileSync(at('dist/index.html'), html);
console.log(`dist/index.html ${(html.length / 1024).toFixed(0)} KB`);
