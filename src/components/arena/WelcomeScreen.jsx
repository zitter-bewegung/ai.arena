const openReplayPicker = (onLoaded, onError) => {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json";
  input.onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        onLoaded(JSON.parse(ev.target.result));
      } catch (err) {
        console.error("Failed to parse game log:", err);
        onError(err);
      }
    };
    reader.readAsText(file);
  };
  input.click();
};

export default function WelcomeScreen({
  fading,
  fadeMs,
  titleScreenSrc,
  onPlay,
  onReplayLoaded,
  onReplayError,
}) {
  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center transition-opacity ${fading ? "opacity-0" : "opacity-100"}`}
      style={{ transitionDuration: `${fadeMs}ms` }}
    >
      <div
        className="fixed inset-0 bg-center bg-cover bg-no-repeat blur-sm"
        style={{ backgroundImage: `url(${titleScreenSrc})` }}
      />
      <div className="relative z-10 pointer-events-auto text-center bg-black/60 text-white px-6 py-6 rounded">
        <div className="text-3xl font-semibold">CSS Arena</div>
        <div className="mt-3 text-sm">натисніть Play щоб розпочати гру</div>
        <div className="mt-5 flex gap-3 justify-center">
          <button
            type="button"
            className="bg-white/90 text-black px-5 py-2 rounded cursor-pointer"
            onClick={onPlay}
          >
            Play
          </button>
          <button
            type="button"
            className="bg-white/90 text-black px-5 py-2 rounded cursor-pointer"
            onClick={() => openReplayPicker(onReplayLoaded, onReplayError)}
          >
            Load Replay
          </button>
        </div>
      </div>
    </div>
  );
}
