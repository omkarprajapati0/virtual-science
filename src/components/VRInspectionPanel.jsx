import { useEffect, useMemo, useState } from "react";
import { Billboard } from "@react-three/drei";
import { useXR } from "@react-three/xr";
import { CanvasTexture, SRGBColorSpace } from "three";

function PanelLabel({
  title,
  detail,
  width = 1.7,
  height = 0.85,
  interactive = false,
  ...props
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = Math.round((1024 * height) / width);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#183e35";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#cae59a";
    ctx.font = "bold 44px sans-serif";
    ctx.fillText(title, 42, 72, 940);
    ctx.fillStyle = "#ffffff";
    ctx.font = "32px sans-serif";
    let line = "";
    let y = 140;
    for (const word of (detail || "").split(" ")) {
      if (ctx.measureText(`${line}${word} `).width > 925) {
        ctx.fillText(line, 42, y);
        y += 46;
        line = "";
      }
      line += `${word} `;
    }
    ctx.fillText(line, 42, y);
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    return result;
  }, [title, detail, width, height]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh
      name={title}
      pointerEvents={interactive ? "auto" : "none"}
      {...props}
    >
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

export default function VRInspectionPanel({ equipment, onClear }) {
  const session = useXR((state) => state.session);
  const [error, setError] = useState("");
  if (!session) return null;
  return (
    <Billboard position={[1.7, 1.7, 4.7]} name="VR equipment inspection">
      <PanelLabel
        title={equipment?.name || "Welcome to the laboratory"}
        detail={
          error ||
          equipment?.description ||
          "Aim a controller ray at equipment and press the trigger to inspect it. Turn your head to look around. This VR mode supports inspection; experiments open on desktop."
        }
        onClick={(event) => event.stopPropagation()}
      />
      <PanelLabel
        title="Clear selection"
        width={0.82}
        height={0.26}
        interactive
        position={[-0.44, -0.61, 0.01]}
        onClick={(event) => {
          event.stopPropagation();
          onClear();
          setError("");
        }}
      />
      <PanelLabel
        title="Exit VR"
        width={0.82}
        height={0.26}
        interactive
        position={[0.44, -0.61, 0.01]}
        onClick={(event) => {
          event.stopPropagation();
          session
            .end()
            .catch(() =>
              setError(
                "Unable to exit. Use your headset system menu to end VR.",
              ),
            );
        }}
      />
    </Billboard>
  );
}
