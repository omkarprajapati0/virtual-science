import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import {
  calculatePendulumAngle,
  getCompletionTime,
} from "../experiments/simplePendulum.js";

function PendulumRig({
  angle,
  elapsed,
  length,
  onTick,
  onComplete,
  running,
  resetKey,
  period,
}) {
  const timeRef = useRef(0);
  const completedRef = useRef(false);

  useEffect(() => {
    timeRef.current = 0;
    completedRef.current = false;
  }, [resetKey]);

  useFrame((_, delta) => {
    if (running && !completedRef.current) {
      timeRef.current = Math.min(
        timeRef.current + delta,
        getCompletionTime(period),
      );
      onTick(timeRef.current);
      if (timeRef.current >= getCompletionTime(period)) {
        completedRef.current = true;
        onComplete();
      }
    }
  });

  const currentAngle = THREE.MathUtils.degToRad(
    calculatePendulumAngle(angle, elapsed, period),
  );

  return (
    <group rotation={[0, 0, currentAngle]}>
      <mesh position={[0, -length / 2, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, length, 12]} />
        <meshStandardMaterial
          color="#50635b"
          metalness={0.35}
          roughness={0.45}
        />
      </mesh>
      <mesh position={[0, -length, 0]} castShadow>
        <sphereGeometry args={[0.13 + length * 0.025, 24, 24]} />
        <meshStandardMaterial
          color="#d19b51"
          metalness={0.25}
          roughness={0.38}
        />
      </mesh>
    </group>
  );
}

function PendulumScene({
  angle,
  elapsed,
  length,
  onTick,
  onComplete,
  running,
  resetKey,
  period,
}) {
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      camera={{ position: [0, 0.65, 4.5], fov: 40 }}
      style={{ width: "100%", height: "100%" }}
    >
      <color attach="background" args={["#edf2e8"]} />
      <ambientLight intensity={1.5} />
      <directionalLight castShadow position={[3, 5, 4]} intensity={2.2} />
      <pointLight position={[-2, 2, 2]} intensity={0.55} color="#e8f3ff" />
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[2.9, 0.12, 1.2]} />
        <meshStandardMaterial color="#8b755e" roughness={0.8} />
      </mesh>
      <group position={[0, 1.85, 0]}>
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[2.2, 0.14, 0.22]} />
          <meshStandardMaterial
            color="#41594d"
            metalness={0.3}
            roughness={0.55}
          />
        </mesh>
        <mesh position={[0, -0.9, 0]} castShadow>
          <boxGeometry args={[0.13, 1.8, 0.13]} />
          <meshStandardMaterial
            color="#587060"
            metalness={0.25}
            roughness={0.6}
          />
        </mesh>
        <PendulumRig
          angle={angle}
          elapsed={elapsed}
          length={length}
          onTick={onTick}
          onComplete={onComplete}
          running={running}
          resetKey={resetKey}
          period={period}
        />
      </group>
      <ContactShadows
        position={[0, 0.1, 0]}
        opacity={0.25}
        scale={4}
        blur={2}
        far={4}
      />
    </Canvas>
  );
}

export default PendulumScene;
