import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import EngineeringProjectSimulation from "../components/EngineeringProjectSimulation.jsx";
import { engineeringProjects } from "../data/engineeringProjects.js";

const defaultsFor = (project) => Object.fromEntries(project?.controls.map((control) => [control.key, control.initial]) || []);

export default function EngineeringProjectPage() {
  const { projectId } = useParams();
  // Each practical owns its inputs, readings and animation state.
  return <PracticalSession key={projectId} projectId={projectId} />;
}

function PracticalSession({ projectId }) {
  const project = engineeringProjects.find((item) => item.id === projectId);
  const [values, setValues] = useState(() => defaultsFor(project));
  const [readings, setReadings] = useState([]);
  const result = useMemo(() => project?.calculate(values), [project, values]);
  if (!project) return <section className="section container"><h1>Engineering project not found</h1><Link className="button" to="/virtual-lab">Return to activities</Link></section>;

  const update = (control, rawValue) => setValues((current) => {
    const next = { ...current, [control.key]: Number(rawValue) };
    if (control.key === "size" && next.target > next.size) next.target = next.size;
    return next;
  });
  const setup = project.controls.map((control) => `${control.label}: ${control.options ? control.options[values[control.key]] : `${values[control.key]} ${control.unit}`}`).join(" · ");
  const record = () => setReadings((current) => [{ setup, result: `${result.label}: ${result.value} ${result.unit}` }, ...current].slice(0, 4));

  return <section className="section container practical-page engineering-project-page">
    <Link className="back-link" to="/virtual-lab">← All activities</Link>
    <header className="practical-header"><div><p className="eyebrow">{project.department.toUpperCase()} · {project.category.toUpperCase()}</p><h1>{project.title}</h1><p className="muted">{project.description}</p></div><span className="virtual-lab-badge">Interactive project · {project.duration}</span></header>
    <div className="practical-layout"><aside className="practical-guide"><span className="experiment-label">Learning objective</span><p>{project.objective}</p><span className="experiment-label">Working model</span><div className="experiment-formula">{project.formula}</div><span className="experiment-label">Procedure</span><ol>{project.procedure.map((step) => <li key={step}>{step}</li>)}</ol></aside><main className="practical-workspace"><section className={`engineering-project-stage ${project.tone}`}><EngineeringProjectSimulation project={project} values={values} result={result}/></section><section className="experiment-controls"><div className="experiment-section-heading"><div><span className="experiment-label">Controls</span><h2>Operate the model</h2></div><span className="control-state">Live simulation</span></div><div className="control-grid">{project.controls.map((control) => control.options ? <label className="range-control" key={control.key}><span>{control.label} <strong>{control.options[values[control.key]]}</strong></span><select aria-label={control.label} value={values[control.key]} onChange={(event) => update(control, event.target.value)}>{control.options.map((option, index) => <option value={index} key={option}>{option}</option>)}</select></label> : <label className="range-control" key={control.key}><span>{control.label} <strong>{values[control.key]} {control.unit}</strong></span><input aria-label={control.label} type="range" min={control.min} max={control.key === "target" ? values.size : control.max} step={control.step} value={values[control.key]} onChange={(event) => update(control, event.target.value)}/></label>)}</div><div className="experiment-action-row"><button className="button" type="button" onClick={record}>Record observation</button><button className="button button-secondary" type="button" onClick={() => setValues(defaultsFor(project))}>Reset project</button></div></section><section className="practical-result" aria-live="polite"><span className="experiment-label">Calculated result</span><h2>{result.label}: <strong>{result.value} {result.unit}</strong></h2><p className="electronics-secondary-result">{result.secondary}</p><p>{result.insight}</p></section>{readings.length > 0 && <section className="electronics-readings"><div className="experiment-section-heading"><div><span className="experiment-label">Project record</span><h2>Recorded observations</h2></div><button className="text-button" type="button" onClick={() => setReadings([])}>Clear</button></div><div className="reading-list">{readings.map((reading, index) => <div className="reading-row" key={`${reading.setup}-${index}`}><span>Trial {readings.length - index}</span><p>{reading.setup}</p><strong>{reading.result}</strong></div>)}</div></section>}</main></div>
  </section>;
}
