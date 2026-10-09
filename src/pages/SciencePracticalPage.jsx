import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { sciencePracticals } from "../data/activityCatalog.js";
import PracticalSimulation from "../components/PracticalSimulation.jsx";

const procedures = {
  "projectile-motion": ["Set the launch speed.", "Choose a launch angle.", "Observe the trajectory and landing point.", "Compare the range at several angles."],
  "hookes-law": ["Choose a spring constant.", "Apply a known force.", "Read the extension.", "Repeat and check whether F/x stays constant."],
  "lens-formula": ["Set the lens focal length.", "Position the object beyond the focal point.", "Locate the focused image.", "Compare object and image distances."],
  "wave-on-string": ["Set the wavelength.", "Increase the driving frequency.", "Observe the moving wave pattern.", "Calculate speed using v = fλ."],
  "specific-heat": ["Set the sample mass.", "Apply a temperature rise.", "Observe the heating model.", "Calculate the energy transferred."],
  "boyles-law": ["Set the initial gas pressure.", "Move the piston to change volume.", "Read the new pressure gauge value.", "Check whether pressure × volume stays constant."],
  "reaction-rate": ["Set reactant concentration.", "Set the solution temperature.", "Observe the bubble frequency.", "Compare one variable at a time."],
  electrolysis: ["Select the supply voltage.", "Run the process for a chosen time.", "Observe gas at both electrodes.", "Confirm that hydrogen volume is twice oxygen volume."],
  filtration: ["Choose the particle size.", "Select the filter pore size.", "Observe the filtrate and residue.", "Use a smaller pore size if particles pass through."],
  "ph-indicator": ["Add the selected acid volume.", "Add the selected base volume.", "Observe the indicator colour and pH marker.", "Adjust both volumes to approach neutral pH."],
};

export default function SciencePracticalPage() {
  const { activityId } = useParams();
  // Each practical owns its inputs, readings and animation state.
  return <PracticalSession key={activityId} activityId={activityId} />;
}

function PracticalSession({ activityId }) {
  const activity = sciencePracticals.find((item) => item.id === activityId);
  const [values, setValues] = useState(
    () => Object.fromEntries(activity?.controls.map((control) => [control.key, control.initial]) || []),
  );

  const result = useMemo(() => activity?.calculate(values), [activity, values]);
  const resetValues = () => setValues(Object.fromEntries(activity.controls.map((control) => [control.key, control.initial])));

  if (!activity) {
    return <section className="section container"><h1>Practical not found</h1><Link className="button" to="/virtual-lab">Return to activities</Link></section>;
  }

  return (
    <section className="section container practical-page">
      <Link className="back-link" to="/virtual-lab">← All activities</Link>
      <header className="practical-header">
        <div><p className="eyebrow">{activity.subject} · {activity.category}</p><h1>{activity.title}</h1><p className="muted">{activity.description}</p></div>
        <span className="virtual-lab-badge">{activity.duration}</span>
      </header>
      <div className="practical-layout">
        <aside className="practical-guide"><span className="experiment-label">Learning objective</span><p>{activity.objective}</p><span className="experiment-label">Working model</span><div className="experiment-formula">{activity.formula}</div><span className="experiment-label">Procedure</span><ol>{procedures[activity.id].map((step) => <li key={step}>{step}</li>)}</ol></aside>
        <main className="practical-workspace">
          <section className={`practical-visual ${activity.tone}`}><PracticalSimulation activity={activity} values={values} /></section>
          <section className="experiment-controls"><div className="experiment-section-heading"><div><span className="experiment-label">Controls</span><h2>Set up the practical</h2></div><span className="control-state">Live calculation</span></div><div className="control-grid">{activity.controls.map((control) => <label className="range-control" key={control.key}><span>{control.label} <strong>{values[control.key]} {control.unit}</strong></span><input aria-label={control.label} type="range" min={control.min} max={control.max} step={control.step} value={values[control.key]} onChange={(event) => setValues((current) => ({ ...current, [control.key]: Number(event.target.value) }))} /></label>)}</div><div className="experiment-action-row"><button className="button button-secondary" type="button" onClick={resetValues}>Reset practical</button></div></section>
          <section className="practical-result" aria-live="polite"><span className="experiment-label">Observation</span><h2>{result.label}: <strong>{result.value} {result.unit}</strong></h2><p>{result.insight}</p></section>
        </main>
      </div>
    </section>
  );
}
