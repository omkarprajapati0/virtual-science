export const TITRATION_ENDPOINT = 25;

export function calculateTitrationPh(volume, endpoint = TITRATION_ENDPOINT) {
  const distance = volume - endpoint;
  if (Math.abs(distance) <= 1) return 7 + distance * 1.4;
  if (distance < 0) return 3 + (volume / endpoint) * 2.8;
  return 8.4 + Math.min(3.2, distance * 0.18);
}

export function getIndicatorColor(volume, endpoint = TITRATION_ENDPOINT) {
  const distance = volume - endpoint;
  if (distance < -0.3) return "#d9eff1";
  if (distance <= 0.3) return "#efb4c3";
  return "#d9688b";
}
