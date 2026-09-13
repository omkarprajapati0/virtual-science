function PendulumArtwork() {
  return (
    <svg viewBox="0 0 180 130" role="img" aria-label="Swinging pendulum">
      <path className="art-stroke" d="M52 24h76M90 24v9" />
      <path className="art-guide" d="M45 99a64 64 0 0 0 90 0" />
      <g className="pendulum-art-motion">
        <path className="art-stroke" d="M90 30v60" />
        <circle className="art-fill" cx="90" cy="98" r="10" />
      </g>
    </svg>
  );
}

function CircuitArtwork() {
  return (
    <svg viewBox="0 0 180 130" role="img" aria-label="Electrical circuit">
      <path className="art-stroke" d="M30 36h28m64 0h28v66H30V36" />
      <path className="art-accent" d="M58 36l6-9 10 18 10-18 10 18 10-18 10 18 8-9" />
      <path className="art-stroke" d="M75 94h30M82 86v16M98 81v26" />
      <circle className="art-fill-soft" cx="30" cy="69" r="4" />
      <circle className="art-fill-soft" cx="150" cy="69" r="4" />
    </svg>
  );
}

function PrismArtwork() {
  return (
    <svg viewBox="0 0 180 130" role="img" aria-label="Light passing through a prism">
      <path className="art-prism" d="M88 20 54 104h68L88 20Z" />
      <path className="art-light" d="M15 62h55" />
      <path className="art-ray ray-one" d="m96 62 62-24" />
      <path className="art-ray ray-two" d="m96 64 66-7" />
      <path className="art-ray ray-three" d="m96 66 64 12" />
      <path className="art-ray ray-four" d="m96 68 57 28" />
    </svg>
  );
}

function TitrationArtwork() {
  return (
    <svg viewBox="0 0 180 130" role="img" aria-label="Burette above a flask">
      <path className="art-stroke" d="M47 16v98M47 31h38M47 86h44" />
      <path className="art-glass" d="M76 15h18v57l-4 8H80l-4-8V15Z" />
      <path className="art-accent" d="M80 24h10v43H80z" />
      <path className="art-stroke" d="M85 80v10" />
      <circle className="art-drop" cx="85" cy="96" r="3" />
      <path className="art-glass" d="M76 100v7l-17 16h52l-17-16v-7" />
      <path className="art-solution" d="M66 115h38l7 8H59l7-8Z" />
    </svg>
  );
}

export default function ExperimentArtwork({ experimentId }) {
  const artwork = {
    pendulum: <PendulumArtwork />,
    "ohms-law": <CircuitArtwork />,
    refraction: <PrismArtwork />,
    titration: <TitrationArtwork />,
  };

  return artwork[experimentId] || null;
}
