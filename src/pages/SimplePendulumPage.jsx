import { useState } from "react";
import PendulumSimulation from "../components/PendulumSimulation.jsx";
import QuizLaunchButton from "../components/QuizLaunchButton.jsx";
import {
  calculatePeriod,
  DEFAULT_PENDULUM,
  GRAVITY,
} from "../experiments/simplePendulum.js";

function formatValue(value, digits = 2) {
  return Number(value).toFixed(digits);
}

export default function SimplePendulumPage() {
  const [length, setLength] = useState(DEFAULT_PENDULUM.length);
  const [mass, setMass] = useState(DEFAULT_PENDULUM.mass);
  const [angle, setAngle] = useState(DEFAULT_PENDULUM.angle);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const period = calculatePeriod(length);

  const startExperiment = () => {
    if (completed) {
      setElapsed(0);
      setCompleted(false);
      setResetKey((value) => value + 1);
    }
    setRunning(true);
  };

  const pauseExperiment = () => setRunning(false);

  const resetExperiment = () => {
    setRunning(false);
    setCompleted(false);
    setElapsed(0);
    setResetKey((value) => value + 1);
  };

  return (
    <section className="section container pendulum-page">
      <header className="pendulum-header">
        <div>
          <p className="eyebrow">PHYSICS / MECHANICS</p>
          <h1>Simple Pendulum</h1>
          <p className="muted pendulum-lead">
            Investigate how the length of a pendulum changes its time period.
          </p>
        </div>
        <div className="virtual-lab-badge">Interactive experiment</div>
      </header>

      <div className="pendulum-workspace">
        <aside className="experiment-sidebar">
          <section className="experiment-section">
            <span className="experiment-label">Objective</span>
            <p>
              Measure the time period of a simple pendulum and compare it with
              the theoretical model.
            </p>
          </section>
          <section className="experiment-section">
            <span className="experiment-label">Theory</span>
            <p>
              For small angles, the time period depends on length and gravity,
              not on the bob&apos;s mass.
            </p>
            <div className="experiment-formula">T = 2π√(L / g)</div>
            <p className="experiment-note">g = {GRAVITY} m/s²</p>
          </section>
          <section className="experiment-section">
            <span className="experiment-label">Equipment</span>
            <p>Stand, string, bob, ruler, and timer.</p>
          </section>
          <section className="experiment-section">
            <span className="experiment-label">Procedure</span>
            <ol className="experiment-procedure">
              <li>Set the length, mass, and initial angle.</li>
              <li>Start the pendulum and observe the motion.</li>
              <li>Pause or reset the simulation as needed.</li>
              <li>Compare the live period with the theory.</li>
            </ol>
          </section>
        </aside>

        <main className="experiment-main">
          <div
            className="experiment-simulation"
            aria-label="3D simple pendulum simulation"
          >
            <PendulumSimulation
              angle={angle}
              elapsed={elapsed}
              length={length}
              onTick={setElapsed}
              onComplete={() => {
                setRunning(false);
                setCompleted(true);
              }}
              running={running}
              resetKey={resetKey}
              period={period}
            />
            <div className="simulation-caption">
              <span>{running ? "Pendulum running" : "Simulation paused"}</span>
              <span>{formatValue(elapsed)} s elapsed</span>
            </div>
          </div>

          <section
            className="experiment-controls"
            aria-labelledby="controls-title"
          >
            <div className="experiment-section-heading">
              <div>
                <span className="experiment-label">Controls</span>
                <h2 id="controls-title">Tune the setup</h2>
              </div>
              <span className="control-state">
                {running ? "Running" : "Ready"}
              </span>
            </div>
            <div className="control-grid">
              <label className="range-control">
                <span>
                  Length <strong>{formatValue(length)} m</strong>
                </span>
                <input
                  type="range"
                  min="0.5"
                  max="2.5"
                  step="0.1"
                  value={length}
                  onChange={(event) => setLength(Number(event.target.value))}
                />
              </label>
              <label className="range-control">
                <span>
                  Mass <strong>{formatValue(mass)} kg</strong>
                </span>
                <input
                  type="range"
                  min="0.1"
                  max="2"
                  step="0.1"
                  value={mass}
                  onChange={(event) => setMass(Number(event.target.value))}
                />
              </label>
              <label className="range-control">
                <span>
                  Initial angle <strong>{angle}°</strong>
                </span>
                <input
                  type="range"
                  min="5"
                  max="45"
                  step="1"
                  value={angle}
                  onChange={(event) => setAngle(Number(event.target.value))}
                />
              </label>
            </div>
            <div className="experiment-action-row">
              <button
                className="button"
                type="button"
                onClick={startExperiment}
                disabled={running}
              >
                Start
              </button>
              <button
                className="button button-secondary"
                type="button"
                onClick={pauseExperiment}
                disabled={!running}
              >
                Pause
              </button>
              <button
                className="button button-secondary"
                type="button"
                onClick={resetExperiment}
              >
                Reset
              </button>
            </div>
          </section>

          <section
            className="live-values-panel"
            aria-labelledby="live-values-title"
          >
            <div className="experiment-section-heading">
              <div>
                <span className="experiment-label">Live values</span>
                <h2 id="live-values-title">Current measurement</h2>
              </div>
              <span className="gravity-note">Small-angle model</span>
            </div>
            <div className="live-values-grid">
              <div>
                <span>Length</span>
                <strong>{formatValue(length)} m</strong>
              </div>
              <div>
                <span>Mass</span>
                <strong>{formatValue(mass)} kg</strong>
              </div>
              <div>
                <span>Angle</span>
                <strong>{angle}°</strong>
              </div>
              <div>
                <span>Time period</span>
                <strong>{formatValue(period)} s</strong>
              </div>
            </div>
          </section>

          <section
            className={`experiment-result ${completed ? "experiment-result-complete" : ""}`}
            aria-live="polite"
          >
            <div>
              <span className="experiment-label">Result</span>
              <h2>
                {completed
                  ? "Experiment Completed"
                  : "Run the simulation to complete the experiment"}
              </h2>
              <p>
                {completed
                  ? `The pendulum completed three theoretical cycles at ${formatValue(period)} seconds per cycle.`
                  : "The result will appear after three simulated cycles."}
              </p>
            </div>
            {completed ? (
              <QuizLaunchButton experimentId="pendulum" />
            ) : (
              <button className="button" type="button" disabled>
                Take Quiz
              </button>
            )}
          </section>
        </main>
      </div>
    </section>
  );
}
