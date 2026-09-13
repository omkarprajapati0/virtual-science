function Frame({ children, label, active = false }) {
  return <div className={`electronics-bench-visual ${active ? "active" : ""}`}><svg viewBox="0 0 760 400" role="img" aria-label={label}>{children}</svg></div>;
}

function Battery({ x, y, voltage }) {
  return <g className="bench-battery"><rect x={x} y={y} width="76" height="82" rx="10"/><rect className="terminal" x={x + 13} y={y - 8} width="16" height="9" rx="2"/><rect className="terminal" x={x + 48} y={y - 11} width="19" height="12" rx="2"/><text x={x + 23} y={y + 31}>DC</text><text className="value" x={x + 13} y={y + 60}>{Number(voltage).toFixed(1)} V</text><text className="polarity" x={x + 15} y={y - 15}>−</text><text className="polarity" x={x + 54} y={y - 17}>+</text></g>;
}

function Meter({ x, y, value, label = "A" }) {
  return <g className="bench-meter"><circle cx={x} cy={y} r="55"/><path d={`M${x - 36} ${y + 7}a40 40 0 0 1 72 0`}/><line x1={x} y1={y + 6} x2={x + 27} y2={y - 26}/><circle className="meter-hub" cx={x} cy={y + 6} r="5"/><text className="meter-kind" x={x - 5} y={y - 19}>{label}</text><text x={x - 35} y={y + 38}>{value}</text><circle className="terminal-dot" cx={x - 58} cy={y} r="5"/><circle className="terminal-dot" cx={x + 58} cy={y} r="5"/></g>;
}

function Resistor({ x, y, value }) {
  return <g className="bench-resistor"><line x1={x - 82} y1={y} x2={x - 54} y2={y}/><rect x={x - 54} y={y - 14} width="108" height="28" rx="13"/><line x1={x + 54} y1={y} x2={x + 82} y2={y}/><path className="resistor-bands" d={`M${x - 27} ${y - 13}v26m18-26v26m18-26v26m27-26v26`}/><text x={x - 32} y={y - 25}>{value}</text></g>;
}

function Readout({ title, lines, x, y, width = 190 }) {
  return <g className="bench-readout"><rect x={x} y={y} width={width} height={48 + lines.length * 24} rx="12"/><text x={x + 15} y={y + 25}>{title}</text>{lines.map((line, index) => <text className={index === 0 ? "value" : ""} x={x + 15} y={y + 53 + index * 22} key={line}>{line}</text>)}</g>;
}

function ResistorNetwork({ values, result }) {
  const parallel = values.mode === 1;
  return <Frame label={`${parallel ? "Parallel" : "Series"} resistor circuit measuring ${result.value} milliamperes`} active>
    <rect className="bench-panel" x="28" y="28" width="704" height="344" rx="22"/><text className="bench-title" x="55" y="60">DC RESISTOR NETWORK</text>
    <path className="bench-wire hot" d="M135 280V105H215"/><path className="bench-wire" d="M545 105H640V280H510"/><path className="bench-wire" d="M390 280H135"/>
    {parallel ? <><path className="bench-wire" d="M215 105V85H505V105M215 105v95h290v-95"/><Resistor x={360} y={85} value={`R₁ ${values.r1} Ω`}/><Resistor x={360} y={200} value={`R₂ ${values.r2} Ω`}/><circle className="junction" cx="215" cy="105" r="7"/><circle className="junction" cx="505" cy="105" r="7"/></> : <><Resistor x={290} y={105} value={`R₁ ${values.r1} Ω`}/><Resistor x={462} y={105} value={`R₂ ${values.r2} Ω`}/></>}
    <Battery x={97} y={255} voltage={values.voltage}/><Meter x={450} y={280} value={`${result.value} mA`}/><Readout title="MEASURED" lines={[result.secondary, `${result.value} mA total current`]} x={535} y={175}/>
  </Frame>;
}

function CapacitorCharging({ values, result }) {
  const ratio = Math.min(1, Number(result.value) / values.supply);
  const tau = (values.resistance * values.capacitance) / 1000;
  const plotX = 455 + Math.min(1, values.time / 3) * 220;
  const plotY = 300 - ratio * 150;
  const curve = Array.from({ length: 45 }, (_, index) => { const fraction = index / 44; return `${455 + fraction * 220},${300 - 150 * (1 - Math.exp(-(fraction * 3) / Math.max(.05, tau)))}`; }).join(" ");
  return <Frame label={`RC charging experiment, capacitor voltage ${result.value} volts`} active={ratio > .05}>
    <rect className="bench-panel" x="28" y="28" width="704" height="344" rx="22"/><text className="bench-title" x="55" y="60">RC CHARGING TEST BENCH</text>
    <path className="bench-wire hot" d="M120 285V105H180"/><path className="bench-wire" d="M344 105H385V172M385 230V285H315"/><path className="bench-wire" d="M195 285H120"/><Battery x={82} y={260} voltage={values.supply}/><Resistor x={262} y={105} value={`${values.resistance} kΩ`}/><g className="bench-capacitor"><line x1="350" y1="177" x2="420" y2="177"/><line x1="350" y1="222" x2="420" y2="222"/><text x="331" y="250">C = {values.capacitance} µF</text><text className="capacitor-charge" x="361" y="211">{Math.round(ratio * 100)}%</text></g><Meter x={255} y={285} value={`${result.value} V`} label="V"/>
    <g className="charge-chart"><path d="M455 305V100M450 300H690"/><polyline className="charge-curve" points={curve}/><circle className="charge-point" cx={plotX} cy={plotY} r="7"/><text x="452" y="87">CAPACITOR VOLTAGE</text><text x="540" y="327">TIME →</text><text x="628" y="116">Vₛ {values.supply} V</text></g>
  </Frame>;
}

function DiodeCurve({ values, result }) {
  const conducting = values.voltage >= .7;
  const current = Number(result.value);
  const pointX = 500 + values.voltage * 36;
  const pointY = 305 - Math.min(170, current * 30);
  return <Frame label={`Silicon diode characteristic experiment measuring ${result.value} milliamperes`} active={conducting}>
    <rect className="bench-panel" x="28" y="28" width="704" height="344" rx="22"/><text className="bench-title" x="55" y="60">DIODE I–V CURVE TRACER</text>
    <path className="bench-wire hot" d="M120 285V110H190"/><path className="bench-wire" d="M350 110H420V285H345"/><path className="bench-wire" d="M225 285H120"/><Battery x={82} y={260} voltage={values.voltage}/><g className="bench-diode"><path d="M195 78v64l62-32z"/><line x1="263" y1="77" x2="263" y2="143"/><text x="192" y="66">SILICON</text></g><Resistor x={335} y={110} value={`${values.resistance} Ω`}/><Meter x={285} y={285} value={`${result.value} mA`}/>
    <g className="iv-chart"><path d="M485 310V90M480 305H700"/><path className="iv-line" d="M485 305h25q75 0 86-34l55-170"/><line className="iv-threshold" x1="525" y1="95" x2="525" y2="315"/><circle className={conducting ? "iv-point active" : "iv-point"} cx={pointX} cy={pointY} r="7"/><text x="505" y="332">0.7 V</text><text x="630" y="332">Vᴅ →</text><text x="450" y="100">Iᴅ</text></g>
  </Frame>;
}

function GateShape({ gate }) {
  if (gate === "AND" || gate === "NAND") return <><path d="M300 105h75a85 85 0 0 1 0 170h-75z"/>{gate === "NAND" && <circle className="gate-invert" cx="466" cy="190" r="10"/>}</>;
  return <><path d="M292 105q34 85 0 170 105 0 170-85-65-85-170-85z"/>{gate === "XOR" && <path className="xor-line" d="M280 105q34 85 0 170"/>}</>;
}

function LogicTrainer({ values, result }) {
  const gate = ["AND", "OR", "XOR", "NAND"][values.gate];
  const high = Number(result.value) === 1;
  const outputStart = gate === "NAND" ? 477 : 462;
  return <Frame label={`${gate} gate trainer output ${high ? "high" : "low"}`} active={high}>
    <g className="logic-panel"><rect x="45" y="35" width="670" height="330" rx="22"/><text x="72" y="68">DIGITAL LOGIC TRAINER</text></g><InputSwitch x={135} y={145} label="A" value={values.inputA}/><InputSwitch x={135} y={235} label="B" value={values.inputB}/><path className={`logic-line ${values.inputA ? "high" : ""}`} d="M185 145H300"/><path className={`logic-line ${values.inputB ? "high" : ""}`} d="M185 235H300"/><g className="logic-gate"><GateShape gate={gate}/><text x="342" y="197">{gate}</text></g><path className={`logic-line ${high ? "high" : ""}`} d={`M${outputStart} 190H580`}/><circle className={`logic-lamp ${high ? "on" : ""}`} cx="620" cy="190" r="31"/><text className="logic-output" x="593" y="250">Y = {result.value}</text><text className="logic-status" x="91" y="325">A={values.inputA} · B={values.inputB} · {gate} → Y={result.value}</text>
  </Frame>;
}

function TransistorSwitch({ values, result }) {
  return <Frame label={`NPN transistor switch ${result.active ? "saturated with load on" : "in cutoff with load off"}`} active={result.active}>
    <rect className="bench-panel" x="28" y="28" width="704" height="344" rx="22"/><text className="bench-title" x="55" y="60">NPN TRANSISTOR SWITCH</text>
    <path className="bench-wire hot" d="M120 300V85H560V120"/><path className="bench-wire" d="M560 190V205H470L435 176"/><path className="bench-wire" d="M435 292L450 300H120"/><Battery x={82} y={275} voltage={9}/><g className={`bench-lamp ${result.active ? "on" : ""}`}><circle cx="560" cy="155" r="35"/><path d="M540 135l40 40m0-40-40 40"/><text x="528" y="105">9 V LOAD</text></g><g className="transistor-symbol"><circle cx="410" cy="235" r="55"/><line x1="385" y1="198" x2="385" y2="272"/><line x1="385" y1="212" x2="435" y2="176"/><line x1="385" y1="255" x2="435" y2="292"/><path d="M416 278l19 14-7-22"/><text x="390" y="240">NPN</text><text x="442" y="180">C</text><text x="442" y="302">E</text><text x="365" y="195">B</text></g><path className={`logic-line ${result.active ? "high" : ""}`} d="M75 165H205"/><Resistor x={287} y={165} value={`Rᵦ ${values.baseResistance} kΩ`}/><path className={`logic-line ${result.active ? "high" : ""}`} d="M369 165v47"/><Readout title="BASE DRIVE" lines={[`${values.inputVoltage.toFixed(1)} V input`, `${result.value} mA base current`]} x={55} y={78}/><text className={`transistor-state ${result.active ? "on" : ""}`} x="500" y="330">{result.active ? "SATURATION · LOAD ON" : "CUTOFF · LOAD OFF"}</text>
  </Frame>;
}

function InputSwitch({ x, y, label, value }) {
  return <g className={`input-switch ${value ? "on" : ""}`}><rect x={x - 46} y={y - 25} width="92" height="50" rx="25"/><circle cx={x + (value ? 20 : -20)} cy={y} r="19"/><text x={x - 70} y={y + 6}>{label}</text><text className="input-value" x={x - 13} y={y + 5}>{value}</text></g>;
}

const simulations = { "resistor-networks": ResistorNetwork, "capacitor-charging": CapacitorCharging, "diode-characteristics": DiodeCurve, "logic-gates": LogicTrainer, "transistor-switch": TransistorSwitch };

export default function ElectronicsBenchSimulation({ activity, values, result }) {
  const Simulation = simulations[activity.id];
  return <Simulation values={values} result={result}/>;
}
