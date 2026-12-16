const LABELS = { A: "Team A wins", B: "Team B wins", Draw: "Draw" };

export default function WinnerBanner({ winner }) {
  const label = LABELS[winner];
  if (!label) return null;

  return (
    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-auto text-sm bg-black/60 text-white px-3 py-2 rounded flex items-center gap-3">
      <span>{label}</span>
      <button
        type="button"
        className="bg-white/90 text-black px-3 py-1 rounded cursor-pointer"
        onClick={() => window.location.reload()}
      >
        Restart
      </button>
    </div>
  );
}
