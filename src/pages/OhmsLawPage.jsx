import { useState } from "react";
import ExperimentWorkspace from "../components/ExperimentWorkspace.jsx";
import OhmsLawSimulation from "../components/OhmsLawSimulation.jsx";
import QuizLaunchButton from "../components/QuizLaunchButton.jsx";
import { calculateCurrent } from "../experiments/ohmsLaw.js";

const format = (value) => Number(value).toFixed(2);

export default function OhmsLawPage() {
  const [voltage, setVoltage] = useState(6);
  const [resistance, setResistance] = useState(10);
  const [powered, setPowered] = useState(false);
  const current = calculateCurrent(voltage, resistance);

  const controls = (
    <section
      className="experiment-controls"
      aria-labelledby="ohms-controls-title"
    >
      <div className="experiment-section-heading">
        <div>
          <span className="experiment-label">Controls</span>
          <h2 id="ohms-controls-title">Adjust the circuit</h2>
        </div>
        <span className="control-state">{powered ? "Circuit powered" : "Switch open"}</span>
      </div>
      <div className="experiment-action-row"><button className="button" type="button" onClick={() => setPowered((value) => !value)}>{powered ? "Open switch" : "Close switch"}</button><button className="button button-secondary" type="button" onClick={() => { setVoltage(6); setResistance(10); setPowered(false); }}>Reset circuit</button></div>
      <div className="control-grid">
        <label className="range-control">
          <span>
            Voltage <strong>{format(voltage)} V</strong>
          </span>
          <input
            aria-label="Voltage"
            type="range"
            min="1"
            max="12"
            step="0.5"
            value={voltage}
            onChange={(event) => setVoltage(Number(event.target.value))}
          />
        </label>
        <label className="range-control">
          <span>
            Resistance <strong>{format(resistance)} Ω</strong>
          </span>
          <input
            aria-label="Resistance"
            type="range"
            min="1"
            max="50"
            step="1"
            value={resistance}
            onChange={(event) => setResistance(Number(event.target.value))}
          />
        </label>
      </div>
    </section>
  );

  const liveValues = (
    <section className="live-values-panel" aria-labelledby="ohms-values-title">
      <div className="experiment-section-heading">
        <div>
          <span className="experiment-label">Live values</span>
          <h2 id="ohms-values-title">Circuit measurement</h2>
        </div>
        <span className="gravity-note">V = I × R</span>
      </div>
      <div className="live-values-grid live-values-grid-three">
        <div>
          <span>Voltage</span>
          <strong>{format(voltage)} V</strong>
        </div>
        <div>
          <span>Resistance</span>
          <strong>{format(resistance)} Ω</strong>
        </div>
        <div>
          <span>Current</span>
          <strong>{format(powered ? current : 0)} A</strong>
        </div>
      </div>
    </section>
  );

  const result = (
    <section
      className={`experiment-result ${powered ? "experiment-result-complete" : ""}`}
      aria-live="polite"
    >
      <div>
        <span className="experiment-label">Result</span>
        <h2>{powered ? "Current measured" : "Close the switch to measure"}</h2>
        <p>
          {powered ? "The ammeter now shows the current predicted by V ÷ R." : "Set the supply and resistance, then close the switch to complete the circuit."}
        </p>
      </div>
      <div className="experiment-result-actions">
        <span className="result-equation">I = {format(powered ? current : 0)} A</span>
        {powered ? <QuizLaunchButton experimentId="ohms-law" /> : <button className="button" type="button" disabled>Take Quiz</button>}
      </div>
    </section>
  );

  return (
    <ExperimentWorkspace
      phase="7"
      subject="PHYSICS"
      title="Ohm's Law"
      intro="Explore how voltage and resistance determine current in a simple circuit."
      objective="Use a virtual circuit to observe the relationship between voltage, resistance, and current."
      theory={
        <>
          <p>
            Ohm&apos;s Law states that current is proportional to voltage and
            inversely proportional to resistance.
          </p>
          <div className="experiment-formula">V = I × R</div>
          <p className="experiment-note">I = V / R</p>
        </>
      }
      equipment="Battery, resistor, connecting wires, and ammeter."
      procedure={[
        "Set a voltage and resistance.",
        "Observe the animated circuit and current value.",
        "Change one variable and compare the result.",
        "Use V = I × R to explain the change.",
      ]}
      simulation={
        <OhmsLawSimulation
          voltage={voltage}
          resistance={resistance}
          current={current}
          powered={powered}
        />
      }
      controls={controls}
      liveValues={liveValues}
      result={result}
    />
  );
}
