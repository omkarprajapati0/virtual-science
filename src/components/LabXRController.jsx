import { DefaultXRInputSourceRayPointer, XRSpace } from "@react-three/xr";

// A procedural controller keeps VR independent of remote model downloads.
export default function LabXRController() {
  return (
    <>
      <DefaultXRInputSourceRayPointer
        rayModel={{ color: "#cae59a" }}
        cursorModel={{ color: "#f2c75c" }}
      />
      <XRSpace space="grip-space">
        <mesh rotation={[Math.PI / 5, 0, 0]} pointerEvents="none">
          <cylinderGeometry args={[0.025, 0.035, 0.12, 12]} />
          <meshStandardMaterial color="#183e35" roughness={0.65} />
        </mesh>
      </XRSpace>
    </>
  );
}
