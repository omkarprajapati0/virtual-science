export const AIR_REFRACTIVE_INDEX = 1;
export const GLASS_REFRACTIVE_INDEX = 1.5;

export function calculateRefractionAngle(
  angle,
  n1 = AIR_REFRACTIVE_INDEX,
  n2 = GLASS_REFRACTIVE_INDEX,
) {
  const sine = (n1 / n2) * Math.sin((angle * Math.PI) / 180);
  return (Math.asin(Math.min(1, sine)) * 180) / Math.PI;
}
