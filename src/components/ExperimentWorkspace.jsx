export default function ExperimentWorkspace({
  phase,
  subject,
  title,
  intro,
  objective,
  theory,
  equipment,
  procedure,
  simulation,
  controls,
  liveValues,
  result,
}) {
  return (
    <section className="section container pendulum-page experiment-workspace-page">
      <header className="pendulum-header">
        <div>
          <p className="eyebrow">
            PHASE {phase} / {subject}
          </p>
          <h1>{title}</h1>
          <p className="muted pendulum-lead">{intro}</p>
        </div>
        <div className="virtual-lab-badge">Interactive experiment</div>
      </header>
      <div className="pendulum-workspace">
        <aside className="experiment-sidebar">
          <section className="experiment-section">
            <span className="experiment-label">Objective</span>
            <p>{objective}</p>
          </section>
          <section className="experiment-section">
            <span className="experiment-label">Theory</span>
            {theory}
          </section>
          <section className="experiment-section">
            <span className="experiment-label">Equipment</span>
            <p>{equipment}</p>
          </section>
          <section className="experiment-section">
            <span className="experiment-label">Procedure</span>
            <ol className="experiment-procedure">
              {procedure.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
        </aside>
        <main className="experiment-main">
          <div
            className="experiment-simulation"
            aria-label={`${title} simulation`}
          >
            {simulation}
          </div>
          {controls}
          {liveValues}
          {result}
        </main>
      </div>
    </section>
  );
}
