// "Ваша команда" label shown next to the player's side of the arena.
export default function PlayerTeamBadge({ team, opaque, fadeMs }) {
  const side = team === "A" ? "-left-3 -translate-x-full" : "-right-3 translate-x-full";
  return (
    <div
      className={`absolute top-1/2 -translate-y-1/2 -mt-12 ${side} z-20 pointer-events-none text-sm bg-black/60 text-white px-3 py-2 rounded transition-opacity ${opaque ? "opacity-100" : "opacity-0"}`}
      style={{ transitionDuration: `${fadeMs}ms` }}
    >
      Ваша команда
    </div>
  );
}
