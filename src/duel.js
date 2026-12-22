export function readyState(left, right) {
  const ready = { left: Boolean(left), right: Boolean(right) };
  ready.ready = ready.left && ready.right;
  return ready;
}

export function rolesForRound(number) {
  return number % 2 === 1
    ? { worker: 'left', hunter: 'right' }
    : { worker: 'right', hunter: 'left' };
}

export function decideWinner(leftScore, rightScore) {
  if (leftScore > rightScore) return 'left';
  if (rightScore > leftScore) return 'right';
  return 'draw';
}

export function duelWords(roles, event, reason) {
  const name = (player) => player === 'left' ? 'Left' : 'Right';
  const lines = {
    spotted: `${name(roles.worker)} saw it`,
    baited: `${name(roles.worker)} was looking`,
    finished: `${name(roles.worker)} fixed the core`,
    'held off': `${name(roles.hunter)} ran out of rushes`,
    caught: `${name(roles.hunter)} got them`,
    time: `${name(roles.worker)} ran out of time`,
  };
  return lines[event === 'over' ? reason : event] || '';
}