import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Html } from "@react-three/drei";
import { XR, XROrigin, useXR } from "@react-three/xr";
import VRInspectionPanel from "./VRInspectionPanel.jsx";
import * as THREE from "three";
import { LAB_EQUIPMENT } from "../data/labEquipment.js";
import { xrStore } from "../lib/xr.js";

const LAB_HALF_WIDTH = 10.2;
const LAB_HALF_DEPTH = 9.2;
const PLAYER_HEIGHT = 1.7;
const PLAYER_RADIUS = 0.6;
const INITIAL_POSITION = new THREE.Vector3(0, PLAYER_HEIGHT, 8.5);

const LAB_COLLISION_BOXES = [
  { x: -5.8, z: -3.8, w: 1.5, d: 1.5 },
  { x: -2.9, z: -6.2, w: 1.5, d: 1.5 },
  { x: 0, z: -7, w: 1.5, d: 1.5 },
  { x: 2.9, z: -6.2, w: 1.5, d: 1.5 },
  { x: 5.8, z: -3.8, w: 1.5, d: 1.5 },
  { x: -5.8, z: 1.2, w: 1.5, d: 1.5 },
  { x: 5.8, z: 1.2, w: 1.5, d: 1.5 },
  { x: -3.4, z: 4.3, w: 1.5, d: 1.5 },
  { x: 3.4, z: 4.3, w: 1.5, d: 1.5 },
];

function Wall({ position, size }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#f5f7f2" roughness={0.88} />
    </mesh>
  );
}

function Floor() {
  return (
    <group>
      <mesh position={[0, -0.25, 0]} receiveShadow>
        <cylinderGeometry args={[10.8, 10.8, 0.5, 64]} />
        <meshStandardMaterial color="#102f32" roughness={0.58} metalness={0.18} />
      </mesh>
      {[3.2, 6.5, 10.1].map((radius) => (
        <mesh key={radius} position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius - 0.025, radius + 0.025, 64]} />
          <meshBasicMaterial color="#64d7c2" transparent opacity={0.42} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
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
        <boxGeometry args={[3.25, 0.18, 1.45]} />
        <meshStandardMaterial color="#f1f3ed" roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.65, 0.58, 1.08]} />
        <meshStandardMaterial color="#2d6f68" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.76, 0.55]} castShadow>
        <boxGeometry args={[2.3, 0.34, 0.035]} />
        <meshStandardMaterial color="#255d58" roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.76, 0.572]}>
        <boxGeometry args={[0.025, 0.26, 0.02]} />
        <meshStandardMaterial color="#91c7b5" />
      </mesh>
    </group>
  );
}

function CeilingLight({ position }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[3.4, 0.08, 0.75]} />
        <meshStandardMaterial color="#ffffff" emissive="#fff7dd" emissiveIntensity={1.4} />
      </mesh>
      <pointLight position={[0, -0.5, 0]} intensity={0.48} distance={9} color="#fff7e7" />
    </group>
  );
}

function WindowPanel({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[3.8, 2.2, 0.08]} />
        <meshStandardMaterial color="#294f4b" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0.055]}>
        <planeGeometry args={[3.5, 1.9]} />
        <meshStandardMaterial color="#9fd2d7" emissive="#80b9c2" emissiveIntensity={0.25} roughness={0.15} />
      </mesh>
      <mesh position={[0, 0, 0.1]}>
        <boxGeometry args={[0.06, 1.9, 0.03]} />
        <meshStandardMaterial color="#f3f6f1" />
      </mesh>
    </group>
  );
}

function WallFeature() {
  return (
    <group position={[0, 3.55, -10.55]}>
      <mesh>
        <boxGeometry args={[6.4, 1.35, 0.12]} />
        <meshStandardMaterial color="#173f35" roughness={0.58} />
      </mesh>
      {[[-2.25, "#76b89d"], [-0.75, "#e7b65a"], [0.75, "#7ac2d0"], [2.25, "#d77a5b"]].map(
        ([x, color]) => (
          <mesh key={x} position={[x, 0, 0.08]}>
            <circleGeometry args={[0.28, 24]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.15} />
          </mesh>
        ),
      )}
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
        <meshStandardMaterial color="#e7b65a" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.82, 0.52, 0.12]} />
        <meshStandardMaterial color="#f0c86f" roughness={0.7} />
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
  const inVR = useXR((state) => state.mode === "immersive-vr");

  const selectEquipment = (event) => {
    event.stopPropagation();
    onSelect(equipment);
  };

  return (
    <group
      position={position}
      name={`equipment-${equipment.id}`}
      onPointerOver={inVR ? undefined : selectEquipment}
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

function EquipmentPod({ color = "#62d4bd", label, children }) {
  return (
    <group>
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.78, 0.92, 0.36, 32]} />
        <meshStandardMaterial color="#eaf4ef" roughness={0.32} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.37, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.58, 0.72, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.9} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, 0.75, 0]} color={color} intensity={0.45} distance={2.8} />
      <Html position={[0, 1.75, 0]} center distanceFactor={8} pointerEvents="none">
        <span className="station-label">{label}</span>
      </Html>
      <group position={[0, 0.42, 0]}>{children}</group>
    </group>
  );
}

function DiscoveryCore() {
  const core = useRef();

  useFrame((_, delta) => {
    if (core.current) core.current.rotation.y += delta * 0.35;
  });

  return (
    <group position={[0, 1.65, -1.1]}>
      <mesh position={[0, -1.42, 0]} receiveShadow>
        <cylinderGeometry args={[1.5, 1.75, 0.22, 48]} />
        <meshStandardMaterial color="#173f42" metalness={0.35} roughness={0.4} />
      </mesh>
      <group ref={core}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.9, 0.025, 10, 64]} />
          <meshBasicMaterial color="#79e0ce" />
        </mesh>
        <mesh rotation={[Math.PI / 3, Math.PI / 5, 0]}>
          <torusGeometry args={[0.9, 0.025, 10, 64]} />
          <meshBasicMaterial color="#f0bd58" />
        </mesh>
        <mesh rotation={[-Math.PI / 3, Math.PI / 5, 0]}>
          <torusGeometry args={[0.9, 0.025, 10, 64]} />
          <meshBasicMaterial color="#79bdda" />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.24, 24, 24]} />
          <meshStandardMaterial color="#f2f7f3" emissive="#76dcc8" emissiveIntensity={0.8} />
        </mesh>
      </group>
      <pointLight color="#77dfcb" intensity={1.1} distance={6} />
    </group>
  );
}

function RoomEnvironment({ selectedId, onSelect }) {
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
      <WallFeature />
      <WindowPanel position={[-7.3, 3.45, -10.55]} />
      <WindowPanel position={[7.3, 3.45, -10.55]} />
      <CeilingLight position={[-5, 5.98, -3]} />
      <CeilingLight position={[0, 5.98, 2]} />
      <CeilingLight position={[5, 5.98, -3]} />

      <LaboratoryTable position={[-5.4, 0, -2.8]} />
      <LaboratoryTable position={[0, 0, -5.6]} />
      <LaboratoryTable position={[5.4, 0, -2.8]} />
      <LaboratoryTable position={[-5.4, 0, 2.7]} />
      <LaboratoryTable position={[5.4, 0, 2.7]} />

      <InteractiveEquipment
        equipment={beaker}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[-5.4, 0, -2.8]}
        highlightPosition={[-0.55, 1.5, 0.3]}
      >
        <Beaker position={[-0.55, 1.48, 0.3]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={flask}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[-5.4, 0, -2.8]}
        highlightPosition={[0.3, 1.5, 0.25]}
      >
        <Flask position={[0.3, 1.48, 0.25]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={testTube}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[0, 0, -5.6]}
        highlightPosition={[-0.5, 1.5, 0.2]}
      >
        <TestTube position={[-0.5, 1.48, 0.2]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={bunsenBurner}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[0, 0, -5.6]}
        highlightPosition={[0, 1.5, 0.2]}
      >
        <BunsenBurner position={[0, 1.48, 0.2]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={measuringCylinder}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[0, 0, -5.6]}
        highlightPosition={[0.5, 1.5, 0.2]}
      >
        <MeasuringCylinder position={[0.5, 1.48, 0.2]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={pendulum}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[5.4, 0, -2.8]}
        highlightPosition={[0, 1.5, 0]}
      >
        <Pendulum position={[0, 1.48, 0]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={voltmeter}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[-5.4, 0, 2.7]}
        highlightPosition={[-0.38, 1.5, 0]}
      >
        <Voltmeter position={[-0.38, 1.48, 0]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={resistor}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[-5.4, 0, 2.7]}
        highlightPosition={[0.42, 1.5, 0]}
      >
        <Resistor position={[0.42, 1.48, 0]} />
      </InteractiveEquipment>
      <InteractiveEquipment
        equipment={prism}
        selectedId={selectedId}
        onSelect={onSelect}
        position={[5.4, 0, 2.7]}
        highlightPosition={[0, 1.5, 0]}
      >
        <Prism position={[0, 1.48, 0]} />
      </InteractiveEquipment>

      <Shelf position={[-9.5, 1.6, -8.2]} />
      <Shelf position={[9.5, 1.6, -8.2]} />
      <Cabinet position={[-9.8, 1.05, 8.2]} />
      <Cabinet position={[9.8, 1.05, 8.2]} />

      <Chair position={[-5.4, 0, 1.25]} rotation={[0, 0, 0]} />
      <Chair position={[5.4, 0, 1.25]} rotation={[0, 0, 0]} />
      <Chair position={[-5.4, 0, -4.35]} rotation={[0, Math.PI, 0]} />
      <Chair position={[5.4, 0, -4.35]} rotation={[0, Math.PI, 0]} />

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

  const stations = [
    { equipment: beaker, position: [-5.8, 0, -3.8], color: "#63cdd7", model: <Beaker /> },
    { equipment: flask, position: [-2.9, 0, -6.2], color: "#b06dca", model: <Flask /> },
    { equipment: testTube, position: [0, 0, -7], color: "#efb95b", model: <TestTube /> },
    { equipment: bunsenBurner, position: [2.9, 0, -6.2], color: "#ef805b", model: <BunsenBurner /> },
    { equipment: measuringCylinder, position: [5.8, 0, -3.8], color: "#58bfd2", model: <MeasuringCylinder /> },
    { equipment: pendulum, position: [-5.8, 0, 1.2], color: "#efb95b", model: <Pendulum /> },
    { equipment: voltmeter, position: [5.8, 0, 1.2], color: "#73d0b3", model: <Voltmeter /> },
    { equipment: resistor, position: [-3.4, 0, 4.3], color: "#ef805b", model: <Resistor /> },
    { equipment: prism, position: [3.4, 0, 4.3], color: "#8d7cda", model: <Prism /> },
  ];

  return (
    <group>
      <Floor />
      <DiscoveryCore />
      {stations.map(({ equipment, position, color, model }) => (
        <InteractiveEquipment
          key={equipment.id}
          equipment={equipment}
          selectedId={selectedId}
          onSelect={onSelect}
          position={position}
          highlightPosition={[0, 0.44, 0]}
        >
          <EquipmentPod color={color} label={equipment.name}>{model}</EquipmentPod>
        </InteractiveEquipment>
      ))}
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
  const inVR = useXR((state) => state.mode === "immersive-vr");
  const lastReport = useRef("");
  const yaw = useRef(0);
  const pitch = useRef(-0.06);
  const position = useRef(INITIAL_POSITION.clone());
  const keyState = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });
  const pointer = useRef({ active: false, x: -1, y: -1 });

  useEffect(() => {
    keyState.current = {};
    pointer.current.active = false;
    if (inVR) return;
    camera.rotation.order = "YXZ";
    if (!gl.xr.isPresenting) {
      camera.position.copy(position.current);
      camera.rotation.y = yaw.current;
      camera.rotation.x = pitch.current;
    }

    const handleKeyDown = (event) => {
      if (
        gl.xr.isPresenting ||
        /INPUT|TEXTAREA|SELECT|BUTTON/.test(event.target.tagName) ||
        event.target.isContentEditable
      )
        return;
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
        pitch.current = -0.06;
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
      if (gl.xr.isPresenting) return;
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
    const clearInput = () => {
      keyState.current = {};
      pointer.current.active = false;
    };
    window.addEventListener("blur", clearInput);
    document.addEventListener("visibilitychange", clearInput);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    gl.domElement.addEventListener("pointerdown", handlePointerDown);
    gl.domElement.addEventListener("pointermove", handlePointerMove);
    gl.domElement.addEventListener("pointerup", handlePointerUp);
    gl.domElement.addEventListener("pointerleave", handlePointerUp);
    gl.domElement.addEventListener("contextmenu", handleContextMenu);

    return () => {
      window.removeEventListener("blur", clearInput);
      document.removeEventListener("visibilitychange", clearInput);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      gl.domElement.removeEventListener("pointerdown", handlePointerDown);
      gl.domElement.removeEventListener("pointermove", handlePointerMove);
      gl.domElement.removeEventListener("pointerup", handlePointerUp);
      gl.domElement.removeEventListener("pointerleave", handlePointerUp);
      gl.domElement.removeEventListener("contextmenu", handleContextMenu);
    };
  }, [camera, gl, inVR]);

  useFrame((_, delta) => {
    if (inVR || gl.xr.isPresenting) return;
    const moveSpeed = 3.8;
    const forward = new THREE.Vector3(
      -Math.sin(yaw.current),
      0,
      -Math.cos(yaw.current),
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
      const movement = desiredDirection.multiplyScalar(
        moveSpeed * Math.min(delta, 0.05),
      );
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

    const staysOnPlatform = Math.hypot(boundedPosition.x, boundedPosition.z) <= 9.7;
    if (
      staysOnPlatform &&
      !collidesWithObstacle(boundedPosition.x, boundedPosition.z)
    ) {
      position.current.copy(boundedPosition);
    }

    if (!gl.xr.isPresenting) {
      camera.position.copy(position.current);
      camera.rotation.y = yaw.current;
      camera.rotation.x = pitch.current;
    }

    const report = {
      x: Number(position.current.x.toFixed(2)),
      y: PLAYER_HEIGHT,
      z: Number(position.current.z.toFixed(2)),
      yaw: Number(yaw.current.toFixed(3)),
      pitch: Number(pitch.current.toFixed(3)),
    };
    const signature = JSON.stringify(report);
    if (signature !== lastReport.current) {
      lastReport.current = signature;
      onStateChange?.(report);
    }
  });

  return null;
}

export default function VirtualLabScene({
  onStateChange,
  selectedId,
  onSelect,
  onReady,
}) {
  return (
    <Canvas
      onCreated={() => onReady?.()}
      fallback={
        <p className="notice">
          3D rendering is not available. Enable browser graphics acceleration
          and reload.
        </p>
      }
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, 1.5]}
      camera={{ position: [0, PLAYER_HEIGHT, 8.5], fov: 42 }}
      style={{ width: "100%", height: "100%" }}
    >
      <color attach="background" args={["#071f25"]} />
      <fog attach="fog" args={["#071f25", 17, 32]} />

      <hemisphereLight args={["#8dd8df", "#071f25", 1.15]} />
      <ambientLight intensity={0.48} />
      <directionalLight
        castShadow
        position={[7, 11, 7]}
        intensity={1.35}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-8, 4, -5]} intensity={0.45} color="#b8e7ef" />
      <pointLight position={[8, 4, 5]} intensity={0.4} color="#ffe8b5" />

      <XR store={xrStore}>
        <XROrigin position={[0, 0, 6.3]} />
        <MovementRig onStateChange={onStateChange} />
        <VRInspectionPanel
          equipment={LAB_EQUIPMENT.find((item) => item.id === selectedId)}
          onClear={() => onSelect(null)}
        />
        <LabEnvironment selectedId={selectedId} onSelect={onSelect} />
      </XR>
      <ContactShadows
        position={[0, -0.02, 0]}
        frames={1}
        opacity={0.2}
        scale={28}
        blur={2.3}
        far={18}
      />
    </Canvas>
  );
}
