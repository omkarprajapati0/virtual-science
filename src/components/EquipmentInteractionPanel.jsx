import { Link } from "react-router-dom";

export default function EquipmentInteractionPanel({ equipment, onClear }) {
  if (!equipment) {
    return (
      <aside className="equipment-interaction-panel" aria-live="polite">
        <span className="equipment-panel-label">Object interaction</span>
        <h2>Select a laboratory object</h2>
        <p>Point at or click an illuminated station to inspect its equipment.</p>
      </aside>
    );
  }

  return (
    <aside
      className="equipment-interaction-panel equipment-interaction-panel-active"
      aria-live="polite"
    >
      <div className="equipment-panel-heading">
        <span className="equipment-panel-label">Selected equipment</span>
        <button
          type="button"
          className="equipment-clear-button"
          onClick={onClear}
        >
          Clear
        </button>
      </div>
      <h2>{equipment.name}</h2>
      <p>{equipment.description}</p>
      <div className="equipment-interaction-status">
        <span className="equipment-status-dot" aria-hidden="true" />
        <span>{equipment.prompt}</span>
      </div>
      {equipment.id === "pendulum" && (
        <Link className="button equipment-action" to="/virtual-lab/pendulum">
          Open Simple Pendulum
        </Link>
      )}
      {equipment.id === "resistor" && (
        <Link className="button equipment-action" to="/virtual-lab/ohms-law">
          Open Ohm&apos;s Law
        </Link>
      )}
      {equipment.id === "prism" && (
        <Link className="button equipment-action" to="/virtual-lab/refraction">
          Open Refraction
        </Link>
      )}
      {(equipment.id === "beaker" || equipment.id === "flask") && (
        <Link className="button equipment-action" to="/virtual-lab/titration">
          Open Titration
        </Link>
      )}
      {!["pendulum", "resistor", "prism", "beaker", "flask"].includes(
        equipment.id,
      ) && (
        <button type="button" className="button equipment-action" disabled>
          Experiment controls coming in later phases
        </button>
      )}
    </aside>
  );
}
