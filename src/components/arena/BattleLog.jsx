import { useEffect, useRef } from "react";
import OverlayPortal from "./OverlayPortal";

export default function BattleLog({ entries, metadata }) {
  const logRef = useRef(null);

  // Auto-scroll to the newest entry.
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [entries]);

  return (
    <OverlayPortal>
      <div
        ref={logRef}
        style={{
          position: "absolute",
          right: "16px",
          top: "16px",
          bottom: "16px",
          width: "320px",
          backgroundColor: "rgba(0,0,0,0.75)",
          color: "#fff",
          borderRadius: "6px",
          overflowY: "auto",
          fontSize: "11px",
          fontFamily: "monospace",
          padding: "8px",
          scrollbarWidth: "thin",
          pointerEvents: "auto",
        }}
      >
        <div
          style={{
            fontWeight: "bold",
            fontSize: "12px",
            marginBottom: "6px",
            borderBottom: "1px solid rgba(255,255,255,0.2)",
            paddingBottom: "4px",
          }}
        >
          Battle Log
        </div>
        {metadata && (
          <div
            style={{
              color: "#aaa",
              fontSize: "10px",
              marginBottom: "6px",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
              paddingBottom: "4px",
            }}
          >
            <div>{metadata.mode === "pvp" ? "PvP" : "PvB"} Replay</div>
            {metadata.checkpointA && <div>A: {metadata.checkpointA}</div>}
            {metadata.checkpointB && <div>B: {metadata.checkpointB}</div>}
          </div>
        )}
        {entries.length === 0 && <div style={{ color: "#888" }}>Waiting for battle...</div>}
        {entries.map((entry, idx) => {
          const isAttack = entry.text.startsWith("[ATK]");
          const isCounter = entry.text.startsWith("[CTR]");
          const isKill = entry.text.startsWith("[KILL]");
          const isDmg = entry.text.startsWith("[DMG]");
          const isSpawn = entry.text.startsWith("[SPAWN]");
          // Add a separator line before attack entries to group action sequences
          const prevEntry = idx > 0 ? entries[idx - 1] : null;
          const showSeparator =
            isAttack &&
            prevEntry &&
            !prevEntry.text.startsWith("[ATK]") &&
            !prevEntry.text.startsWith("[CTR]");
          return (
            <div key={entry.id}>
              {showSeparator && (
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", margin: "4px 0" }} />
              )}
              <div
                style={{
                  color: entry.color || "#ccc",
                  marginBottom: "2px",
                  lineHeight: "1.4",
                  fontWeight: isAttack || isKill ? "bold" : "normal",
                  fontStyle: isCounter ? "italic" : "normal",
                  fontSize: isKill ? "12px" : "11px",
                  opacity: isSpawn ? 0.7 : 1,
                  paddingLeft: isDmg || isCounter ? "12px" : "0",
                }}
              >
                {entry.text}
              </div>
            </div>
          );
        })}
      </div>
    </OverlayPortal>
  );
}
