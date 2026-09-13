function Frame({ children, label, className = "" }) {
  return <div className={`engineering-simulation ${className}`}><svg viewBox="0 0 760 390" role="img" aria-label={label}>{children}</svg></div>;
}

function WavePath({ frequency, amplitude, y, carrier = false, modulationIndex = .62, messageCycles = 3 }) {
  const points = Array.from({ length: 181 }, (_, index) => {
    const x = 50 + index * 3.65;
    const t = index / 180;
    const envelope = carrier ? amplitude * (1 + modulationIndex * Math.sin(t * Math.PI * 2 * messageCycles)) : amplitude;
    const value = Math.sin(t * Math.PI * 2 * frequency) * envelope;
    return `${x},${y - value}`;
  }).join(" ");
  return <polyline className={carrier ? "eng-wave carrier" : "eng-wave"} points={points}/>;
}

function AmModulation({ values, result }) {
  const index = values.modulationIndex / 100;
  const messageCycles = values.messageFrequency / 2;
  const carrierCycles = values.carrierFrequency / 4;
  return <Frame className={values.modulationIndex > 100 ? "warning" : ""} label={`Amplitude modulation at ${values.modulationIndex} percent modulation`}><Panel title="AM MODULATION OSCILLOSCOPE"/><text className="eng-label" x="54" y="87">MESSAGE</text><WavePath frequency={messageCycles} amplitude={24} y={112}/><text className="eng-label" x="54" y="183">MODULATED CARRIER</text><WavePath frequency={carrierCycles} amplitude={30} y={245} carrier modulationIndex={index} messageCycles={messageCycles}/><Readout x={525} y={55} title="SPECTRUM" lines={[`Carrier ${values.carrierFrequency} Hz`, `Bandwidth ${result.value} Hz`, result.secondary]}/></Frame>;
}

function WirelessLink({ values, result }) {
  const strength = Math.max(0, Math.min(1, (Number(result.value) + 110) / 55));
  return <Frame className={result.active ? "active" : "warning"} label={`Wireless link received power ${result.value} dBm`}><Panel title="POINT-TO-POINT RADIO LINK"/><Tower x={125} label="TRANSMITTER"/><Tower x={635} label="RECEIVER"/><path className="radio-beam" style={{ opacity: .2 + strength * .8 }} d="M155 123 Q380 32 605 123 Q380 215 155 123Z"/><path className="radio-wave" d="M175 123 Q380 62 585 123"/><text className="eng-label" x="335" y="78">{values.distance} km</text><Readout x={270} y={232} title="LINK ANALYSIS" lines={[`${result.value} dBm received`, result.secondary, result.active ? "LINK AVAILABLE" : "LINK UNAVAILABLE"]}/></Frame>;
}

function GearTrain({ values, result }) {
  const driverRadius = 38 + values.driverTeeth * .55;
  const drivenRadius = 38 + values.drivenTeeth * .55;
  const ratio = (values.drivenTeeth / values.driverTeeth).toFixed(2);
  return <Frame label={`Gear train output speed ${result.value} rpm`}><Panel title="TWO-GEAR TRANSMISSION"/><g className="gear driver" style={{ "--gear-speed": `${Math.max(.5, 1200 / values.inputRpm)}s` }}><circle cx={270} cy={205} r={driverRadius}/><circle className="gear-hub" cx={270} cy={205} r="17"/><path d={`M270 ${205-driverRadius+8}v-18M270 ${205+driverRadius-8}v18M${270-driverRadius+8} 205h-18M${270+driverRadius-8} 205h18`}/></g><g className="gear driven" style={{ "--gear-speed": `${Math.max(.5, 1200 / Number(result.value))}s` }}><circle cx={270 + driverRadius + drivenRadius - 7} cy={205} r={drivenRadius}/><circle className="gear-hub" cx={270 + driverRadius + drivenRadius - 7} cy={205} r="17"/><path d={`M${270+driverRadius+drivenRadius-7} ${205-drivenRadius+8}v-18M${270+driverRadius+drivenRadius-7} ${205+drivenRadius-8}v18`}/></g><text className="eng-label" x="205" y="330">DRIVER · {values.driverTeeth} TEETH</text><text className="eng-label" x="455" y="330">DRIVEN · {values.drivenTeeth} TEETH</text><Readout x={520} y={65} title="OUTPUT" lines={[`${result.value} rpm`, `Speed ratio ${ratio}:1`, `Ideal torque ×${ratio}`]}/></Frame>;
}

function HydraulicLift({ values, result }) {
  const lift = Math.min(65, Number(result.value) / 80);
  return <Frame label={`Hydraulic output force ${result.value} newtons`}><Panel title="PASCAL'S LAW HYDRAULIC PRESS"/><path className="hydraulic-fluid" d="M115 285V205H210V315H560V165H655V285"/><rect className="piston" x="105" y="180" width="115" height="26" rx="5"/><rect className="piston" x="545" y={140-lift} width="125" height="26" rx="5"/><path className="load-block" d={`M565 ${139-lift}v-64h85v64Z`}/><path className="force-arrow" d="M162 90v76m-14-17 14 17 14-17"/><path className="force-arrow output" d={`M607 ${135-lift}v-45m-14 17 14-17 14 17`}/><text className="eng-label" x="95" y="340">INPUT {values.inputForce} N · {values.smallArea} cm²</text><text className="eng-label" x="505" y="340">OUTPUT {result.value} N · {values.largeArea} cm²</text><Readout x={285} y={70} title="FLUID PRESSURE" lines={[`${(values.inputForce / values.smallArea).toFixed(1)} N/cm²`, result.secondary]}/></Frame>;
}

function BinarySearch({ values, result }) {
  const itemWidth = Math.min(34, 620 / values.size);
  return <Frame label={`Binary search found ${result.target} in ${result.value} comparisons`}><Panel title="BINARY SEARCH TRACE"/><g>{Array.from({ length: values.size }, (_, index) => { const value = index + 1; const x = 70 + index * itemWidth; const visitedIndex = result.trace.indexOf(value); const target = value === result.target; return <g className={`array-cell ${target ? "target" : ""} ${visitedIndex >= 0 ? "visited" : ""}`} key={value}><rect x={x} y="170" width={itemWidth - 3} height="48" rx="4"/><text x={x + (itemWidth - 3) / 2} y="200">{value}</text>{visitedIndex >= 0 && <text className="visit-order" x={x + (itemWidth - 3) / 2} y="150">{visitedIndex + 1}</text>}</g>; })}</g><path className="search-range" d="M70 240H690m-620-8v16m620-16v16"/><Readout x={255} y={55} title="SEARCH RESULT" lines={[`Target ${result.target} found`, `${result.value} comparisons`, `Trace ${result.trace.join(" → ")}`]} width={250}/><text className="eng-label" x="265" y="290">Visited positions are numbered above the array</text></Frame>;
}

function CpuScheduling({ values, result }) {
  const colors = { P1: "#5a8f7a", P2: "#d89455", P3: "#7369b5" };
  const total = result.scheduled.at(-1).end;
  let x = 80;
  return <Frame label={`CPU scheduling average waiting time ${result.value} milliseconds`}><Panel title="CPU SCHEDULING GANTT CHART"/><g>{result.scheduled.map((process) => { const width = process.burst / total * 570; const block = <g className="gantt-block" key={process.id}><rect x={x} y="145" width={width} height="82" fill={colors[process.id]}/><text x={x + width / 2} y="181">{process.id}</text><text className="burst" x={x + width / 2} y="205">{process.burst} ms</text><text className="timeline" x={x} y="246">{process.start}</text></g>; x += width; return block; })}<text className="timeline" x="650" y="246">{total}</text></g><Readout x={245} y={55} title="SCHEDULER" lines={[result.secondary, `Average wait ${result.value} ms`] } width={300}/><g className="process-cards"><text x="125" y="305">P1 · {values.p1} ms</text><text x="315" y="305">P2 · {values.p2} ms</text><text x="505" y="305">P3 · {values.p3} ms</text></g></Frame>;
}

function BeamDeflection({ values, result }) {
  const bend = Math.min(105, Number(result.value) * 5);
  return <Frame label={`Cantilever beam tip deflection ${result.value} millimetres`}><Panel title="CANTILEVER LOAD TEST"/><path className="fixed-wall" d="M115 75V320m-35-220 35-25m-35 70 35-25m-35 70 35-25m-35 70 35-25m-35 70 35-25"/><path className="beam-original" d="M115 150H650"/><path className="beam-deflected" d={`M115 150 C320 150 510 ${150+bend*.35} 650 ${150+bend}`}/><path className="load-arrow" d={`M650 ${65+bend}v65m-14-17 14 17 14-17`}/><line className="deflection-marker" x1="680" y1="150" x2="680" y2={150+bend}/><text className="eng-label" x="570" y="65">P = {values.load} kN</text><text className="eng-label" x="560" y={185+bend}>δ = {result.value} mm</text><Readout x={180} y={235} title="BEAM PROPERTIES" lines={[`Length ${values.length} m`, `Elastic modulus ${values.elasticity} GPa`, result.secondary]}/></Frame>;
}

function TankFlow({ values, result }) {
  const surfaceY = 300 - values.head * 70;
  const jetLength = Math.min(255, result.velocity * 33);
  const diameter = 5 + values.diameter / 7;
  return <Frame label={`Water tank discharge ${result.value} litres per second`}><Panel title="TANK DISCHARGE TEST"/><path className="water-tank" d="M105 65v250h265V65"/><rect className="tank-water" x="110" y={surfaceY} width="255" height={315-surfaceY}/><line className="water-surface" x1="110" y1={surfaceY} x2="365" y2={surfaceY}/><circle className="tank-outlet" cx="370" cy="265" r={diameter}/><path className="water-jet" style={{ strokeWidth: diameter }} d={`M375 265 Q${375+jetLength*.55} 265 ${375+jetLength} 330`}/><path className="head-marker" d={`M80 ${surfaceY}V265m-9-165h18m-18 165h18`}/><text className="eng-label" x="42" y={(surfaceY+265)/2}>h = {values.head} m</text><Readout x={480} y={75} title="OUTLET FLOW" lines={[result.secondary, `${result.value} L/s`, `Diameter ${values.diameter} mm`]}/></Frame>;
}

function plotWave(cycles, amplitude, centerY, phase = 0) {
  return Array.from({ length: 121 }, (_, index) => {
    const t = index / 120;
    return `${70 + t * 370},${centerY - Math.sin(t * Math.PI * 2 * cycles + phase) * amplitude}`;
  }).join(" ");
}

function AdditionalProject({ project, values, result }) {
  const level = Math.max(5, Math.min(100, Number(result.level) || 55));
  const antennaAngle = values.angle * Math.PI / 180;
  const receiverX = 250 + 145 * Math.cos(antennaAngle);
  const receiverY = 210 - 145 * Math.sin(antennaAngle);
  const sampleCount = Math.max(4, Math.min(24, Math.round(values.sampleFrequency / values.signalFrequency * 5)));
  const trussRadians = values.angle * Math.PI / 180;
  const trussHalfSpan = Math.min(180, 195 / Math.tan(trussRadians));
  const trussRise = trussHalfSpan * Math.tan(trussRadians);
  const trussLeft = 250 - trussHalfSpan;
  const trussRight = 250 + trussHalfSpan;
  const apexY = 290 - trussRise;
  const surveyOffset = (values.foresight - values.backsight) * 22;
  const diagrams = {
    "fm-modulation": <><text className="eng-label" x="70" y="100">MESSAGE · {values.messageFrequency} kHz</text><polyline className="demo-wave" points={plotWave(values.messageFrequency / 3, 25, 135)}/><text className="eng-label" x="70" y="195">FM CARRIER · Δf {values.deviation} kHz</text><polyline className="demo-wave accent" points={plotWave(6 + values.deviation / 12, 35, 250, values.deviation / 20)}/><path className="frequency-bracket" d={`M${190-level} 310H${310+level}m-${120+level} -8v16m${120+level*2} -16v16`}/></>,
    "sampling-theorem": <><polyline className="demo-wave" points={plotWave(values.signalFrequency / 5, 65, 220)}/>{Array.from({ length: sampleCount }, (_, i) => { const t = i / (sampleCount - 1); const x = 70+t*370; const y = 220-Math.sin(t*Math.PI*2*(values.signalFrequency/5))*65; return <g className="sample-pin" key={i}><line x1={x} y1="305" x2={x} y2={y}/><circle cx={x} cy={y} r="5"/></g>; })}<g className={result.active ? "sampling-status valid" : "sampling-status invalid"}><rect x="95" y="92" width="320" height="35" rx="17"/><text x="255" y="115">{result.active ? "NYQUIST CRITERION SATISFIED" : "ALIASING — INCREASE SAMPLE RATE"}</text></g></>,
    "antenna-radiation": <><line className="antenna" x1="250" y1="125" x2="250" y2="295"/><path className="radiation-lobe" d="M250 210C165 110 75 145 75 210s90 100 175 0c85 100 175 65 175 0s-90-100-175 0Z"/><line className="angle-ray" x1="250" y1="210" x2={receiverX} y2={receiverY}/><g className="receiver" transform={`translate(${receiverX} ${receiverY})`}><circle r="15"/><path d="M-7-17Q0-27 7-17M-12-22Q0-39 12-22"/></g><text className="eng-label" x="75" y="325">RECEIVER ANGLE {values.angle}° · STRENGTH {Number(result.value).toFixed(2)} W</text></>,
    "spring-mass": <g className="oscillator" style={{ "--oscillation-speed": `${Math.max(.3, 1/Number(result.value))}s` }}><path className="spring" d="M250 75v25l-35 14 70 20-70 20 70 20-70 20 35 14v25"/><rect className="machine-block" x="190" y="233" width="120" height="70" rx="10"/><text className="machine-text" x="250" y="275">{values.mass} kg</text></g>,
    "four-stroke-engine": <><g className="engine-cycle" style={{ "--engine-speed": `${Math.max(.35, 1800/values.rpm)}s` }}><rect className="engine-cylinder" x="175" y="75" width="150" height="235" rx="16"/><g className="piston-motion"><rect className="engine-piston" x="190" y="145" width="120" height="55" rx="8"/><line className="engine-rod" x1="250" y1="200" x2="250" y2="315"/></g><circle className="engine-wheel" cx="250" cy="315" r="34"/><line className="crank" x1="250" y1="315" x2="275" y2="315"/></g><path className="valve intake" d="M195 75v35"/><path className="valve exhaust" d="M305 75v35"/><text className="eng-label" x="115" y="350">4-STROKE · {values.rpm} RPM · {values.torque} N·m</text></>,
    "heat-exchanger": <><rect className="exchanger-shell" x="70" y="105" width="370" height="190" rx="28"/><path className="heat-pipe hot flowing" d="M55 145H455"/><path className="heat-pipe cold flowing" d="M455 250H55"/><text className="thermal-label hot" x="75" y="130">{values.hot}°C → {result.hotOutlet?.toFixed(1)}°C</text><text className="thermal-label cold" x="275" y="280">{result.coldOutlet?.toFixed(1)}°C ← {values.cold}°C</text><path className="heat-arrows" d="M155 165v60m-10-12 10 12 10-12m75-48v60m-10-12 10 12 10-12m75-48v60m-10-12 10 12 10-12"/></>,
    "sorting-visualizer": <><g className={`sort-bars ${values.algorithm === 0 ? "bubble" : "merge"}`}>{(result.bars || []).map((height, i) => <rect key={i} style={{ "--bar-order": i }} x={75+i*58} y={305-height*1.8} width="38" height={height*1.8} rx="5"/>)}</g><path className="sort-baseline" d="M65 308H440"/><text className="eng-label" x="115" y="345">{values.algorithm === 0 ? "ADJACENT SWAPS" : "DIVIDE · MERGE · ORDER"} · {values.size} ITEMS</text></>,
    "page-replacement": <><text className="eng-label" x="70" y="102">REFERENCE STRING · {result.sequence?.slice(-8).join("  ")}</text>{Array.from({ length: values.frames || 0 }, (_, i) => <g className="memory-frame" key={i}><rect x={70+i*68} y="145" width="54" height="78" rx="7"/><text className="frame-index" x={97+i*68} y="168">F{i+1}</text><text x={97+i*68} y="202">{result.memory?.[i] ?? "—"}</text></g>)}<path className="packet-path" d="M70 260H438"/><text className="eng-label" x="70" y="300">FIFO QUEUE · {result.value} FAULTS / {values.references} REFERENCES</text></>,
    "network-routing": <><path className="network-link" d="M105 230L250 105 420 230M105 230H420"/><path className="network-selected" d={result.useDirect ? "M105 230H420" : "M105 230L250 105 420 230"}/><g className="link-costs"><text x="150" y="145">{values.ab} ms</text><text x="330" y="145">{values.bd} ms</text><text x="245" y="255">{values.direct} ms</text></g><g className="network-node"><circle cx="105" cy="230" r="28"/><circle cx="250" cy="105" r="28"/><circle cx="420" cy="230" r="28"/><text x="105" y="236">A</text><text x="250" y="111">B</text><text x="420" y="236">D</text></g><circle className={result.useDirect ? "moving-packet direct" : "moving-packet routed"} cx="105" cy="230" r="8"/></>,
    "truss-analysis": <><path className="truss" d={`M${trussLeft} 290L250 ${apexY} ${trussRight} 290H${trussLeft}M${(trussLeft+250)/2} ${(290+apexY)/2}L250 290 ${(trussRight+250)/2} ${(290+apexY)/2}`}/><path className="load-arrow" d={`M250 ${apexY-65}v55m-13-16 13 16 13-16`}/><g className="support"><path d={`M${trussLeft-15} 310h30l-15-20ZM${trussRight-15} 310h30l-15-20Z`}/></g><text className="eng-label" x="155" y="345">P = {values.load} kN · θ = {values.angle}°</text></>,
    "concrete-mix": <><g className="mixer-drum"><path className="mixer" d="M95 115h260l-35 155H130Z"/><path className="mix-level" d={`M125 ${245-level*.75}H325l-16 ${25+level*.75}H141Z`}/><path className="mixer-blade" d="M160 155l130 80m-130 0 130-80"/></g><circle className="mixer-wheel" cx="155" cy="295" r="25"/><circle className="mixer-wheel" cx="295" cy="295" r="25"/><text className="machine-text" x="225" y="205">w/c {(values.water/values.cement).toFixed(2)}</text><g className="ingredient-labels"><text x="85" y="335">CEMENT {values.cement} kg</text><text x="290" y="335">WATER {values.water} L</text></g></>,
    "surveying-level": <><g className="survey-instrument"><circle className="survey-scope" cx="250" cy="145" r="38"/><path className="tripod" d="M250 183v25m0 0-100 115m100-115 100 115m-100-115v115"/></g><path className="sight-line" d={`M60 145L445 ${145+surveyOffset}`}/><rect className="survey-staff" x="410" y="75" width="24" height="250"/><path className="staff-marks" d="M410 100h18m-18 25h12m-12 25h18m-18 25h12m-12 25h18m-18 25h12m-12 25h18"/><circle className="sight-target" cx="422" cy={145+surveyOffset} r="7"/><text className="eng-label" x="70" y="345">BM {values.benchmark} m · BS {values.backsight} m · FS {values.foresight} m</text></>,
  };
  return <Frame className={result.active === false ? "warning" : ""} label={`${project.title}: ${result.label} ${result.value} ${result.unit}`}><Panel title={project.title.toUpperCase()}/><g className="project-diagram">{diagrams[project.id]}</g><Readout x={500} y={105} width={205} title="LIVE RESULT" lines={[`${result.value} ${result.unit}`, project.category]}/><g className="level-meter"><rect x="500" y="265" width="205" height="18" rx="9"/><rect className="level-fill" x="500" y="265" width={205*level/100} height="18" rx="9"/><text className="eng-label" x="500" y="310">CONTROL RESPONSE</text></g></Frame>;
}

function Panel({ title }) { return <><rect className="eng-panel" x="25" y="25" width="710" height="340" rx="22"/><text className="eng-title" x="52" y="58">{title}</text></>; }
function Readout({ x, y, title, lines, width = 200 }) { return <g className="eng-readout"><rect x={x} y={y} width={width} height={45 + lines.length * 23} rx="12"/><text x={x+15} y={y+24}>{title}</text>{lines.map((line, index) => <text className={index === 0 ? "primary" : ""} x={x+15} y={y+51+index*21} key={line}>{line}</text>)}</g>; }
function Tower({ x, label }) { return <g className="radio-tower"><path d={`M${x} 95v170m-45 0h90m-75 0 75-170m0 170-75-170m18 52h39m-52 43h65m-80 43h95`}/><circle cx={x} cy="90" r="10"/><path className="radio-rings" d={`M${x-20} 90a20 20 0 0 1 40 0m-55 0a35 35 0 0 1 70 0`}/><text x={x-48} y="300">{label}</text></g>; }

const simulations = { "am-modulation": AmModulation, "wireless-link-budget": WirelessLink, "gear-train": GearTrain, "hydraulic-lift": HydraulicLift, "binary-search": BinarySearch, "cpu-scheduling": CpuScheduling, "beam-deflection": BeamDeflection, "water-tank-flow": TankFlow };

export default function EngineeringProjectSimulation({ project, values, result }) {
  const Simulation = simulations[project.id];
  return Simulation ? <Simulation values={values} result={result}/> : <AdditionalProject project={project} values={values} result={result}/>;
}
