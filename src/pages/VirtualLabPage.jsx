import { useState } from "react";
import EquipmentInteractionPanel from "../components/EquipmentInteractionPanel.jsx";
import VirtualLabScene from "../components/VirtualLabScene.jsx";
import WebXRControls from "../components/WebXRControls.jsx";

export default function VirtualLabPage() {
  const [playerState, setPlayerState] = useState({
    x: 0,
    y: 1.7,
    z: 8.5,
    yaw: 0,
    pitch: -0.28,
  });
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  return (
    <section className="section container virtual-lab-page">
      <div className="virtual-lab-header">
        <div>
          <p className="eyebrow">PHASE 14</p>
          <h1>Virtual Science Laboratory</h1>
        </div>
        <div className="virtual-lab-badge">Desktop + optional VR</div>
      </div>

      <p className="muted lab-intro">
        Explore on desktop with keyboard and mouse, or enter VR when your
        browser and headset support WebXR. Point at or click equipment to
        inspect it.
      </p>

      <div className="lab-controls-panel" aria-label="Laboratory controls">
        <span>Move: W A S D / Arrow keys</span>
        <span>Look: drag mouse</span>
        <span>Reset: R</span>
        <span>Inspect: point or click an object</span>
        <span>VR: Enter VR when supported</span>
      </div>
      <WebXRControls />

      <div className="lab-status-panel" aria-live="polite">
        <span>x: {playerState.x}</span>
        <span>y: {playerState.y}</span>
        <span>z: {playerState.z}</span>
        <span>yaw: {playerState.yaw}</span>
        <span>pitch: {playerState.pitch}</span>
      </div>

      <div
        className="virtual-lab-shell"
        aria-label="Interactive 3D laboratory scene"
      >
        <VirtualLabScene
          onStateChange={setPlayerState}
          selectedId={selectedEquipment?.id}
          onSelect={setSelectedEquipment}
        />
      </div>
      <EquipmentInteractionPanel
        equipment={selectedEquipment}
        onClear={() => setSelectedEquipment(null)}
      />
    </section>
  );
}
