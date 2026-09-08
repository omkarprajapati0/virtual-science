import { Canvas } from "@react-three/fiber";
import * as THREE from "three";

export default function TitrationSimulation({
  volume,
  solutionColor,
  dripping,
}) {
  const liquidHeight = 0.22 + Math.min(0.5, volume / 70);
  return (
    <Canvas
      camera={{ position: [0, 0.8, 4.2], fov: 40 }}
      style={{ width: "100%", height: "100%" }}
    >
      <color attach="background" args={["#f1f0ea"]} />
      <ambientLight intensity={1.5} />
      <directionalLight position={[3, 5, 4]} intensity={1.8} />
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[3.2, 0.1, 1.6]} />
        <meshStandardMaterial color="#b48c68" roughness={0.8} />
      </mesh>
      <group position={[0, 1.2, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.22, 0.22, 2.1, 24]} />
          <meshStandardMaterial color="#dcebf0" transparent opacity={0.58} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.19, 0.19, 0.82, 24]} />
          <meshStandardMaterial color="#9cbfc7" transparent opacity={0.75} />
        </mesh>
        <mesh position={[0, -1.14, 0]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial
            color={dripping ? "#6d8fd1" : "#9cbfc7"}
            emissive={dripping ? "#4f6fb2" : "#000000"}
            emissiveIntensity={0.4}
          />
        </mesh>
      </group>
      <group position={[0, -0.56, 0]}>
        <mesh castShadow>
          <coneGeometry args={[0.78, 0.92, 32]} />
          <meshStandardMaterial color="#d9e9ed" transparent opacity={0.48} />
        </mesh>
        <mesh position={[0, -0.12, 0]}>
          <cylinderGeometry args={[0.55, 0.55, liquidHeight, 32]} />
          <meshStandardMaterial
            color={new THREE.Color(solutionColor)}
            transparent
            opacity={0.88}
          />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.28, 20]} />
          <meshStandardMaterial color="#d9e9ed" transparent opacity={0.52} />
        </mesh>
      </group>
    </Canvas>
  );
}
