export function calculateCurrent(voltage, resistance) {
  if (resistance <= 0) return 0;
  return voltage / resistance;
}
