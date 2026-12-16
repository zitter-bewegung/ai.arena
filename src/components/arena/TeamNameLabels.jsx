// "Team A" / "Team B" labels on both sides of the arena, with checkpoint names from replay metadata.
export default function TeamNameLabels({ metadata }) {
  const meta = metadata;
  let labelA = "Team A";
  let labelB = "Team B";
  if (meta) {
    if (meta.mode === "pvb") {
      // agentTeam tells us which team the checkpoint controls
      if (meta.agentTeam?.toLowerCase().includes("a")) {
        labelA = meta.checkpointA || "Agent";
        labelB = "Server Bot";
      } else {
        labelA = "Server Bot";
        labelB = meta.checkpointA || "Agent";
      }
    } else if (meta.mode === "pvp") {
      // teamA/teamB say which team name each client got
      if (meta.teamA?.toLowerCase().includes("a")) {
        labelA = meta.checkpointA || "Agent A";
        labelB = meta.checkpointB || "Agent B";
      } else {
        labelA = meta.checkpointB || "Agent B";
        labelB = meta.checkpointA || "Agent A";
      }
    }
  }
  // Strip .pt extension for cleaner display
  const clean = (s) => s.replace(/\.pt$/, "");
  return (
    <>
      <div
        className="absolute top-1/2 -translate-y-1/2 -left-3 -translate-x-full z-20 pointer-events-none text-sm bg-black/60 px-3 py-2 rounded text-center"
        style={{ color: "#3b82f6", maxWidth: "160px" }}
      >
        <div>Team A</div>
        {meta && (
          <div style={{ fontSize: "10px", opacity: 0.7, marginTop: "2px" }}>{clean(labelA)}</div>
        )}
      </div>
      <div
        className="absolute top-1/2 -translate-y-1/2 -right-3 translate-x-full z-20 pointer-events-none text-sm bg-black/60 px-3 py-2 rounded text-center"
        style={{ color: "#ef4444", maxWidth: "160px" }}
      >
        <div>Team B</div>
        {meta && (
          <div style={{ fontSize: "10px", opacity: 0.7, marginTop: "2px" }}>{clean(labelB)}</div>
        )}
      </div>
    </>
  );
}
