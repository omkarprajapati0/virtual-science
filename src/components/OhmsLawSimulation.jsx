import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function ElectronFlow({ current }) {
  const group = useRef();
  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.position.x =
      ((group.current.position.x + delta * Math.max(0.4, current)) % 3.2) - 1.6;
  });
  return (
    <group ref={group} position={[-1.6, 0.32, 0]}>
      <mesh>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshStandardMaterial
          color="#e4bb4c"
          emissive="#c58b1f"
          emissiveIntensity={0.6}
        />
      </mesh>
    </group>
  );
}

export default function OhmsLawSimulation({ voltage, resistance, current }) {
  return (
    <Canvas
      camera={{ position: [0, 0.7, 4.6], fov: 42 }}
      style={{ width: "100%", height: "100%" }}
    >
      <color attach="background" args={["#edf2e8"]} />
      <ambientLight intensity={1.4} />
      <directionalLight position={[3, 4, 4]} intensity={1.8} />
      <group rotation={[0, 0, 0]}>
        <mesh position={[0, 0, 0]} receiveShadow>
          <boxGeometry args={[3.5, 0.08, 1.8]} />
          <meshStandardMaterial color="#b48c68" roughness={0.82} />
        </mesh>
        <mesh position={[-1.15, 0.28, 0]} castShadow>
          <boxGeometry args={[0.4, 0.7, 0.45]} />
          <meshStandardMaterial color="#5b7862" roughness={0.55} />
        </mesh>
        <mesh position={[1.15, 0.28, 0]} castShadow>
          <boxGeometry args={[0.5, 0.5, 0.35]} />
          <meshStandardMaterial color="#c79659" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.18, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 0.12, 20]} />
          <meshStandardMaterial color="#e6e2d5" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <torusGeometry args={[0.19, 0.025, 10, 24]} />
          <meshStandardMaterial
            color="#b44d45"
            emissive="#813d37"
            emissiveIntensity={0.15}
          />
        </mesh>
        <mesh position={[-0.58, 0.25, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 1.1, 10]} />
          <meshStandardMaterial color="#c7a34d" metalness={0.45} />
        </mesh>
        <mesh position={[0.58, 0.25, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 1.1, 10]} />
          <meshStandardMaterial color="#c7a34d" metalness={0.45} />
        </mesh>
        <ElectronFlow current={current} />
      </group>
      <mesh position={[0, 0.03, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.8, 2.4]} />
        <meshBasicMaterial
          color={new THREE.Color("#dfe9d6")}
          transparent
          opacity={0.18}
        />
      </mesh>
    </Canvas>
  );
}
