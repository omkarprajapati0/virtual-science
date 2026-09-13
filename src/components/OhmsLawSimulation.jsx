export default function OhmsLawSimulation({ voltage, resistance, current, powered }) {
  const needleAngle = -58 + Math.min(116, current * 28);
  const charges = Array.from({ length: 10 }, (_, index) => index);

  return <div className={`ohms-apparatus ${powered ? "powered" : ""}`}>
    <svg viewBox="0 0 760 430" role="img" aria-label={`Ohm's Law circuit. ${voltage} volts, ${resistance} ohms, ${powered ? current.toFixed(2) : "zero"} amperes measured.`}>
      <defs><linearGradient id="ohmsPanel" x1="0" x2="1"><stop stopColor="#f9fbf5"/><stop offset="1" stopColor="#e6efe2"/></linearGradient></defs>
      <rect x="35" y="35" width="690" height="350" rx="22" fill="url(#ohmsPanel)" stroke="#b7c9af" strokeWidth="2"/>
      <path className="ohms-wire positive" d="M145 285V105H290"/><path className="ohms-wire" d="M425 105H615V285H478"/><path className="ohms-wire" d="M310 285H145"/>
      <g className="ohms-battery"><rect x="95" y="245" width="100" height="82" rx="10"/><rect x="118" y="232" width="18" height="14" rx="3"/><rect x="157" y="228" width="22" height="18" rx="3"/><text x="120" y="278">DC</text><text className="value" x="115" y="307">{voltage.toFixed(1)} V</text><text x="118" y="225">−</text><text x="164" y="222">+</text></g>
      <g className="ohms-resistor"><path d="M290 105h18l12-18 20 36 20-36 20 36 20-36 13 18h12"/><text x="315" y="68">RESISTOR</text><text className="value" x="323" y="151">{resistance.toFixed(0)} Ω</text></g>
      <g className="ohms-meter"><circle cx="395" cy="285" r="83"/><path d="M340 307a61 61 0 0 1 110 0"/><line className="ohms-needle" x1="395" y1="300" x2="395" y2="246" style={{ transform: `rotate(${needleAngle}deg)` }}/><circle cx="395" cy="300" r="7"/><text x="386" y="235">A</text><text className="value" x="359" y="340">{powered ? current.toFixed(2) : "0.00"} A</text></g>
      <g className="ohms-switch"><circle cx="615" cy="285" r="7"/><circle cx="675" cy="285" r="7"/><line x1="615" y1="285" x2={powered ? 675 : 660} y2={powered ? 285 : 254}/><text x="616" y="325">{powered ? "CLOSED" : "OPEN"}</text></g>
      {powered && <g className="ohms-charges">{charges.map((charge) => <circle key={charge} cx={170 + charge * 50} cy="105" r="5" style={{ "--charge-delay": `${charge * -.16}s`, "--charge-speed": `${Math.max(.45, 2.1 - current / 2)}s` }}/>)}</g>}
      <g className="ohms-readout"><rect x="540" y="55" width="150" height="82" rx="12"/><text x="558" y="82">CALCULATED CURRENT</text><text className="value" x="558" y="116">I = {(voltage / resistance).toFixed(2)} A</text></g>
    </svg>
  </div>;
}
