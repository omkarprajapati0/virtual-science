const circuits = {
  "led-blinker": [
    ["red", "M14 32 V8 H52 V42"], ["red", "M52 8 V42 H57"],
    ["black", "M16 35 V92 H48 V56"], ["black", "M48 92 H77 V37"],
    ["orange", "M48 43 V37 H55"], ["yellow", "M48 55 V69 H38"],
    ["yellow", "M38 69 V91"], ["green", "M57 47 H71 V69 H78 V35"],
    ["blue", "M82 37 V92"], ["violet", "M55 54 H48"],
  ],
  "automatic-night-light": [
    ["red", "M14 32 V8 H45 V42"], ["black", "M16 35 V92 H55 V57"],
    ["green", "M31 30 V43 H47 V54"], ["yellow", "M45 8 V30 H31"],
    ["orange", "M48 55 H66 V33 H80"], ["blue", "M82 36 V92"],
  ],
  "buzzer-alarm": [
    ["red", "M14 32 V8 H40 V31"], ["orange", "M42 32 H66 V31"],
    ["green", "M68 31 H80 V45"], ["black", "M82 45 V92 H16 V35"],
  ],
  "traffic-light": [
    ["red", "M14 32 V8 H48 V42"], ["black", "M16 35 V92 H48 V56"],
    ["violet", "M56 47 H65 V47 H68"], ["green", "M75 47 H82 V28"],
    ["yellow", "M75 50 H86 V49 H88 V45"], ["red", "M75 53 H80 V67 H84 V62"],
    ["blue", "M84 30 V92"], ["blue", "M88 47 V92"], ["blue", "M84 64 V92"],
    ["orange", "M48 55 V70 H35 V92"],
  ],
  "temperature-indicator": [
    ["red", "M14 32 V8 H45 V42"], ["black", "M16 35 V92 H55 V57"],
    ["orange", "M31 30 V44 H47 V54"], ["yellow", "M45 8 V30 H31"],
    ["green", "M48 55 H66 V33 H80"], ["blue", "M82 36 V92"],
  ],
};

export default function BreadboardWiring({ enabled, projectId }) {
  if (!enabled) return null;
  const paths = circuits[projectId] || circuits["led-blinker"];

  return <svg className="breadboard-wiring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="Circuit connections">
    {paths.map(([color, path], index) => <path className={`wire wire-${color}`} d={path} key={`${color}-${index}`} />)}
    {paths.flatMap(([, path], index) => {
      const point = path.match(/^M([\d.]+) ([\d.]+)/);
      return point ? [<circle cx={point[1]} cy={point[2]} r="1.05" key={`joint-${index}`} />] : [];
    })}
  </svg>;
}
