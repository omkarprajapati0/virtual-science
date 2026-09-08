import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { XR } from "@react-three/xr";
import * as THREE from "three";
import { LAB_EQUIPMENT } from "../data/labEquipment.js";
import { xrStore } from "../lib/xr.js";

const LAB_HALF_WIDTH = 10.2;
const LAB_HALF_DEPTH = 9.2;
const PLAYER_HEIGHT = 1.7;
const PLAYER_RADIUS = 0.6;
const INITIAL_POSITION = new THREE.Vector3(0, PLAYER_HEIGHT, 8.5);

const LAB_COLLISION_BOXES = [
  { x: -5.4, z: -3.2, w: 3.2, d: 2.2 },
  { x: 0, z: -3.2, w: 3.2, d: 2.2 },
  { x: 5.4, z: -3.2, w: 3.2, d: 2.2 },
  { x: -5.4, z: 3.2, w: 3.2, d: 2.2 },
  { x: 0, z: 3.2, w: 3.2, d: 2.2 },
  { x: 5.4, z: 3.2, w: 3.2, d: 2.2 },
  { x: -9.8, z: 8.2, w: 1.8, d: 1.2 },
  { x: 9.8, z: 8.2, w: 1.8, d: 1.2 },
  { x: -9.5, z: -8.2, w: 3.1, d: 1.1 },
  { x: 9.5, z: -8.2, w: 3.1, d: 1.1 },
];

function Wall({ position, size }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#eff4ec" />
    </mesh>
  );
}

function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[24, 22]} />
      <meshStandardMaterial color="#bfc9b3" roughness={0.9} metalness={0.05} />
    </mesh>
  );
}

function Ceiling() {
  return (
    <mesh position={[0, 6.1, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[24, 22]} />
      <meshStandardMaterial color="#f2f4ee" roughness={0.85} metalness={0.06} />
    </mesh>
  );
}

function LaboratoryTable({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.22, 1.4]} />
        <meshStandardMaterial color="#b38d6d" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 1.5, 0.12]} />
        <meshStandardMaterial color="#8f7b6d" roughness={0.85} />
      </mesh>
      <mesh position={[1.1, 0.45, 0.52]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 1.5, 0.12]} />
        <meshStandardMaterial color="#8f7b6d" roughness={0.85} />
      </mesh>
      <mesh position={[-1.1, 0.45, -0.52]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 1.5, 0.12]} />
        <meshStandardMaterial color="#8f7b6d" roughness={0.85} />
      </mesh>
      <mesh position={[1.1, 0.45, -0.52]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 1.5, 0.12]} />
        <meshStandardMaterial color="#8f7b6d" roughness={0.85} />
      </mesh>
      <mesh position={[-1.1, 0.45, 0.52]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 1.5, 0.12]} />
        <meshStandardMaterial color="#8f7b6d" roughness={0.85} />
      </mesh>
    </group>
  );
}

function Cabinet({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.6, 2.1, 0.8]} />
        <meshStandardMaterial color="#d7d9d0" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.4, 0.42]} castShadow>
        <boxGeometry args={[1.2, 0.7, 0.08]} />
        <meshStandardMaterial color="#adb6aa" />
      </mesh>
      <mesh position={[0, -0.35, 0.42]} castShadow>
        <boxGeometry args={[1.2, 0.7, 0.08]} />
        <meshStandardMaterial color="#adb6aa" />
      </mesh>
    </group>
  );
}

function Shelf({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.12, 0.64]} />
        <meshStandardMaterial color="#8e9086" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.12, 0.64]} />
        <meshStandardMaterial color="#8e9086" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.44, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.12, 0.64]} />
        <meshStandardMaterial color="#8e9086" roughness={0.75} />
      </mesh>
      <mesh position={[-1.05, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 1.5, 0.64]} />
        <meshStandardMaterial color="#6f756d" roughness={0.8} />
      </mesh>
      <mesh position={[1.05, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 1.5, 0.64]} />
        <meshStandardMaterial color="#6f756d" roughness={0.8} />
      </mesh>
    </group>
  );
}

function Chair({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.12, 0.9]} />
        <meshStandardMaterial color="#c9b18a" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.82, 0.52, 0.12]} />
        <meshStandardMaterial color="#d8c6a1" roughness={0.87} />
      </mesh>
      <mesh position={[0, 0.17, 0.35]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 0.7, 0.12]} />
        <meshStandardMaterial color="#8c7561" roughness={0.9} />
      </mesh>
      <mesh position={[-0.3, 0.17, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 0.7, 0.12]} />
        <meshStandardMaterial color="#8c7561" roughness={0.9} />
      </mesh>
      <mesh position={[0.3, 0.17, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 0.7, 0.12]} />
        <meshStandardMaterial color="#8c7561" roughness={0.9} />
      </mesh>
      <mesh position={[0.3, 0.17, 0.35]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 0.7, 0.12]} />
        <meshStandardMaterial color="#8c7561" roughness={0.9} />
      </mesh>
      <mesh position={[-0.3, 0.17, 0.35]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 0.7, 0.12]} />
        <meshStandardMaterial color="#8c7561" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.55]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.12, 0.12]} />
        <meshStandardMaterial color="#8c7561" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Beaker({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.55, 24]} />
        <meshStandardMaterial color="#d9eaf6" transparent opacity={0.7} />
      </mesh>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.18, 0.18, 24]} />
        <meshStandardMaterial
          color="#7ec5d8"
          emissive="#2c94b7"
          emissiveIntensity={0.15}
        />
      </mesh>
    </group>
  );
}

function Flask({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.18, 0.12, 0.55, 20]} />
        <meshStandardMaterial color="#dfe9f6" transparent opacity={0.72} />
      </mesh>
      <mesh position={[0, 0.45, 0]} castShadow>
        <sphereGeometry args={[0.18, 18, 18]} />
        <meshStandardMaterial color="#dfe9f6" transparent opacity={0.72} />
      </mesh>
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.17, 0.12, 18]} />
        <meshStandardMaterial
          color="#7cc3d6"
          emissive="#2b7d8f"
          emissiveIntensity={0.1}
        />
      </mesh>
    </group>
  );
}

function TestTube({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.62, 18]} />
        <meshStandardMaterial color="#dcecf6" transparent opacity={0.72} />
      </mesh>
      <mesh position={[0, -0.1, 0]} castShadow>
        <sphereGeometry args={[0.1, 18, 12]} />
        <meshStandardMaterial color="#dcecf6" transparent opacity={0.72} />
      </mesh>
      <mesh position={[0, -0.08, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.16, 18]} />
        <meshStandardMaterial
          color="#e7a95f"
          emissive="#a66a24"
          emissiveIntensity={0.1}
        />
      </mesh>
    </group>
  );
}

function BunsenBurner({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.23, 0.28, 0.1, 20]} />
        <meshStandardMaterial
          color="#59656b"
          metalness={0.55}
          roughness={0.42}
        />
      </mesh>
      <mesh position={[0, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.13, 0.62, 18]} />
        <meshStandardMaterial
          color="#718087"
          metalness={0.42}
          roughness={0.5}
        />
      </mesh>
      <mesh position={[0, 0.78, 0]} castShadow>
        <coneGeometry args={[0.13, 0.28, 18]} />
        <meshStandardMaterial
          color="#f3a43c"
          emissive="#ef7f1a"
          emissiveIntensity={0.8}
        />
      </mesh>
    </group>
  );
}

function MeasuringCylinder({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.17, 0.9, 20]} />
        <meshStandardMaterial color="#d8edf3" transparent opacity={0.72} />
      </mesh>
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.11, 0.22, 20]} />
        <meshStandardMaterial
          color="#7ec5d8"
          emissive="#2c94b7"
          emissiveIntensity={0.12}
        />
      </mesh>
      <mesh position={[0, -0.5, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.08, 20]} />
        <meshStandardMaterial
          color="#718087"
          metalness={0.35}
          roughness={0.55}
        />
      </mesh>
    </group>
  );
}

function Pendulum({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.1, 0.42]} />
        <meshStandardMaterial color="#738079" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[0.08, 1.2, 0.08]} />
        <meshStandardMaterial color="#69756e" roughness={0.65} />
      </mesh>
      <mesh position={[0, 1.18, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.9, 12]} />
        <meshStandardMaterial
          color="#b5c0ba"
          metalness={0.55}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <sphereGeometry args={[0.16, 18, 18]} />
        <meshStandardMaterial color="#d49a58" metalness={0.3} roughness={0.4} />
      </mesh>
    </group>
  );
}

function Voltmeter({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.48, 0.18]} />
        <meshStandardMaterial color="#e4e8df" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.3, -0.1]} castShadow>
        <cylinderGeometry
          args={[0.16, 0.16, 0.03, 24]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <meshStandardMaterial color="#273436" />
      </mesh>
      <mesh position={[-0.23, 0.04, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.18, 12]} />
        <meshStandardMaterial color="#c54d45" />
      </mesh>
      <mesh position={[0.23, 0.04, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.18, 12]} />
        <meshStandardMaterial color="#334c56" />
      </mesh>
    </group>
  );
}

function Resistor({ position = [0, 0, 0] }) {
  return (
    <group position={position} rotation={[0, 0, Math.PI / 2]}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.09, 0.42, 16]} />
        <meshStandardMaterial color="#d4a166" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow>
        <torusGeometry args={[0.09, 0.012, 8, 20]} />
        <meshStandardMaterial color="#6b4030" />
      </mesh>
      <mesh position={[0, -0.2, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.42, 10]} />
        <meshStandardMaterial color="#aeb8b2" metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.64, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.42, 10]} />
        <meshStandardMaterial color="#aeb8b2" metalness={0.5} />
      </mesh>
    </group>
  );
}

function Prism({ position = [0, 0, 0] }) {
  return (
    <mesh
      position={position}
      rotation={[0, 0, Math.PI / 2]}
      castShadow
      receiveShadow
    >
      <coneGeometry args={[0.32, 0.72, 3]} />
      <meshStandardMaterial
        color="#9ad7e6"
        transparent
        opacity={0.68}
        roughness={0.18}
        metalness={0.08}
      />
    </mesh>
  );
}

function InteractiveEquipment({
  equipment,
  selectedId,
  onSelect,
  position,
  highlightPosition,
  children,
}) {
  const selected = selectedId === equipment.id;

  const selectEquipment = (event) => {
    event.stopPropagation();
    onSelect(equipment);
  };

  return (
    <group
      position={position}
      onPointerOver={selectEquipment}
      onClick={selectEquipment}
    >
      {selected && (
        <>
          <mesh position={highlightPosition} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.34, 0.43, 32]} />
            <meshBasicMaterial
              color="#e8bd54"
              transparent
              opacity={0.92}
              side={THREE.DoubleSide}
            />
          </mesh>
          <pointLight
            position={[
              highlightPosition[0],
              highlightPosition[1] + 0.25,
              highlightPosition[2],
            ]}
            color="#f7d875"
            intensity={0.7}
            distance={2.2}
          />
        </>
      )}
      {children}
    </group>
  );
}

function Microscope({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.12, 0.5]} />
        <meshStandardMaterial color="#8b9aa0" roughness={0.75} />
      </mesh>
      <mesh position={[0.18, 0.48, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.7, 18]} />
        <meshStandardMaterial color="#6e7f86" />
      </mesh>
      <mesh position={[0.18, 0.92, 0]} castShadow>
        <boxGeometry args={[0.18, 0.18, 0.18]} />
        <meshStandardMaterial color="#4e5d63" />
      </mesh>
      <mesh position={[0.18, 1.08, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.09, 0.28, 16]} />
        <meshStandardMaterial color="#7d8e95" />
      </mesh>
    </group>
  );
}

function LabEnvironment({ selectedId, onSelect }) {
  const [
    beaker,
    flask,
    testTube,
    bunsenBurner,
    measuringCylinder,
    pendulum,
    voltmeter,
    resistor,
    prism,
  ] = LAB_EQUIPMENT;

  return (
    <group>
      <Floor />
      <Wall position={[0, 3, -10.8]} size={[24, 6, 0.4]} />
      <Wall position={[0, 3, 10.8]} size={[24, 6, 0.4]} />
      <Wall position={[-11.8, 3, 0]} size={[0.4, 6, 22]} />
      <Wall position={[11.8, 3, 0]} size={[0.4, 6, 22]} />
      <Ceiling />

      <LaboratoryTable position={[-5.4, 0, -3.2]} />
      <LaboratoryTable position={[0, 0, -3.2]} />
      <LaboratoryTable position={[5.4, 0, -3.2]} />
      <LaboratoryTable position={[-5.4, 0, 3.2]} />
      <LaboratoryTable position={[0, 0, 3.2]} />
      <LaboratoryTable position={[5.4, 0, 3.2]} />

      <InteractiveEquipment
        equipment={beaker}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[-5.4, 0, -3.2]}
        highlightPosition={[-0.55, 1.5, 0.3]}
      >
        <Beaker position={[-0.55, 1.48, 0.3]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={flask}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[-5.4, 0, -3.2]}
        highlightPosition={[0.3, 1.5, 0.25]}
      >
        <Flask position={[0.3, 1.48, 0.25]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={testTube}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[0, 0, -3.2]}
        highlightPosition={[-0.5, 1.5, 0.2]}
      >
        <TestTube position={[-0.5, 1.48, 0.2]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={bunsenBurner}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[0, 0, -3.2]}
        highlightPosition={[0, 1.5, 0.2]}
      >
        <BunsenBurner position={[0, 1.48, 0.2]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={measuringCylinder}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[0, 0, -3.2]}
        highlightPosition={[0.5, 1.5, 0.2]}
      >
        <MeasuringCylinder position={[0.5, 1.48, 0.2]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={pendulum}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[5.4, 0, -3.2]}
        highlightPosition={[0, 1.5, 0]}
      >
        <Pendulum position={[0, 1.48, 0]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={voltmeter}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[-5.4, 0, 3.2]}
        highlightPosition={[-0.38, 1.5, 0]}
      >
        <Voltmeter position={[-0.38, 1.48, 0]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={resistor}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[-5.4, 0, 3.2]}
        highlightPosition={[0.42, 1.5, 0]}
      >
        <Resistor position={[0.42, 1.48, 0]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={prism}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[0, 0, 3.2]}
        highlightPosition={[0, 1.5, 0]}
      >
        <Prism position={[0, 1.48, 0]} />
      </InteractiveEquipment>

      <Shelf position={[-9.5, 1.6, -8.2]} />
      <Shelf position={[9.5, 1.6, -8.2]} />
      <Cabinet position={[-9.8, 1.05, 8.2]} />
      <Cabinet position={[9.8, 1.05, 8.2]} />

      <Chair position={[-8, 0, 0.5]} rotation={[0, 0.8, 0]} />
      <Chair position={[-3.2, 0, 0.5]} rotation={[0, 1.3, 0]} />
      <Chair position={[3.2, 0, -0.2]} rotation={[0, -0.9, 0]} />
      <Chair position={[8.0, 0, -0.7]} rotation={[0, -0.4, 0]} />

      <mesh position={[-10.5, 1.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.44, 2.4, 1.4]} />
        <meshStandardMaterial color="#dfeae3" roughness={0.8} />
      </mesh>
      <mesh position={[10.5, 1.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.44, 2.4, 1.4]} />
        <meshStandardMaterial color="#dfeae3" roughness={0.8} />
      </mesh>
    </group>
  );
}

function collidesWithObstacle(x, z) {
  return LAB_COLLISION_BOXES.some(({ x: cx, z: cz, w, d }) => {
    const halfWidth = w / 2 + PLAYER_RADIUS + 0.2;
    const halfDepth = d / 2 + PLAYER_RADIUS + 0.2;
    return Math.abs(x - cx) < halfWidth && Math.abs(z - cz) < halfDepth;
  });
}

function MovementRig({ onStateChange }) {
  const { camera, gl } = useThree();
  const yaw = useRef(0);
  const pitch = useRef(-0.28);
  const position = useRef(INITIAL_POSITION.clone());
  const keyState = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });
  const pointer = useRef({ active: false, x: -1, y: -1 });

  useEffect(() => {
    camera.rotation.order = "YXZ";
    if (!gl.xr.isPresenting) {
      camera.position.copy(position.current);
      camera.rotation.y = yaw.current;
      camera.rotation.x = pitch.current;
    }

    const handleKeyDown = (event) => {
      if (["KeyW", "ArrowUp"].includes(event.code))
        keyState.current.forward = true;
      if (["KeyS", "ArrowDown"].includes(event.code))
        keyState.current.backward = true;
      if (["KeyA", "ArrowLeft"].includes(event.code))
        keyState.current.left = true;
      if (["KeyD", "ArrowRight"].includes(event.code))
        keyState.current.right = true;

      if (event.code === "KeyR") {
        position.current.copy(INITIAL_POSITION);
        yaw.current = 0;
        pitch.current = -0.28;
      }

      if (
        [
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
          "ArrowUp",
          "ArrowLeft",
          "ArrowDown",
          "ArrowRight",
        ].includes(event.code)
      ) {
        event.preventDefault();
      }
    };

    const handleKeyUp = (event) => {
      if (["KeyW", "ArrowUp"].includes(event.code))
        keyState.current.forward = false;
      if (["KeyS", "ArrowDown"].includes(event.code))
        keyState.current.backward = false;
      if (["KeyA", "ArrowLeft"].includes(event.code))
        keyState.current.left = false;
      if (["KeyD", "ArrowRight"].includes(event.code))
        keyState.current.right = false;
    };

    const handlePointerDown = (event) => {
      pointer.current.active = true;
      pointer.current.x = event.clientX;
      pointer.current.y = event.clientY;
      gl.domElement.setPointerCapture?.(event.pointerId);
    };

    const handlePointerMove = (event) => {
      if (!pointer.current.active) return;

      const deltaX = event.clientX - pointer.current.x;
      const deltaY = event.clientY - pointer.current.y;
      pointer.current.x = event.clientX;
      pointer.current.y = event.clientY;

      yaw.current -= deltaX * 0.0025;
      pitch.current -= deltaY * 0.0018;
      pitch.current = THREE.MathUtils.clamp(pitch.current, -1.1, 1.1);
    };

    const handlePointerUp = () => {
      pointer.current.active = false;
    };

    const handleContextMenu = (event) => event.preventDefault();

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    gl.domElement.addEventListener("pointerdown", handlePointerDown);
    gl.domElement.addEventListener("pointermove", handlePointerMove);
    gl.domElement.addEventListener("pointerup", handlePointerUp);
    gl.domElement.addEventListener("pointerleave", handlePointerUp);
    gl.domElement.addEventListener("contextmenu", handleContextMenu);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      gl.domElement.removeEventListener("pointerdown", handlePointerDown);
      gl.domElement.removeEventListener("pointermove", handlePointerMove);
      gl.domElement.removeEventListener("pointerup", handlePointerUp);
      gl.domElement.removeEventListener("pointerleave", handlePointerUp);
      gl.domElement.removeEventListener("contextmenu", handleContextMenu);
    };
  }, [camera, gl]);

  useFrame((_, delta) => {
    const moveSpeed = 3.8;
    const forward = new THREE.Vector3(
      Math.sin(yaw.current),
      0,
      Math.cos(yaw.current),
    );
    const right = new THREE.Vector3(
      Math.cos(yaw.current),
      0,
      -Math.sin(yaw.current),
    );

    const desiredDirection = new THREE.Vector3();
    if (keyState.current.forward) desiredDirection.add(forward);
    if (keyState.current.backward) desiredDirection.sub(forward);
    if (keyState.current.left) desiredDirection.sub(right);
    if (keyState.current.right) desiredDirection.add(right);

    const nextPosition = position.current.clone();

    if (desiredDirection.lengthSq() > 0) {
      desiredDirection.normalize();
      const movement = desiredDirection.multiplyScalar(moveSpeed * delta);
      nextPosition.add(movement);
    }

    const clampedX = THREE.MathUtils.clamp(
      nextPosition.x,
      -LAB_HALF_WIDTH + PLAYER_RADIUS,
      LAB_HALF_WIDTH - PLAYER_RADIUS,
    );
    const clampedZ = THREE.MathUtils.clamp(
      nextPosition.z,
      -LAB_HALF_DEPTH + PLAYER_RADIUS,
      LAB_HALF_DEPTH - PLAYER_RADIUS,
    );

    const boundedPosition = new THREE.Vector3(
      clampedX,
      PLAYER_HEIGHT,
      clampedZ,
    );

    if (!collidesWithObstacle(boundedPosition.x, boundedPosition.z)) {
      position.current.copy(boundedPosition);
    }

    if (!gl.xr.isPresenting) {
      camera.position.copy(position.current);
      camera.rotation.y = yaw.current;
      camera.rotation.x = pitch.current;
    }

    onStateChange?.({
      x: Number(position.current.x.toFixed(2)),
      y: PLAYER_HEIGHT,
      z: Number(position.current.z.toFixed(2)),
      yaw: Number(yaw.current.toFixed(3)),
      pitch: Number(pitch.current.toFixed(3)),
    });
  });

  return null;
}

export default function VirtualLabScene({
  onStateChange,
  selectedId,
  onSelect,
}) {
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, 1.5]}
      camera={{ position: [0, PLAYER_HEIGHT, 8.5], fov: 42 }}
      style={{ width: "100%", height: "100%" }}
    >
      <color attach="background" args={["#dfead8"]} />
      <fog attach="fog" args={["#dfead8", 18, 34]} />

      <ambientLight intensity={0.9} />
      <directionalLight
        castShadow
        position={[9, 12, 4]}
        intensity={1.7}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-8, 5, -4]} intensity={0.8} color="#dbeeff" />
      <pointLight position={[8, 5, 8]} intensity={0.7} color="#fff4dd" />

      <XR store={xrStore}>
        <MovementRig onStateChange={onStateChange} />
        <LabEnvironment selectedId={selectedId} onSelect={onSelect} />
      </XR>
      <ContactShadows
        position={[0, -0.02, 0]}
        opacity={0.28}
        scale={28}
        blur={2.3}
        far={18}
      />
    </Canvas>
  );
}
