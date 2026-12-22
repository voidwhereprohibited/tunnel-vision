import { createRound, step, ghostWorker, ghostHunter, readTell, scoreWork, scoreHunt, HOUSE, TICK } from './core.js';
import { load, record, clear, onChange } from './store.js';
import { makeView } from './draw.js';
import { wake, drone, cue, toggleMute } from './sound.js';
import { readyState, rolesForRound, decideWinner, duelWords } from './duel.js';

const $ = (q) => document.querySelector(q);
const boardOnly = new URLSearchParams(location.search).has('board');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const view = makeView($('#c'));
const IDLE = 25; // seconds of no input before the booth resets itself
const RUDE = ['ASS', 'FUK', 'FUC', 'FUX', 'CUM', 'FAG', 'NIG', 'KKK', 'TIT', 'JEW', 'SEX', 'DIK', 'COK', 'CNT', 'SHT', 'NGR'];

let state = 'attract', clock = 0, idle = 0, down = false, pressed = false;
let round, angle = 0, demo, me = {}, letters, slot, letterAge, fresh, asking = false;
let duel = null, duelDown = { left: false, right: false }, duelPressed = { left: false, right: false }, duelActivity = false;

/* ---------- words ---------- */
const secs = (n) => `${n.toFixed(1)} seconds`;
const ms = (n) => `${Math.round(n * 1000)} ms`;
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text, className: cls || '' });

function show(name) {
  state = name;
  clock = 0;
  if (!duel) idle = 0;
  for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === name);
  const playing = name === 'round' || name === 'over';
  if (!playing) { $('#role').textContent = ''; say(''); drone(0); }
}
const say = (text, colour = '') => { $('#say').textContent = text; $('#say').style.color = colour; };

function listBoard(target, limit) {
  const { board } = load();
  target.replaceChildren(...board.slice(0, limit).map((b, i) => {
    const li = el('li', '', fresh && b.id === fresh.id ? 'new' : '');
    li.append(el('span', `${i + 1}  ${b.name}`), el('span', b.score.toLocaleString('en-US')));
    return li;
  }));
  return board.length;
}

/* ---------- screens ---------- */
function attract() {
  duel = null;
  duelDown = { left: false, right: false };
  duelPressed = { left: false, right: false };
  duelActivity = false;
  down = pressed = false;
  fresh = null;
  demo = { worker: ghostWorker(load().ghost), hunter: ghostHunter(load().ghost) };
  round = createRound();
  newAngle();
  $('#attract .top').style.visibility = listBoard($('#attract ol'), 5) ? '' : 'hidden';
  show('attract');
}

function brief(part) {
  me.part = part;
  const ghost = load().ghost, tell = readTell(ghost), who = ghost.house ? 'the house bot' : ghost.name;
  const work = part === 'worker';
  $('#brief h2').textContent = work ? 'Fix the core' : 'Now rush them';
  $('#brief .rules').replaceChildren(...(work
    ? ['Hold any key to work. Let go the moment something red comes at you.', 'The longer you hold, the less you see.']
    : [`You are in the dark. ${ghost.house ? 'The house bot' : ghost.name} is at the core.`, 'Press any key to rush while they hold. A long hold is blind. A short one might be bait.']
  ).map((t) => el('p', t)));
  $('#brief .press').textContent = 'Press when ready';
  const dl = el('dl', '');
  const row = (label, value) => dl.append(el('dt', label), el('dd', value));
  if (work) {
    row('Rushes after a hold of about', secs(tell.trigger ?? 1.3));
  } else {
    row('Usually looks up after', secs(tell.usual ?? 1.2));
    row('Longest hold', secs(tell.longest ?? 1.2));
    if (tell.reaction) row('Reacts in', ms(tell.reaction));
  }
  $('#tell').replaceChildren(el('p', work ? 'Hunting you, the last player here' : 'What they gave away'), el('div', ghost.name, 'big'), dl);
  $('#tell').setAttribute('aria-label', `Your opponent is ${who}`);
  show('brief');
}

function begin() {
  round = createRound();
  newAngle();
  const ghost = load().ghost;
  me.foe = me.part === 'worker' ? ghostHunter(ghost) : ghostWorker(ghost);
  show('call');
  $('#call .big').textContent = '3';
  cue.count();
}

function start() {
  show('round');
  if (duel) {
    const worker = duel.roles.worker === 'left' ? 'Left' : 'Right';
    const hunter = duel.roles.hunter === 'left' ? 'Left' : 'Right';
    $('#role').textContent = `${worker} works. ${hunter} rushes.`;
  } else {
    $('#role').textContent = me.part === 'worker' ? 'Hold to work. Let go when you see red.' : 'Press to rush while they hold.';
  }
}

const newAngle = () => { angle = Math.random() * Math.PI * 2; };

function prepareDuelRound(number) {
  duel.roundNumber = number;
  duel.roles = rolesForRound(number);
  duel.ready = { left: false, right: false };
  duelDown = { left: false, right: false };
  round = createRound();
  newAngle();
  $('#duelBrief h2').textContent = `Round ${number}`;
  const role = (player) => duel.roles.worker === player ? 'Hold to fix the core' : 'Tap to rush them';
  $('#duel-left-role').textContent = role('left');
  $('#duel-right-role').textContent = role('right');
  refreshDuelReady();
  show('duelBrief');
}

function beginDuel() {
  duel = {
    scores: { left: 0, right: 0 },
    tells: {
      left: { holds: [], reactions: [], triggers: [] },
      right: { holds: [], reactions: [], triggers: [] },
    },
  };
  idle = 0;
  prepareDuelRound(1);
}

function refreshDuelReady() {
  const ready = readyState(duel.ready.left, duel.ready.right);
  $('#duel-left-column').classList.toggle('ready', ready.left);
  $('#duel-right-column').classList.toggle('ready', ready.right);
  $('#duel-left-ready').textContent = ready.left ? 'Ready' : 'Press A to get ready';
  $('#duel-right-ready').textContent = ready.right ? 'Ready' : 'Press L to get ready';
}

function react(events, mine) {
  for (const e of events) {
    if (e === 'visible' && mine === 'worker') cue.visible();
    if (e === 'spotted') { cue.spotted(); say(duel ? duelWords(duel.roles, e) : mine === 'worker' ? 'You saw them' : 'They saw you', mine === 'worker' ? '' : '#f2412a'); newAngle(); }
    if (e === 'baited') { cue.baited(); say(duel ? duelWords(duel.roles, e) : mine === 'worker' ? 'They missed' : 'They were looking', mine === 'worker' ? '' : '#f2412a'); newAngle(); }
    if (e === 'dash') say('');
    if (e === 'over') {
      if (round.reason === 'caught') { cue.caught(); view.hit(); } else if (round.winner === mine) cue.finished(); else cue.baited();
      const words = {
        worker: { finished: 'Core fixed', 'held off': 'You held them off', caught: 'Caught', time: 'Out of time' },
        hunter: { finished: 'They finished', 'held off': 'Out of rushes', caught: 'Got them', time: 'They ran out of time' },
      };
      say(duel ? duelWords(duel.roles, e, round.reason) : words[mine][round.reason], round.winner === mine ? '' : '#f2412a');
    }
  }
}

function showDuelResults() {
  const winner = decideWinner(duel.scores.left, duel.scores.right);
  $('#duel-verdict').textContent = winner === 'draw' ? 'Draw' : `${winner === 'left' ? 'Left' : 'Right'} player wins`;
  $('#duel-left-score').textContent = `Left: ${duel.scores.left.toLocaleString('en-US')}`;
  $('#duel-right-score').textContent = `Right: ${duel.scores.right.toLocaleString('en-US')}`;
  const tellTable = (player, name) => {
    const tell = readTell(duel.tells[player]);
    const rows = [
      ['Looks up after', tell.usual === null ? null : secs(tell.usual)],
      ['Longest hold', tell.longest === null ? null : secs(tell.longest)],
      ['Reacts in', tell.reaction === null ? null : ms(tell.reaction)],
      ['Rushes after a hold of', tell.trigger === null ? null : secs(tell.trigger)],
    ].filter((row) => row[1] !== null);
    const table = document.createElement('table');
    for (const row of rows) {
      const tr = table.insertRow();
      row.forEach((value) => (tr.insertCell().textContent = value));
    }
    return [el('h3', name), table];
  };
  $('#duel-left-tell').replaceChildren(...tellTable('left', 'Left'));
  $('#duel-right-tell').replaceChildren(...tellTable('right', 'Right'));
  show('duelResult');
}

function results() {
  const total = me.work.score + me.hunt.score;
  me.total = total;
  me.ghost = { holds: me.work.log.holds, reactions: me.work.log.reactions, triggers: me.hunt.log.triggers };
  const wins = (me.work.won ? 1 : 0) + (me.hunt.won ? 1 : 0);
  $('#verdict').textContent = ['Beaten both ways', 'One each', 'You won both rounds'][wins];
  $('#result .score').textContent = total.toLocaleString('en-US');
  const tell = readTell(me.ghost);
  const rows = [
    ['You look up after', tell.usual && secs(tell.usual)],
    ['Your longest hold', tell.longest && secs(tell.longest)],
    ['You react in', tell.reaction && ms(tell.reaction)],
    ['You rush after a hold of', tell.trigger && secs(tell.trigger)],
  ].filter((r) => r[1]);
  const table = document.createElement('table');
  for (const r of rows) { const tr = table.insertRow(); r.forEach((c) => (tr.insertCell().textContent = c)); }
  $('#mine').replaceChildren(el('h2', 'What you gave away'), table);
  letters = [0, 0, 0]; slot = 0; letterAge = -1;
  drawName();
  show('result');
}

function drawName() {
  $('#name').replaceChildren(
    ...letters.map((n, i) => el('span', String.fromCharCode(65 + n), i === slot ? 'at' : i < slot ? 'set' : '')),
    el('p', 'Tap to change the letter, hold to keep it. The next player faces your habits under this name.'),
  );
}

function lockLetter() {
  cue.lock();
  slot += 1;
  if (slot < 3) return drawName();
  let name = letters.map((n) => String.fromCharCode(65 + n)).join('');
  if (RUDE.includes(name)) name = 'AAA';
  // Someone who never touched the button would leave an empty opponent.
  const ghost = { ...me.ghost, holds: me.ghost.holds.length ? me.ghost.holds : HOUSE.holds };
  fresh = record({ name, score: me.total, ghost });
  board();
}

function board() {
  const any = listBoard($('#board ol'), 10);
  const { ghost } = load();
  $('.chair').textContent = any ? `${ghost.name} is in the seat. Beat them to take it.` : 'Nobody has played yet.';
  show('board');
}

/* ---------- one tick ---------- */
function tick() {
  const press = pressed;
  pressed = false;
  const duelPress = duelPressed;
  duelPressed = { left: false, right: false };
  const activity = duelActivity;
  duelActivity = false;
  clock += TICK;
  idle = duel ? (activity ? 0 : idle + TICK) : (down || press ? 0 : idle + TICK);
  if (boardOnly) return;

  if (state === 'attract') {
    if (round.winner) { if (clock > 2) attract(); } else {
      step(round, { hold: demo.worker(round).hold, strike: demo.hunter(round).strike });
      if (round.events.includes('spotted') || round.events.includes('baited')) newAngle();
      if (round.winner) clock = 0;
    }
    if (press) { me = {}; brief('worker'); }
  } else if (state === 'brief') {
    if (press && clock > 0.35) begin();
  } else if (state === 'duelBrief') {
    if (readyState(duel.ready.left, duel.ready.right).ready) {
      show('call');
      $('#call .big').textContent = '3';
      cue.count();
    }
  } else if (state === 'call') {
    const n = 3 - Math.floor(clock / 0.6);
    if (n < 1) { cue.go(); start(); } else if ($('#call .big').textContent !== String(n)) { $('#call .big').textContent = n; cue.count(); }
  } else if (state === 'round') {
    if (duel) {
      const { worker, hunter } = duel.roles;
      step(round, { hold: duelDown[worker], strike: duelPress[hunter] });
      drone(round.holding ? 1 : 0, round.work / round.rules.work);
      react(round.events, 'worker');
      if (round.winner) {
        duel.scores[worker] += scoreWork(round);
        duel.scores[hunter] += scoreHunt(round);
        duel.tells[worker].holds = round.log.holds;
        duel.tells[worker].reactions = round.log.reactions;
        duel.tells[hunter].triggers = round.log.triggers;
        drone(0);
        state = 'over';
        clock = 0;
      }
    } else {
      const mine = me.part;
      const foe = me.foe(round);
      step(round, mine === 'worker' ? { hold: down, strike: foe.strike } : { hold: foe.hold, strike: press });
      drone(round.holding ? 1 : 0, round.work / round.rules.work);
      react(round.events, mine);
      if (round.winner) {
        const keep = { score: mine === 'worker' ? scoreWork(round) : scoreHunt(round), won: round.winner === mine, log: round.log };
        me[mine === 'worker' ? 'work' : 'hunt'] = keep;
        drone(0);
        state = 'over';
        clock = 0;
      }
    }
  } else if (state === 'over') {
    if (clock > 1.7) {
      if (duel) duel.roundNumber === 1 ? prepareDuelRound(2) : showDuelResults();
      else me.part === 'worker' ? brief('hunter') : results();
    }
  } else if (state === 'duelResult') {
    if (clock >= 12) attract();
  } else if (state === 'result' && clock > 0.6) {
    if (press) letterAge = 0;
    if (down && letterAge >= 0) {
      letterAge += TICK;
      if (letterAge > 0.45) { letterAge = -1; lockLetter(); }
    } else if (letterAge >= 0) {
      letterAge = -1;
      letters[slot] = (letters[slot] + 1) % 26;
      cue.tick();
      drawName();
    }
  } else if (state === 'board') {
    if (clock > 10 || (press && clock > 1)) attract();
  }
  if (duel && idle > IDLE) attract();
  else if (idle > IDLE && !['attract', 'round', 'over', 'call'].includes(state)) attract();
}

/* ---------- the one button ---------- */
const push = () => { if (duel) return; wake(); if (!down) pressed = true; down = true; };
function release(e) {
  if (duel) {
    if (e?.code === 'KeyA') duelDown.left = false;
    else if (e?.code === 'KeyL') duelDown.right = false;
    else if (e?.type === 'blur') duelDown = { left: false, right: false };
    return;
  }
  down = false;
}

addEventListener('keydown', (e) => {
  if (asking) { asking = false; $('#confirm').classList.remove('on'); if (e.code === 'KeyY') { clear(); boardOnly ? board() : attract(); } return; }
  if (duel && state === 'duelResult') {
    if (e.repeat) return;
    if (e.code === 'Escape' || clock >= 1.5) { e.preventDefault(); attract(); }
    return;
  }
  if (e.code === 'Escape') { if (!boardOnly) attract(); return; }
  if (duel) {
    if (e.repeat || e.key === 'Shift') return;
    const player = e.code === 'KeyA' ? 'left' : e.code === 'KeyL' ? 'right' : null;
    if (!player) return;
    e.preventDefault();
    wake();
    if (!duelDown[player]) {
      duelDown[player] = true;
      duelPressed[player] = true;
      duelActivity = true;
    }
    if (state === 'duelBrief' && !duel.ready[player]) {
      duel.ready[player] = true;
      refreshDuelReady();
    }
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key)) return;
  if (e.shiftKey && e.code === 'Delete') { asking = true; $('#confirm').classList.add('on'); return; }
  if (e.key === 'Shift' || e.repeat) return;
  if (state === 'attract' && (e.code === 'Digit2' || e.code === 'Numpad2')) { e.preventDefault(); wake(); beginDuel(); return; }
  if (state === 'result' && /^[a-z]$/i.test(e.key)) { letters[slot] = e.key.toUpperCase().charCodeAt(0) - 65; return lockLetter(); }
  if (e.code === 'KeyM' && state === 'attract') return void toggleMute();
  e.preventDefault();
  push();
});
addEventListener('keyup', release);
addEventListener('pointerdown', (e) => { e.preventDefault(); push(); });
for (const e of ['pointerup', 'pointercancel', 'blur']) addEventListener(e, release);
addEventListener('contextmenu', (e) => e.preventDefault());

let padDown = false;
function readPad() {
  const now = [...(navigator.getGamepads?.() || [])].some((p) => p?.buttons.some((b) => b.pressed));
  if (now && !padDown) push();
  if (!now && padDown) release();
  padDown = now;
}

/* ---------- loop ---------- */
let last = performance.now(), spare = 0;
function advance(dt) {
  spare = Math.min(spare + dt, 0.25);
  while (spare >= TICK) { tick(); spare -= TICK; }
  const wide = innerWidth > innerHeight;
  if (!boardOnly) view.draw(round, { angle, me: duel ? 'worker' : state === 'attract' ? 'hunter' : me.part, dt, still, side: state === 'attract' && wide ? 0.2 : 0 });
}
function frame(now) {
  readPad();
  advance((now - last) / 1000);
  last = now;
  if (!window.tunnelVision.paused) requestAnimationFrame(frame);
}

window.tunnelVision = { paused: false, advance, get state() { return state; }, get round() { return round; }, get me() { return me; } };
if (boardOnly) { board(); onChange(board); } else attract();
requestAnimationFrame(frame);
