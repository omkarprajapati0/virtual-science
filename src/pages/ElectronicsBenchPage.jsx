import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ElectronicsBenchSimulation from "../components/ElectronicsBenchSimulation.jsx";
import { electronicsPracticals } from "../data/activityCatalog.js";

const procedures = {
  "resistor-networks": ["Select series or parallel connection.", "Set both resistor values.", "Apply the DC supply.", "Compare equivalent resistance and circuit current."],
  "capacitor-charging": ["Set the supply, resistance, and capacitance.", "Move elapsed time from zero.", "Observe the voltage rise on the curve.", "Compare the reading at one time constant."],
  "diode-characteristics": ["Set the series resistance.", "Increase supply voltage gradually.", "Observe the current near 0.7 V.", "Record the conducting and blocking regions."],
  "logic-gates": ["Choose a logic gate.", "Set input A and input B.", "Observe output lamp Y.", "Test all four input combinations."],
  "transistor-switch": ["Set the base resistance.", "Increase the input voltage.", "Observe base current.", "Identify cutoff and saturation states."],
};

export default function ElectronicsBenchPage() {
  const { experimentId } = useParams();
  // Each practical owns its inputs, readings and animation state.
  return <PracticalSession key={experimentId} experimentId={experimentId} />;
}

function PracticalSession({ experimentId }) {
  const activity = electronicsPracticals.find((item) => item.id === experimentId);
  const [values, setValues] = useState(() => Object.fromEntries(activity?.controls.map((control) => [control.key, control.initial]) || []));
  const [readings, setReadings] = useState([]);
  const result = useMemo(() => activity?.calculate(values), [activity, values]);

  if (!activity) return <section className="section container"><h1>Electronics experiment not found</h1><Link className="button" to="/virtual-lab">Return to activities</Link></section>;
  const reset = () => setValues(Object.fromEntries(activity.controls.map((control) => [control.key, control.initial])));
  const setupSummary = activity.controls.map((control) => `${control.label}: ${control.options ? control.options[values[control.key]] : `${values[control.key]} ${control.unit}`}`).join(" · ");
  const recordReading = () => setReadings((current) => [{ setup: setupSummary, result: `${result.label}: ${result.value} ${result.unit}` }, ...current].slice(0, 4));

  return <section className="section container practical-page electronics-bench-page">
    <Link className="back-link" to="/virtual-lab">← All activities</Link>
    <header className="practical-header"><div><p className="eyebrow">ELECTRONICS · {activity.category}</p><h1>{activity.title}</h1><p className="muted">{activity.description}</p></div><span className="virtual-lab-badge">Instrument bench · {activity.duration}</span></header>
    <div className="practical-layout"><aside className="practical-guide"><span className="experiment-label">Learning objective</span><p>{activity.objective}</p><span className="experiment-label">Working model</span><div className="experiment-formula">{activity.formula}</div><span className="experiment-label">Procedure</span><ol>{procedures[activity.id].map((step) => <li key={step}>{step}</li>)}</ol></aside><main className="practical-workspace"><section className={`electronics-bench-stage ${activity.tone}`}><ElectronicsBenchSimulation activity={activity} values={values} result={result}/></section><section className="experiment-controls"><div className="experiment-section-heading"><div><span className="experiment-label">Controls</span><h2>Operate the instrument bench</h2></div><span className="control-state">Live measurement</span></div><div className="control-grid">{activity.controls.map((control) => control.options ? <label className="range-control" key={control.key}><span>{control.label} <strong>{control.options[values[control.key]]}</strong></span><select aria-label={control.label} value={values[control.key]} onChange={(event) => setValues((current) => ({ ...current, [control.key]: Number(event.target.value) }))}>{control.options.map((option, index) => <option value={index} key={option}>{option}</option>)}</select></label> : <label className="range-control" key={control.key}><span>{control.label} <strong>{values[control.key]} {control.unit}</strong></span><input aria-label={control.label} type="range" min={control.min} max={control.max} step={control.step} value={values[control.key]} onChange={(event) => setValues((current) => ({ ...current, [control.key]: Number(event.target.value) }))}/></label>)}</div><div className="experiment-action-row"><button className="button" type="button" onClick={recordReading}>Record reading</button><button className="button button-secondary" type="button" onClick={reset}>Reset experiment</button></div></section><section className="practical-result" aria-live="polite"><span className="experiment-label">Observation</span><h2>{result.label}: <strong>{result.value} {result.unit}</strong></h2><p className="electronics-secondary-result">{result.secondary}</p><p>{result.insight}</p></section>{readings.length > 0 && <section className="electronics-readings"><div className="experiment-section-heading"><div><span className="experiment-label">Lab record</span><h2>Recorded readings</h2></div><button className="text-button" type="button" onClick={() => setReadings([])}>Clear</button></div><div className="reading-list">{readings.map((reading, index) => <div className="reading-row" key={`${reading.setup}-${index}`}><span>Trial {readings.length - index}</span><p>{reading.setup}</p><strong>{reading.result}</strong></div>)}</div></section>}</main></div>
  </section>;
}
