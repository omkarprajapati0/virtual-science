import { useEffect, useState } from "react";
import { xrStore } from "../lib/xr.js";

export default function WebXRControls() {
  const [supported, setSupported] = useState(false);
  const [checking, setChecking] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    const xr = navigator.xr;
    if (!xr?.isSessionSupported) {
      setChecking(false);
      return undefined;
    }
    xr.isSessionSupported("immersive-vr")
      .then((value) => {
        if (active) setSupported(value);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (checking || !supported) return null;

  return (
    <div className="webxr-controls" aria-label="Virtual reality controls">
      <button
        className="button button-secondary"
        type="button"
        onClick={() => {
          setMessage("");
          xrStore
            .enterVR()
            .catch(() => setMessage("VR could not be started on this device."));
        }}
      >
        Enter VR
      </button>
      {message && (
        <span className="webxr-message" role="status">
          {message}
        </span>
      )}
    </div>
  );
}
