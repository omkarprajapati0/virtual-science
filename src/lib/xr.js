import { createXRStore } from "@react-three/xr";
import LabXRController from "../components/LabXRController.jsx";

export const xrStore = createXRStore({
  emulate: false,
  enterGrantedSession: false,
  offerSession: false,
  controller: LabXRController,
  hand: false,
  handTracking: false,
  anchors: false,
  layers: false,
  meshDetection: false,
  planeDetection: false,
  hitTest: false,
  domOverlay: false,
  baseAssetPath: new URL(
    `${import.meta.env.BASE_URL}xr-profiles/`,
    window.location.href,
  ).href,
});
