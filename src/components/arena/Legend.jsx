import OverlayPortal from "./OverlayPortal";
import { LEGEND_ENTRIES } from "./constants";

export default function Legend() {
  return (
    <OverlayPortal>
      <div
        style={{
          position: "fixed",
          left: "16px",
          top: "16px",
          zIndex: 50,
          pointerEvents: "none",
          color: "#fff",
          backgroundColor: "rgba(0,0,0,0.65)",
          padding: "8px 12px",
          borderRadius: "6px",
          fontSize: "10px",
          fontFamily: "monospace",
          backdropFilter: "blur(8px)",
        }}
      >
        <div style={{ marginBottom: "4px", fontWeight: "bold", fontSize: "11px" }}>Unit Types</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {LEGEND_ENTRIES.map((entry, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <div
                style={{
                  width: "20px",
                  height: "20px",
                  backgroundImage: `url(${entry.src})`,
                  backgroundSize: `${20 * entry.frames}px 20px`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "0px 0px",
                  imageRendering: "pixelated",
                  animationName: entry.frames > 1 ? "sprite-bg" : "none",
                  animationDuration: "1.2s",
                  animationTimingFunction: `steps(${entry.frames})`,
                  animationIterationCount: "infinite",
                  ["--sheetShift"]: `${20 * entry.frames}px`,
                }}
              />
              <span>{entry.label}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: "6px", display: "flex", flexDirection: "column", gap: "2px" }}>
          <span>
            <span style={{ color: "#3b82f6" }}>{"\u2588"}</span> Team A (left)
          </span>
          <span>
            <span style={{ color: "#ef4444" }}>{"\u2588"}</span> Team B (right)
          </span>
        </div>
      </div>
    </OverlayPortal>
  );
}
