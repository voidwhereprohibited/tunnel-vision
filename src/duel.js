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