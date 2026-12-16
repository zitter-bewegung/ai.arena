import { gridToPixelCenter } from "./lib/grid";

// SVG layer: movement trails, attack lines and damage indicators for the current step.
export default function ActionOverlay({ action: currentAction, units, terrainSize }) {
  if (!currentAction) return null;

  return (
    <svg
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 1,
      }}
      viewBox={`0 0 ${terrainSize.w} ${terrainSize.h}`}
    >
      <defs>
        <marker
          id="arrowhead-attack-a"
          markerWidth="8"
          markerHeight="6"
          refX="7"
          refY="3"
          orient="auto"
        >
          <polygon points="0 0, 8 3, 0 6" fill="#00eaff" />
        </marker>
        <marker
          id="arrowhead-attack-b"
          markerWidth="8"
          markerHeight="6"
          refX="7"
          refY="3"
          orient="auto"
        >
          <polygon points="0 0, 8 3, 0 6" fill="#ff2200" />
        </marker>
        <marker
          id="arrowhead-move-a"
          markerWidth="6"
          markerHeight="5"
          refX="5"
          refY="2.5"
          orient="auto"
        >
          <polygon points="0 0, 6 2.5, 0 5" fill="#00eaff" />
        </marker>
        <marker
          id="arrowhead-move-b"
          markerWidth="6"
          markerHeight="5"
          refX="5"
          refY="2.5"
          orient="auto"
        >
          <polygon points="0 0, 6 2.5, 0 5" fill="#ff6600" />
        </marker>
      </defs>

      {/* Movement trail */}
      {currentAction.type === "moves" &&
        Number.isFinite(currentAction.prevX) &&
        Number.isFinite(currentAction.prevY) &&
        (() => {
          const movingUnit = units.find((u) => u.unitName === currentAction.unitName);
          const fw = movingUnit?.footprintW || 1;
          const fh = movingUnit?.footprintH || 1;
          const from = gridToPixelCenter(currentAction.prevX, currentAction.prevY, fw, fh);
          const to = gridToPixelCenter(currentAction.toX, currentAction.toY, fw, fh);
          const moveColor = currentAction.team === "A" ? "#00eaff" : "#ff6600";
          const arrowId = currentAction.team === "A" ? "arrowhead-move-a" : "arrowhead-move-b";
          return (
            <>
              <line
                x1={from.px}
                y1={from.py}
                x2={to.px}
                y2={to.py}
                stroke={moveColor}
                strokeWidth="2.5"
                strokeDasharray="6 4"
                opacity="0.9"
                markerEnd={`url(#${arrowId})`}
              />
              <circle cx={from.px} cy={from.py} r="4" fill={moveColor} opacity="0.7" />
            </>
          );
        })()}

      {/* Attack line */}
      {currentAction.type === "attacks" &&
        Number.isFinite(currentAction.attackerX) &&
        Number.isFinite(currentAction.targetX) &&
        (() => {
          const from = gridToPixelCenter(
            currentAction.attackerX,
            currentAction.attackerY,
            currentAction.attackerFootprintW || 1,
            currentAction.attackerFootprintH || 1,
          );
          const to = gridToPixelCenter(
            currentAction.targetX,
            currentAction.targetY,
            currentAction.targetFootprintW || 1,
            currentAction.targetFootprintH || 1,
          );
          const atkColor = currentAction.team === "A" ? "#00eaff" : "#ff2200";
          const arrowId = currentAction.team === "A" ? "arrowhead-attack-a" : "arrowhead-attack-b";
          return (
            <>
              <line
                x1={from.px}
                y1={from.py}
                x2={to.px}
                y2={to.py}
                stroke={atkColor}
                strokeWidth="3"
                opacity="1"
                markerEnd={`url(#${arrowId})`}
              />
              {/* Impact burst at target */}
              <circle
                cx={to.px}
                cy={to.py}
                r="8"
                fill="none"
                stroke={atkColor}
                strokeWidth="3"
                opacity="0.8"
              />
              <circle
                cx={to.px}
                cy={to.py}
                r="14"
                fill="none"
                stroke={atkColor}
                strokeWidth="2"
                opacity="0.5"
              />
            </>
          );
        })()}

      {/* Damage indicator */}
      {currentAction.type === "looseshealth" &&
        (() => {
          const damagedUnit = units.find((u) => u.unitName === currentAction.unitName);
          if (!damagedUnit) return null;
          const pos = gridToPixelCenter(
            damagedUnit.x,
            damagedUnit.y,
            damagedUnit.footprintW || 1,
            damagedUnit.footprintH || 1,
          );
          return (
            <>
              <circle
                cx={pos.px}
                cy={pos.py}
                r="10"
                fill="none"
                stroke="#ff4444"
                strokeWidth="2"
                opacity="0.6"
              />
              <text
                x={pos.px + 14}
                y={pos.py - 10}
                fill="#ff4444"
                fontSize="12"
                fontFamily="monospace"
                fontWeight="bold"
                style={{ textShadow: "0 0 4px rgba(0,0,0,0.8)" }}
              >
                -{currentAction.delta}
              </text>
            </>
          );
        })()}
    </svg>
  );
}
