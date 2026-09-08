import { useState } from "react";
import ExperimentWorkspace from "../components/ExperimentWorkspace.jsx";
import TitrationSimulation from "../components/TitrationSimulation.jsx";
import QuizLaunchButton from "../components/QuizLaunchButton.jsx";
import {
  calculateTitrationPh,
  getIndicatorColor,
  TITRATION_ENDPOINT,
} from "../experiments/titration.js";

const format = (value) => Number(value).toFixed(2);

export default function TitrationPage() {
  const [volume, setVolume] = useState(0);
  const [concentration, setConcentration] = useState(0.1);
  const [dripping, setDripping] = useState(false);
  const pH = calculateTitrationPh(volume);
  const solutionColor = getIndicatorColor(volume);
  const endpointDistance = Math.abs(volume - TITRATION_ENDPOINT);

  const addDrop = () => {
    setDripping(true);
    setVolume((value) =>
      Math.min(50, Number((value + concentration).toFixed(2))),
    );
    window.setTimeout(() => setDripping(false), 260);
  };
  const controls = (
    <section
      className="experiment-controls"
      aria-labelledby="titration-controls-title"
    >
      <div className="experiment-section-heading">
        <div>
          <span className="experiment-label">Controls</span>
          <h2 id="titration-controls-title">Deliver the titrant</h2>
        </div>
        <span className="control-state">
          {endpointDistance <= 1 ? "Endpoint zone" : "Before endpoint"}
        </span>
      </div>
      <div className="control-grid">
        <label className="range-control">
          <span>
            Burette volume <strong>{format(volume)} mL</strong>
          </span>
          <input
            type="range"
            aria-label="Burette volume"
            min="0"
            max="50"
            step="0.1"
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
          />
        </label>
        <label className="range-control">
          <span>
            Drop size <strong>{format(concentration)} mL</strong>
          </span>
          <input
            aria-label="Drop size"
            type="range"
            min="0.1"
            max="1"
            step="0.1"
            value={concentration}
            onChange={(event) => setConcentration(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="experiment-action-row">
        <button className="button" type="button" onClick={addDrop}>
          Add drop
        </button>
        <button
          className="button button-secondary"
          type="button"
          onClick={() => setVolume(0)}
        >
          Reset solution
        </button>
      </div>
    </section>
  );
  const liveValues = (
    <section
      className="live-values-panel"
      aria-labelledby="titration-values-title"
    >
      <div className="experiment-section-heading">
        <div>
          <span className="experiment-label">Live values</span>
          <h2 id="titration-values-title">Solution state</h2>
        </div>
        <span className="gravity-note">Indicator active</span>
      </div>
      <div className="live-values-grid live-values-grid-three">
        <div>
          <span>Volume delivered</span>
          <strong>{format(volume)} mL</strong>
        </div>
        <div>
          <span>Approx. pH</span>
          <strong>{format(pH)}</strong>
        </div>
        <div>
          <span>Endpoint</span>
          <strong>{TITRATION_ENDPOINT} mL</strong>
        </div>
      </div>
    </section>
  );
  const result = (
    <section
      className={`experiment-result ${endpointDistance <= 1 ? "experiment-result-complete" : ""}`}
      aria-live="polite"
    >
      <div>
        <span className="experiment-label">Result</span>
        <h2>
          {endpointDistance <= 1 ? "Endpoint detected" : "Continue titration"}
        </h2>
        <p>
          {endpointDistance <= 1
            ? "The indicator is changing color near neutralization."
            : "Add titrant and watch the pH and indicator color move toward the endpoint."}
        </p>
      </div>
      <div className="experiment-result-actions">
        <span
          className="result-color-swatch"
          style={{ backgroundColor: solutionColor }}
          aria-label={`Indicator color ${solutionColor}`}
        />
        <QuizLaunchButton experimentId="titration" />
      </div>
    </section>
  );

  return (
    <ExperimentWorkspace
      phase="7"
      subject="CHEMISTRY"
      title="Acid-Base Titration"
      intro="Deliver solution from the burette and watch the flask approach its neutralization endpoint."
      objective="Use controlled titrant delivery to observe volume, pH, and indicator color changes near the endpoint."
      theory={
        <>
          <p>
            As titrant is added, the solution moves toward neutralization. The
            indicator changes color near the endpoint.
          </p>
          <div className="experiment-formula">
            Endpoint ≈ {TITRATION_ENDPOINT} mL
          </div>
          <p className="experiment-note">
            The pH display is a simplified educational model.
          </p>
        </>
      }
      equipment="Burette, flask, indicator, acid solution, and base titrant."
      procedure={[
        "Choose a drop size.",
        "Add titrant with the burette control.",
        "Watch the volume and pH values change.",
        "Stop near the endpoint color change.",
      ]}
      simulation={
        <TitrationSimulation
          volume={volume}
          solutionColor={solutionColor}
          dripping={dripping}
        />
      }
      controls={controls}
      liveValues={liveValues}
      result={result}
    />
  );
}
