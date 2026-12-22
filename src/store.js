// Everything the booth remembers. It lives in this browser only: no network.
import { HOUSE } from './core.js';

const KEY = 'tunnel-vision-v1';
const fresh = () => ({ board: [], ghost: HOUSE, plays: 0 });
let memory = fresh(); // used when the browser refuses storage

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.board) && Array.isArray(saved.ghost?.holds)) memory = saved;
  } catch { /* keep what is in memory */ }
  return memory;
}

function save(data) {
  memory = data;
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* memory only */ }
}

/** Adds a finished player. They become the ghost the next player meets. */
export function record({ name, score, ghost }) {
  const data = load();
  const entry = { name, score, id: data.plays + 1 };
  const board = [...data.board, entry].sort((a, b) => b.score - a.score || a.id - b.id).slice(0, 10);
  save({ board, ghost: { ...ghost, name }, plays: data.plays + 1 });
  return entry;
}

export const clear = () => save(fresh());

/** Runs fn when another window on this computer changes the scores. */
export const onChange = (fn) => addEventListener('storage', (e) => e.key === KEY && fn());
