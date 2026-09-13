import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

const experimentPaths = {
  pendulum: "/virtual-lab/pendulum",
  "ohms-law": "/virtual-lab/ohms-law",
  refraction: "/virtual-lab/refraction",
  titration: "/virtual-lab/titration",
};

export default function ExperimentDialog({ experiment, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (experiment) ref.current.showModal();
    else if (ref.current.open) ref.current.close();
  }, [experiment]);
  return (
    <dialog
      ref={ref}
      className="experiment-dialog"
      aria-labelledby="dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current.close();
      }}
    >
      <div className="dialog-content">
        {experiment && (
          <>
            <div className="dialog-top">
              <span className="badge">Interactive experiment</span>
              <button
                type="button"
                className="close-button"
                aria-label="Close overview"
                onClick={() => ref.current.close()}
              >
                ×
              </button>
            </div>
            <p className="eyebrow">
              {experiment.subject} / {experiment.category}
            </p>
            <h2 id="dialog-title">{experiment.title}</h2>
            <p>{experiment.description}</p>
            <h3>Learning objective</h3>
            <p>{experiment.objective}</p>
            <h3>Equipment</h3>
            <p>{experiment.equipment}</p>
            <div className="notice">
              Ready to explore? Open the activity to adjust variables, observe
              the simulation, and test your understanding.
            </div>
            <div className="dialog-actions">
              <Link
                className="button"
                to={experimentPaths[experiment.id]}
                onClick={() => ref.current.close()}
              >
                Perform activity <span aria-hidden="true">↗</span>
              </Link>
              <button
                className="button button-secondary"
                type="button"
                onClick={() => ref.current.close()}
              >
                Back to exploring
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
