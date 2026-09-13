import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { xrStore } from "../lib/xr.js";

export default function WebXRControls({ ready }) {
  const [availability, setAvailability] = useState("checking");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const pending = useRef(false);
  const mounted = useRef(false);
  const session = useSyncExternalStore(
    xrStore.subscribe,
    () => xrStore.getState().session,
  );

  useEffect(() => {
    mounted.current = true;
    const xr = navigator.xr;
    let version = 0;
    async function checkSupport() {
      const request = ++version;
      let next;
      if (!window.isSecureContext) next = "insecure";
      else if (!xr?.isSessionSupported) next = "unsupported";
      else {
        try {
          next = (await xr.isSessionSupported("immersive-vr"))
            ? "supported"
            : "unsupported";
        } catch {
          next = "error";
        }
      }
      if (mounted.current && request === version) setAvailability(next);
    }
    checkSupport();
    xr?.addEventListener?.("devicechange", checkSupport);
    return () => {
      mounted.current = false;
      version++;
      xr?.removeEventListener?.("devicechange", checkSupport);
      // Do not leave an immersive session running after navigating out of the lab.
      xrStore
        .getState()
        .session?.end()
        .catch(() => {});
    };
  }, []);

  async function toggleVR() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setMessage("");
    try {
      if (session) await session.end();
      else {
        const started = await xrStore.enterVR();
        if (!started) throw new Error("No VR session was created.");
        if (!mounted.current) await started.end();
      }
    } catch (error) {
      if (mounted.current)
        setMessage(
          error.name === "NotAllowedError" || error.name === "SecurityError"
            ? "VR permission was declined or blocked. You can retry or continue on desktop."
            : "VR could not be started or ended. Check your headset connection and try again; desktop remains available.",
        );
    } finally {
      pending.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  const status = {
    checking: "Checking optional VR support…",
    supported: ready
      ? "VR available. Use a controller ray and trigger to select equipment."
      : "Preparing the laboratory before VR entry…",
    unsupported:
      "VR is not available on this browser or device. Keyboard and mouse controls remain available.",
    insecure:
      "VR requires HTTPS (or localhost for local testing). Desktop mode remains available.",
    error:
      "VR support could not be checked. Desktop mode remains available; reconnect your headset or reload to retry.",
  }[availability];

  return (
    <div className="webxr-controls" aria-label="Virtual reality controls">
      {(availability === "supported" || session) && (
        <button
          type="button"
          className="button"
          disabled={busy || (!ready && !session)}
          onClick={toggleVR}
        >
          {busy ? "Please wait…" : session ? "Exit VR" : "Enter VR"}
        </button>
      )}
      <span className="small muted" role="status">
        {message ||
          (session
            ? "VR is active. Select equipment with the trigger; use the in-world Exit VR button or your headset menu to leave."
            : status)}
      </span>
    </div>
  );
}
