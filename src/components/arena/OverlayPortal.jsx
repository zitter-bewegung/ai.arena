import { createPortal } from "react-dom";

// Renders children into #overlay-root (declared in index.html), outside the arena's stacking context.
export default function OverlayPortal({ children }) {
  const root = document.getElementById("overlay-root");
  return root ? createPortal(children, root) : null;
}
