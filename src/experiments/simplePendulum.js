export const GRAVITY = 9.81;
export const DEFAULT_PENDULUM = {
  length: 1,
  mass: 0.5,
  angle: 20,
};

export function calculatePeriod(length, gravity = GRAVITY) {
  return 2 * Math.PI * Math.sqrt(length / gravity);
}

export function calculatePendulumAngle(initialAngle, elapsed, period) {
  if (!period) return initialAngle;
  return initialAngle * Math.cos((2 * Math.PI * elapsed) / period);
}

export function getCompletionTime(period, cycles = 3) {
  return period * cycles;
}
