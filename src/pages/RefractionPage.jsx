import { useState } from "react";
import ExperimentWorkspace from "../components/ExperimentWorkspace.jsx";
import RefractionSimulation from "../components/RefractionSimulation.jsx";
import QuizLaunchButton from "../components/QuizLaunchButton.jsx";
import {
  calculateRefractionAngle,
  GLASS_REFRACTIVE_INDEX,
} from "../experiments/refraction.js";

const format = (value) => Number(value).toFixed(1);

export default function RefractionPage() {
  const [incidenceAngle, setIncidenceAngle] = useState(35);
  const refractionAngle = calculateRefractionAngle(incidenceAngle);

  const controls = (
    <section
      className="experiment-controls"
      aria-labelledby="refraction-controls-title"
    >
      <div className="experiment-section-heading">
        <div>
          <span className="experiment-label">Controls</span>
          <h2 id="refraction-controls-title">Aim the light ray</h2>
        </div>
        <span className="control-state">Live ray</span>
      </div>
      <div className="control-grid control-grid-single">
        <label className="range-control">
          <span>
            Angle of incidence <strong>{format(incidenceAngle)}°</strong>
          </span>
          <input
            aria-label="Angle of incidence"
            type="range"
            min="5"
            max="80"
            step="1"
            value={incidenceAngle}
            onChange={(event) => setIncidenceAngle(Number(event.target.value))}
          />
        </label>
      </div>
    </section>
  );
  const liveValues = (
    <section
      className="live-values-panel"
      aria-labelledby="refraction-values-title"
    >
      <div className="experiment-section-heading">
        <div>
          <span className="experiment-label">Live values</span>
          <h2 id="refraction-values-title">Ray measurements</h2>
        </div>
        <span className="gravity-note">Snell&apos;s law</span>
      </div>
      <div className="live-values-grid live-values-grid-three">
        <div>
          <span>Incidence angle</span>
          <strong>{format(incidenceAngle)}°</strong>
        </div>
        <div>
          <span>Refraction angle</span>
          <strong>{format(refractionAngle)}°</strong>
        </div>
        <div>
          <span>Glass index</span>
          <strong>{GLASS_REFRACTIVE_INDEX}</strong>
        </div>
      </div>
    </section>
  );
  const result = (
    <section
      className="experiment-result experiment-result-complete"
      aria-live="polite"
    >
      <div>
        <span className="experiment-label">Result</span>
        <h2>Ray refracted</h2>
        <p>
          The ray bends toward the normal as it enters the denser glass prism.
        </p>
      </div>
      <div className="experiment-result-actions">
        <span className="result-equation">
          {format(refractionAngle)}° inside glass
        </span>
        <QuizLaunchButton experimentId="refraction" />
      </div>
    </section>
  );

  return (
    <ExperimentWorkspace
      phase="7"
      subject="PHYSICS"
      title="Refraction Through Prism"
      intro="Change the incoming ray and observe how glass changes its direction."
      objective="Compare the incident and refracted angles as light passes from air into glass."
      theory={
        <>
          <p>
            Light changes direction when it crosses between materials with
            different refractive indices.
          </p>
          <div className="experiment-formula">n₁ sin θ₁ = n₂ sin θ₂</div>
          <p className="experiment-note">
            Air n₁ = 1.0 · Glass n₂ = {GLASS_REFRACTIVE_INDEX}
          </p>
        </>
      }
      equipment="Light ray, glass prism, normal line, and angle scale."
      procedure={[
        "Set the angle of incidence.",
        "Observe the red incident ray and amber refracted ray.",
        "Compare both live angle values.",
        "Move the angle again to see the bend change.",
      ]}
      simulation={
        <RefractionSimulation
          incidenceAngle={incidenceAngle}
          refractionAngle={refractionAngle}
        />
      }
      controls={controls}
      liveValues={liveValues}
      result={result}
    />
  );
}
