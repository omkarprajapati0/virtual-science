function Frame({ children, label }) {
  return <div className="practical-simulation" aria-label={label}><svg viewBox="0 0 520 270" role="img">{children}</svg></div>;
}

function Projectile({ values }) {
  const radians = (values.angle * Math.PI) / 180;
  const x = 135 + values.speed * Math.cos(radians) * 8;
  const y = 202 - values.speed * Math.sin(radians) * 5 + ((x - 135) ** 2) / 190;
  const landing = Math.min(455, x);
  return <Frame label="Projectile motion simulation"><path className="sim-grid" d="M40 70H480M40 120H480M40 170H480M110 45V220M210 45V220M310 45V220M410 45V220"/><path className="sim-ground" d="M40 220h440"/><path className="sim-cannon" d="M70 205l58-26 14 20-58 26z"/><path className="sim-trajectory sim-animated-dash" d={`M135 186 Q ${Math.min(285, 135 + values.speed * 4)} ${Math.max(35, 186 - values.speed * Math.sin(radians) * 7)} ${landing} ${Math.min(210, y)}`}/><circle className="sim-accent-fill" cx={landing} cy={Math.min(210, y)} r="9"/><line className="sim-measure" x1="135" y1="231" x2={landing} y2="231"/><text className="sim-label" x="42" y="250">angle {values.angle}° · speed {values.speed} m/s</text></Frame>;
}

function Spring({ values }) {
  const extension = Math.min(100, (values.force / values.constant) * 420);
  const points = Array.from({ length: 9 }, (_, index) => `${205 + (index % 2 ? 16 : -16)},${62 + index * (12 + extension / 20)}`).join(" ");
  return <Frame label="Hooke's law spring simulation"><path className="sim-wall" d="M85 38v180"/><line className="sim-wire" x1="205" y1="40" x2="205" y2="58"/><polyline className="sim-spring" points={points}/><line className="sim-wire" x1="205" y1={160 + extension / 2} x2="205" y2={184 + extension / 2}/><rect className="sim-weight" x="175" y={184 + extension / 2} width="60" height="46" rx="7"/><text className="sim-label" x="270" y="115">Force: {values.force} N</text></Frame>;
}

function Lens({ values }) {
  const imageX = Math.min(430, 270 + ((values.focalLength * values.objectDistance) / (values.objectDistance - values.focalLength)) * 1.3);
  return <Frame label="Convex lens simulation"><line className="sim-axis" x1="35" y1="145" x2="485" y2="145"/><line className="sim-focus" x1="220" y1="125" x2="220" y2="165"/><line className="sim-focus" x1="320" y1="125" x2="320" y2="165"/><text className="sim-small-label" x="215" y="118">F</text><text className="sim-small-label" x="315" y="118">F</text><path className="sim-lens" d="M270 44 Q 228 145 270 246 Q 312 145 270 44Z"/><path className="sim-ray-blue" d={`M90 74 H270 L${imageX} 145`}/><path className="sim-ray-gold" d={`M90 74 L270 145 L${imageX} 145`}/><path className="sim-ray-dashed" d={`M90 74 L270 145 L${imageX} 145`}/><path className="sim-object" d="M90 145V74m-18 20 18-20 18 20"/><path className="sim-image" d={`M${imageX} 145V${195 - (imageX - 270) / 4}m-18 -20 18 20 18-20`}/><text className="sim-label" x="42" y="245">f = {values.focalLength} cm · u = {values.objectDistance} cm</text></Frame>;
}

function Wave({ values }) {
  const amplitude = 20 + values.frequency * 2;
  const points = Array.from({ length: 71 }, (_, index) => { const x = 35 + index * 6.4; return `${x},${135 + Math.sin((index / 70) * Math.PI * 2 * (2 / values.wavelength)) * amplitude}`; }).join(" ");
  return <Frame label="Wave on a string simulation"><line className="sim-ground" x1="28" y1="135" x2="492" y2="135"/><line className="sim-wall" x1="28" y1="72" x2="28" y2="198"/><polyline className="sim-wave sim-wave-motion" points={points}/><path className="sim-measure" d="M235 218h96m-96-6v12m96-6v12"/><text className="sim-small-label" x="256" y="239">λ</text><text className="sim-label" x="40" y="258">frequency {values.frequency} Hz · wavelength {values.wavelength} m</text></Frame>;
}

function Heat({ values }) {
  const height = 54 + values.temperatureChange * 1.3;
  return <Frame label="Specific heat capacity simulation"><path className="sim-beaker" d="M155 55v145q0 20 20 20h130q20 0 20-20V55"/><rect className="sim-liquid" x="159" y={220 - height} width="162" height={height} rx="0"/><line className="sim-thermometer" x1="350" y1="62" x2="350" y2="198"/><circle className="sim-thermo-bulb" cx="350" cy="205" r="13"/><path className="sim-flame" d="M227 245c-17-25 10-42 1-61 35 25 29 49 10 61z"/><text className="sim-label" x="48" y="45">Mass {values.mass} kg · ΔT {values.temperatureChange}°C</text></Frame>;
}

function Boyle({ values }) {
  const gasHeight = Math.max(48, values.volume * 1.45);
  const pressure = ((values.initialPressure * 100) / values.volume).toFixed(0);
  const molecules = Array.from({ length: 18 }, (_, index) => ({ x: 202 + ((index * 37) % 106), y: 207 - ((index * 29) % Math.max(25, gasHeight - 10)) }));
  return <Frame label="Boyle's law syringe simulation"><circle className="sim-gauge" cx="85" cy="91" r="43"/><path className="sim-gauge-needle" d={`M85 91 L${85 + Math.min(25, pressure / 18)} ${108 - Math.min(34, pressure / 16)}`}/><text className="sim-small-label" x="58" y="150">{pressure} kPa</text><rect className="sim-syringe" x="180" y="35" width="150" height="190" rx="12"/><rect className="sim-gas" x="190" y={215 - gasHeight} width="130" height={gasHeight} rx="6"/>{molecules.map((molecule, index) => <circle className="sim-molecule" key={index} cx={molecule.x} cy={molecule.y} r="3"/>)}<line className="sim-piston" x1="150" y1={215 - gasHeight} x2="360" y2={215 - gasHeight}/><line className="sim-piston" x1="255" y1="18" x2="255" y2={215 - gasHeight}/><path className="sim-arrow" d={`M397 ${215 - gasHeight} h52m-12-12 12 12-12 12`}/><text className="sim-label" x="42" y="250">volume {values.volume} mL · pressure {pressure} kPa</text></Frame>;
}

function Rate({ values }) {
  const bubbles = Math.round(values.concentration * values.temperature / 6);
  return <Frame label="Reaction rate simulation"><path className="sim-beaker" d="M150 60v145q0 18 18 18h150q18 0 18-18V60"/><rect className="sim-liquid" x="154" y="142" width="178" height="78"/><line className="sim-thermometer" x1="355" y1="62" x2="355" y2="184"/><circle className="sim-thermo-bulb" cx="355" cy="190" r="11"/><g>{Array.from({ length: Math.min(24, bubbles) }, (_, index) => <circle key={index} className="sim-bubble sim-bubble-rise" style={{ "--delay": `${(index % 7) * -0.24}s`, "--rise": `${14 + (index % 4) * 9}px` }} cx={170 + (index * 31) % 140} cy={190 - (index * 37) % 45} r={3 + (index % 3)} />)}</g><text className="sim-label" x="52" y="43">{values.concentration} mol/L · {values.temperature}°C</text><text className="sim-small-label" x="52" y="64">bubble activity {bubbles}</text></Frame>;
}

function Electrolysis({ values }) {
  const totalGas = (values.voltage * values.time) / 12;
  const hydrogen = (totalGas * 2) / 3;
  const oxygen = totalGas / 3;
  const level = Math.min(70, totalGas * 3.5);
  const bubbleCount = Math.max(3, Math.round(level / 7));
  return <Frame label="Water electrolysis simulation"><rect className="sim-power-pack" x="47" y="109" width="62" height="55" rx="7"/><text className="sim-power-text" x="63" y="141">{values.voltage} V</text><path className="sim-power-red" d="M109 120 H196 V95"/><path className="sim-power-blue" d="M109 153 H324 V95"/><path className="sim-tank" d="M120 70v145h280V70"/><rect className="sim-liquid" x="124" y="145" width="272" height="67"/><rect className="sim-electrode" x="190" y="95" width="12" height="94"/><rect className="sim-electrode" x="318" y="95" width="12" height="94"/><path className="sim-tube" d="M166 80v88h44V80m100 0v88h44V80"/><rect className="sim-gas" x="170" y={165 - level} width="36" height={level}/><rect className="sim-gas" x="314" y={165 - level / 2} width="36" height={level / 2}/>{Array.from({ length: bubbleCount }, (_, index) => <circle className="sim-bubble sim-bubble-rise" style={{ "--delay": `${index * -0.18}s`, "--rise": `${12 + (index % 3) * 6}px` }} key={index} cx={194 + (index % 3) * 4} cy={182 - (index % 5) * 7} r="2.8"/>)}<text className="sim-label" x="162" y="246">H₂ · {hydrogen.toFixed(1)} mL</text><text className="sim-label" x="310" y="246">O₂ · {oxygen.toFixed(1)} mL</text></Frame>;
}

function Filtration({ values }) {
  const passes = values.particleSize <= values.poreSize;
  const particleRadius = Math.min(13, Math.max(3, values.particleSize / 6));
  return <Frame label="Filtration simulation"><path className="sim-funnel" d="M135 45h160l-58 95v60h-44v-60z"/><path className="sim-filter" d="M145 54h140l-10 22H155z"/><path className="sim-beaker" d="M305 130v80q0 15 15 15h85q15 0 15-15v-80"/><path className="sim-drop" d="M216 155c-13 18-15 23 0 23s13-5 0-23z"/>{[180, 220, 260].map((x, index) => <circle className="sim-particle" key={x} cx={x} cy={82 + (index % 2) * 14} r={particleRadius}/>) }{passes && [345, 370, 390].map((x) => <circle className="sim-particle" key={x} cx={x} cy="190" r={particleRadius * .7}/>)}<text className="sim-label" x="55" y="245">{passes ? "Particles are passing through the filter" : "Particles retained: successful separation"}</text></Frame>;
}

function Indicator({ values }) {
  const pH = Math.max(1, Math.min(13, 7 + (values.base - values.acid) / 6));
  const color = pH < 4 ? "#df6468" : pH < 6.5 ? "#e5ae55" : pH > 10 ? "#6d68bd" : pH > 7.5 ? "#5f8ec4" : "#70b777";
  const zone = pH < 6.5 ? "Acidic" : pH > 7.5 ? "Alkaline" : "Neutral";
  return <Frame label="pH indicator simulation"><defs><linearGradient id="phGradient"><stop stopColor="#d95863"/><stop offset=".38" stopColor="#eac553"/><stop offset=".5" stopColor="#72b876"/><stop offset="1" stopColor="#6d75c7"/></linearGradient></defs><path className="sim-dropper" d="M71 45h38l-7 76H78z"/><path className="sim-dropper" d="M408 45h38l-7 76h-24z"/><path className="sim-drop-acid" d="M90 138c-9 12-10 16 0 16s9-4 0-16z"/><path className="sim-drop-base" d="M427 138c-9 12-10 16 0 16s9-4 0-16z"/><path className="sim-flask" d="M210 42v78l-62 88q-11 18 12 18h200q23 0 12-18l-62-88V42"/><path d="M164 183h192l17 27q5 10-10 10H157q-15 0-10-10z" fill={color}/><circle cx="375" cy="78" r="20" fill={color}/><rect x="68" y="220" width="384" height="10" rx="5" fill="url(#phGradient)"/><line className="sim-ph-marker" x1={68 + ((pH - 1) / 12) * 384} y1="213" x2={68 + ((pH - 1) / 12) * 384} y2="236"/><text className="sim-small-label" x="68" y="254">acid</text><text className="sim-small-label" x="242" y="254">neutral</text><text className="sim-small-label" x="410" y="254">base</text><text className="sim-label" x="175" y="30">pH {pH.toFixed(1)} · {zone}</text></Frame>;
}

const simulations = { "projectile-motion": Projectile, "hookes-law": Spring, "lens-formula": Lens, "wave-on-string": Wave, "specific-heat": Heat, "boyles-law": Boyle, "reaction-rate": Rate, electrolysis: Electrolysis, filtration: Filtration, "ph-indicator": Indicator };

export default function PracticalSimulation({ activity, values }) {
  const Simulation = simulations[activity.id];
  return Simulation ? <Simulation values={values} /> : null;
}
