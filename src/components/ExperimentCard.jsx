import ExperimentArtwork from "./ExperimentArtwork.jsx";

export default function ExperimentCard({ experiment, onSelect }) {
  return (
    <article className="experiment-card">
      <div className={`experiment-art ${experiment.tone}`} aria-hidden="true">
        <span className="art-grid" />
        <div className="subject-animation">
          <ExperimentArtwork experimentId={experiment.id} />
        </div>
        <span className="art-caption">{experiment.category}</span>
      </div>

      <div className="card-body">
        <div className="card-meta">
          <span>{experiment.subject} · Beginner</span>
          <span>{experiment.duration}*</span>
        </div>

        <h3>{experiment.title}</h3>

        <p>{experiment.description}</p>

        <button
          type="button"
          className="text-button"
          onClick={() => onSelect(experiment)}
        >
          View overview <span aria-hidden="true">↗</span>
        </button>
      </div>
    </article>
  );
}
