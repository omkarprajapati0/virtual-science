export default function RefractionSimulation({ incidenceAngle, refractionAngle }) {
  const center = { x: 276, y: 178 };
  const incidentRadians = (incidenceAngle * Math.PI) / 180;
  const refractedRadians = (refractionAngle * Math.PI) / 180;
  const normalAngle = Math.atan2(185, 290);
  const incidentDirection = normalAngle + incidentRadians;
  const refractedDirection = normalAngle + refractedRadians;
  const incoming = { x: center.x - Math.cos(incidentDirection) * 220, y: center.y - Math.sin(incidentDirection) * 220 };
  const distanceToBase = (352 - center.y) / Math.sin(refractedDirection);
  const inside = { x: center.x + Math.cos(refractedDirection) * distanceToBase, y: 352 };
  const normalStart = { x: center.x - Math.cos(normalAngle) * 92, y: center.y - Math.sin(normalAngle) * 92 };
  const normalEnd = { x: center.x + Math.cos(normalAngle) * 92, y: center.y + Math.sin(normalAngle) * 92 };
  const deviation = incidenceAngle - refractionAngle;

  return <div className="refraction-apparatus">
    <svg viewBox="0 0 760 430" role="img" aria-label={`Prism refraction. Incident angle ${incidenceAngle.toFixed(1)} degrees and refracted angle ${refractionAngle.toFixed(1)} degrees.`}>
      <defs><linearGradient id="prismGlass" x1="0" x2="1"><stop stopColor="#dff8ff" stopOpacity=".9"/><stop offset=".55" stopColor="#8ed5e3" stopOpacity=".55"/><stop offset="1" stopColor="#d6ccff" stopOpacity=".8"/></linearGradient><filter id="rayGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <path className="refraction-grid" d="M45 80H715M45 145H715M45 210H715M45 275H715M45 340H715M110 45V380M220 45V380M330 45V380M440 45V380M550 45V380M660 45V380"/>
      <path className="refraction-prism" d="M350 62 535 352H165Z"/>
      <line className="refraction-normal" x1={normalStart.x} y1={normalStart.y} x2={normalEnd.x} y2={normalEnd.y}/>
      <path className="refraction-ray incoming" filter="url(#rayGlow)" d={`M${incoming.x} ${incoming.y} L${center.x} ${center.y}`}/>
      <path className="refraction-ray inside" filter="url(#rayGlow)" d={`M${center.x} ${center.y} L${inside.x} ${inside.y}`}/>
      <circle className="refraction-point" cx={center.x} cy={center.y} r="7"/>
      <text className="refraction-label" x={incoming.x + 12} y={incoming.y + 28}>Incident ray</text><text className="refraction-label" x={center.x + 82} y={center.y + 103}>Refracted ray</text><text className="refraction-small" x={center.x - 75} y={center.y - 13}>i = {incidenceAngle.toFixed(1)}°</text><text className="refraction-small" x={center.x + 33} y={center.y + 37}>r = {refractionAngle.toFixed(1)}°</text><text className="refraction-small" x={normalEnd.x + 5} y={normalEnd.y + 5}>normal</text>
      <g className="refraction-readout"><rect x="548" y="60" width="158" height="112" rx="13"/><text x="566" y="88">GLASS n = 1.50</text><text className="value" x="566" y="121">Bend {deviation.toFixed(1)}°</text><text x="566" y="149">Toward the normal</text></g>
    </svg>
  </div>;
}
