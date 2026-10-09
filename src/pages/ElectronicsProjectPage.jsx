import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { electronicsProjects } from "../data/activityCatalog.js";
import BreadboardComponent from "../components/BreadboardComponent.jsx";
import BreadboardWiring from "../components/BreadboardWiring.jsx";

function CircuitControls({ projectId, powered, setPowered, sensorValue, setSensorValue, alarmPressed, setAlarmPressed }) {
  const sensorProject = projectId === "automatic-night-light" || projectId === "temperature-indicator";
  const brightness = projectId === "automatic-night-light";
  return <div className="circuit-controls">
    <div><span className="experiment-label">3. Run the circuit</span><p>{powered ? "Power supply connected" : "Power supply disconnected"}</p></div>
    <button className={powered ? "button secondary" : "button"} type="button" onClick={() => setPowered((value) => !value)}><span className={`power-dot ${powered ? "on" : ""}`} />{powered ? "Switch power off" : "Switch power on"}</button>
    {projectId === "buzzer-alarm" && powered && <button className={alarmPressed ? "button alarm-button active" : "button alarm-button"} type="button" onClick={() => setAlarmPressed((value) => !value)}>{alarmPressed ? "Alarm sounding — release" : "Press alarm button"}</button>}
    {sensorProject && powered && <label className="sensor-control">{brightness ? "Room brightness" : "Temperature"}: <strong>{sensorValue}{brightness ? "%" : "°C"}</strong><input type="range" min={brightness ? 0 : 10} max={brightness ? 100 : 60} value={sensorValue} onChange={(event) => setSensorValue(Number(event.target.value))} /></label>}
  </div>;
}

function circuitMessage(project, powered, sensorValue, alarmPressed) {
  if (!powered) return "Circuit assembled. Switch on the virtual 9V supply to test the output.";
  if (project.id === "automatic-night-light") return sensorValue < 40 ? "Low light detected — the LED is on." : "The room is bright — the LED is off.";
  if (project.id === "temperature-indicator") return sensorValue >= 35 ? "Threshold reached — the LED is on." : "Below threshold — warm the sensor above 35°C to light the LED.";
  if (project.id === "buzzer-alarm") return alarmPressed ? "Alarm circuit closed — buzzer is sounding." : "Press the virtual alarm switch to complete the buzzer circuit.";
  return project.output;
}

export default function ElectronicsProjectPage() {
  const { projectId } = useParams();
  // Each practical owns its inputs, readings and animation state.
  return <PracticalSession key={projectId} projectId={projectId} />;
}

function PracticalSession({ projectId }) {
  const project = electronicsProjects.find((item) => item.id === projectId);
  const [selected, setSelected] = useState([]);
  const [powered, setPowered] = useState(false);
  const [sensorValue, setSensorValue] = useState(projectId === "temperature-indicator" ? 25 : 25);
  const [alarmPressed, setAlarmPressed] = useState(false);
  const [trafficStep, setTrafficStep] = useState(0);

  useEffect(() => {
    if (projectId !== "traffic-light" || !powered) return undefined;
    const timer = window.setInterval(() => setTrafficStep((step) => (step + 1) % 3), 900);
    return () => window.clearInterval(timer);
  }, [projectId, powered]);

  if (!project) return <section className="section container"><h1>Project not found</h1><Link className="button" to="/virtual-lab">Return to activities</Link></section>;
  const complete = project.components.every((component) => selected.includes(component));
  const sensorTriggered = projectId === "automatic-night-light" ? sensorValue < 40 : projectId === "temperature-indicator" ? sensorValue >= 35 : true;
  const circuitActive = complete && powered && sensorTriggered && (projectId !== "buzzer-alarm" || alarmPressed);
  const toggle = (component) => {
    setSelected((current) => current.includes(component) ? current.filter((item) => item !== component) : [...current, component]);
    setPowered(false);
    setAlarmPressed(false);
  };

  return <section className="section container breadboard-page">
    <Link className="back-link" to="/virtual-lab">← All activities</Link>
    <header className="practical-header"><div><p className="eyebrow">ELECTRONICS PROJECT · {project.category}</p><h1>{project.title}</h1><p className="muted">{project.description}</p></div><span className="virtual-lab-badge">{project.duration}</span></header>
    <div className="breadboard-layout"><aside className="component-picker"><span className="experiment-label">1. Choose components</span><h2>Component tray</h2><p className="muted">Add the required components to the breadboard, one at a time.</p><div className="component-list">{project.components.map((component, index) => <button className={selected.includes(component) ? "component-chip selected" : "component-chip"} type="button" key={component} onClick={() => toggle(component)}><span>{selected.includes(component) ? "✓" : index + 1}</span>{component}</button>)}</div></aside><main><section className="breadboard" aria-label="Virtual breadboard"><div className="breadboard-rail positive rail-top">+</div><div className="breadboard-rail negative rail-top-negative">−</div><div className="breadboard-rail positive rail-bottom">+</div><div className="breadboard-rail negative rail-bottom-negative">−</div><div className="breadboard-hole-panel top-panel"><div className="breadboard-holes">{Array.from({ length: 240 }, (_, index) => <span key={`top-${index}`} />)}</div></div><div className="breadboard-channel" /><div className="breadboard-hole-panel bottom-panel"><div className="breadboard-holes">{Array.from({ length: 240 }, (_, index) => <span key={`bottom-${index}`} />)}</div></div><BreadboardWiring enabled={selected.includes("Jumper wires")} projectId={projectId} /><div className="breadboard-parts">{selected.map((component, index) => <BreadboardComponent key={component} name={component} index={index} active={circuitActive} trafficStep={trafficStep} projectId={projectId} />)}</div><div className={powered ? "board-power-indicator live" : "board-power-indicator"}>9V {powered ? "LIVE" : "OFF"}</div></section><section className={complete ? "circuit-status ready" : "circuit-status"} aria-live="polite"><span className="experiment-label">2. Circuit check</span><h2>{complete ? (circuitActive ? "Circuit running" : "Circuit ready") : `${selected.length} of ${project.components.length} components selected`}</h2><p>{complete ? circuitMessage(project, powered, sensorValue, alarmPressed) : "Choose the remaining parts from the component tray to complete the circuit."}</p>{complete && <CircuitControls projectId={projectId} powered={powered} setPowered={setPowered} sensorValue={sensorValue} setSensorValue={setSensorValue} alarmPressed={alarmPressed} setAlarmPressed={setAlarmPressed} />}</section></main></div>
  </section>;
}
