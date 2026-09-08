import { Canvas } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";

export default function RefractionSimulation({
  incidenceAngle,
  refractionAngle,
}) {
  const incidentRadians = THREE.MathUtils.degToRad(incidenceAngle);
  const refractedRadians = THREE.MathUtils.degToRad(refractionAngle);
  const incident = [
    [-Math.sin(incidentRadians) * 1.8, Math.cos(incidentRadians) * 1.8, 0],
    [0, 0, 0],
  ];
  const refracted = [
    [0, 0, 0],
    [Math.sin(refractedRadians) * 1.8, -Math.cos(refractedRadians) * 1.8, 0],
  ];

  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 42 }}
      style={{ width: "100%", height: "100%" }}
    >
      <color attach="background" args={["#edf3f5"]} />
      <ambientLight intensity={1.5} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <mesh rotation={[0, 0, Math.PI / 6]} position={[0, 0, 0]} castShadow>
        <coneGeometry args={[0.75, 1.7, 3]} />
        <meshStandardMaterial
          color="#8ecddd"
          transparent
          opacity={0.72}
          roughness={0.18}
        />
      </mesh>
      <mesh position={[0, 0, -0.08]}>
        <planeGeometry args={[4.4, 0.025]} />
        <meshBasicMaterial color="#65776b" />
      </mesh>
      <Line points={incident} color="#e35f58" lineWidth={4} />
      <Line points={refracted} color="#e0a33a" lineWidth={4} />
      <mesh position={[0, 0, 0.05]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#fff1ad"
          emissiveIntensity={0.8}
        />
      </mesh>
    </Canvas>
  );
}
