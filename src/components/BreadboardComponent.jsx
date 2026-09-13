const positions = [
  [12, 31], [34, 27], [55, 49], [82, 31], [72, 70], [38, 70], [61, 70], [82, 71], [50, 49],
];

const projectPlacements = {
  "led-blinker": { battery: [14, 32], ic: [52, 49], led: [82, 31], resistor: [72, 70], capacitor: [38, 70], jumper: [60, 79] },
  "automatic-night-light": { battery: [14, 32], ldr: [31, 30], transistor: [66, 33], led: [82, 32], jumper: [60, 79] },
  "buzzer-alarm": { battery: [14, 32], button: [40, 31], buzzer: [80, 45], resistor: [62, 70], jumper: [60, 79] },
  "traffic-light": { battery: [14, 32], jumper: [58, 79] },
  "temperature-indicator": { battery: [14, 32], thermistor: [31, 30], transistor: [66, 33], led: [82, 32], jumper: [60, 79] },
};

function placementFor(name, type, projectId, index) {
  if (projectId === "automatic-night-light" || projectId === "temperature-indicator") {
    if (name.includes("10kΩ")) return [45, 30];
    if (name.includes("220Ω")) return [72, 70];
  }
  if (projectId === "traffic-light") {
    if (name.includes("555")) return [48, 49];
    if (name.includes("4017")) return [68, 49];
    if (name.includes("Red LED")) return [82, 28];
    if (name.includes("Amber LED")) return [88, 45];
    if (name.includes("Green LED")) return [84, 62];
    if (type === "resistor") return [35, 70];
  }
  const projectPosition = projectPlacements[projectId]?.[type];
  if (projectPosition) return projectPosition;
  return positions[index % positions.length];
}

function classForPart(name) {
  const value = name.toLowerCase();
  if (value.includes("battery")) return "battery";
  if (value.includes("jumper")) return "jumper";
  if (value.includes("resistor")) return "resistor";
  if (value.includes("led")) return "led";
  if (value.includes("capacitor")) return "capacitor";
  if (value.includes("timer") || value.includes("counter")) return "ic";
  if (value.includes("buzzer")) return "buzzer";
  if (value.includes("button")) return "button";
  if (value.includes("ldr")) return "ldr";
  if (value.includes("thermistor")) return "thermistor";
  if (value.includes("transistor")) return "transistor";
  return "module";
}

export default function BreadboardComponent({ name, index, active, trafficStep, projectId }) {
  if (name === "Breadboard") return null;
  const type = classForPart(name);
  const [left, top] = placementFor(name, type, projectId, index);
  const ledColor = name.toLowerCase().includes("amber") ? "#f4a61e" : name.toLowerCase().includes("green") ? "#31b96d" : "#e64f4f";
  const trafficLed = name.toLowerCase().includes("red led") ? 0 : name.toLowerCase().includes("amber led") ? 1 : name.toLowerCase().includes("green led") ? 2 : null;
  const lit = active && (trafficLed === null || trafficLed === trafficStep);
  return (
    <div
      className={`placed-part ${type}${lit ? " powered" : ""}`}
      style={{ "--left": `${left}%`, "--top": `${top}%`, "--led-color": ledColor }}
      title={name}
      aria-label={`${name} placed on breadboard`}
    >
      {type === "resistor" && <><i /><b /><b /><b /><i /></>}
      {type === "ic" && <><strong>{name.includes("555") ? "555" : "4017"}</strong><div className="ic-pins">{Array.from({ length: 14 }, (_, pin) => <i key={pin} />)}</div></>}
      {type === "led" && <><b /><i /><i /></>}
      {type === "capacitor" && <><b>+</b><i /><i /></>}
      {type === "battery" && <><b>9V</b><i /></>}
      {type === "jumper" && <span className="jumper-label">wired</span>}
      {type === "buzzer" && <b>+</b>}
      {type === "button" && <b />}
      {type === "ldr" && <b>☀</b>}
      {type === "thermistor" && <b>NTC</b>}
      {type === "transistor" && <b>NPN</b>}
      {type === "module" && <b>{name}</b>}
    </div>
  );
}
