import { useState } from "react";
import OverlayPortal from "./OverlayPortal";

export default function PlaybackControls({ playback, total }) {
  const {
    currentStep,
    isPlaying,
    playbackSpeed,
    setPlaybackSpeed,
    turnEntries,
    currentTurnIndex,
    seekTo,
    handlePlayPause,
    handleStepForward,
    handleStepBackward,
    handleStepForward10,
    handleStepBackward10,
    handleSkipToStart,
    handleSkipToEnd,
  } = playback;
  const [hidden, setHidden] = useState(false);

  return (
    <OverlayPortal>
      <div
        style={{
          position: "fixed",
          bottom: "16px",
          left: "16px",
          zIndex: 50,
          pointerEvents: "auto",
        }}
      >
        {hidden ? (
          <button
            type="button"
            onClick={() => setHidden(false)}
            title="Show playback controls"
            style={{
              backgroundColor: "rgba(0,0,0,0.8)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: "8px",
              color: "#fff",
              fontSize: "18px",
              width: "40px",
              height: "40px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {"▶"}
          </button>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              backgroundColor: "rgba(0,0,0,0.8)",
              borderRadius: "8px",
              padding: "10px 14px",
              fontFamily: "monospace",
              fontSize: "12px",
              color: "#fff",
              userSelect: "none",
              backdropFilter: "blur(8px)",
              minWidth: "320px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "-2px" }}>
              <button
                type="button"
                onClick={() => setHidden(true)}
                title="Hide playback controls"
                style={{
                  background: "none",
                  border: "none",
                  color: "#888",
                  fontSize: "14px",
                  cursor: "pointer",
                  padding: "0 2px",
                  lineHeight: 1,
                }}
              >
                {"✕"}
              </button>
            </div>
            {/* Playback buttons row */}
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <button
                type="button"
                onClick={handleSkipToStart}
                title="Skip to start"
                style={controlBtnStyle}
              >
                {"\u23EE"}
              </button>
              <button
                type="button"
                onClick={handleStepBackward10}
                title="Back 10 steps"
                style={{ ...controlBtnStyle, fontSize: "10px", width: "32px" }}
              >
                -10
              </button>
              <button
                type="button"
                onClick={handleStepBackward}
                title="Previous action"
                style={controlBtnStyle}
              >
                {"\u23EA"}
              </button>
              <button
                type="button"
                onClick={handlePlayPause}
                title={isPlaying ? "Pause" : "Play"}
                style={{ ...controlBtnStyle, fontSize: "16px", width: "32px" }}
              >
                {isPlaying ? "\u23F8" : "\u25B6"}
              </button>
              <button
                type="button"
                onClick={handleStepForward}
                title="Next action"
                style={controlBtnStyle}
              >
                {"\u23E9"}
              </button>
              <button
                type="button"
                onClick={handleStepForward10}
                title="Forward 10 steps"
                style={{ ...controlBtnStyle, fontSize: "10px", width: "32px" }}
              >
                +10
              </button>
              <button
                type="button"
                onClick={handleSkipToEnd}
                title="Skip to end"
                style={controlBtnStyle}
              >
                {"\u23ED"}
              </button>

              <span
                style={{
                  margin: "0 6px",
                  color: "#aaa",
                  fontSize: "11px",
                  minWidth: "70px",
                  textAlign: "center",
                }}
              >
                {currentStep + 1} / {total}
              </span>

              <select
                value={playbackSpeed}
                onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                title="Playback speed"
                style={{
                  background: "rgba(255,255,255,0.15)",
                  border: "1px solid rgba(255,255,255,0.3)",
                  borderRadius: "4px",
                  color: "#fff",
                  fontSize: "11px",
                  padding: "2px 4px",
                  cursor: "pointer",
                  outline: "none",
                }}
              >
                <option value={0.25}>0.25x</option>
                <option value={0.5}>0.5x</option>
                <option value={1}>1x</option>
                <option value={2}>2x</option>
                <option value={4}>4x</option>
                <option value={8}>8x</option>
              </select>
            </div>
            {/* Slider */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%" }}>
              <span style={{ color: "#888", fontSize: "10px", minWidth: "14px" }}>1</span>
              <input
                type="range"
                min={0}
                max={total - 1}
                value={currentStep}
                onChange={(e) => {
                  seekTo(Number(e.target.value));
                }}
                style={{
                  flex: 1,
                  height: "4px",
                  cursor: "pointer",
                  accentColor: "#3b82f6",
                }}
              />
              <span style={{ color: "#888", fontSize: "10px", minWidth: "14px" }}>{total}</span>
            </div>

            {/* Turn dropdown */}
            {turnEntries.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: "6px", width: "100%" }}>
                <span style={{ color: "#aaa", fontSize: "10px", whiteSpace: "nowrap" }}>Turn:</span>
                <select
                  value={currentTurnIndex}
                  onChange={(e) => {
                    const idx = Number(e.target.value);
                    const entry = turnEntries[idx];
                    if (entry) {
                      seekTo(entry.stepIndex);
                    }
                  }}
                  style={{
                    flex: 1,
                    background: "rgba(255,255,255,0.12)",
                    border: "1px solid rgba(255,255,255,0.25)",
                    borderRadius: "4px",
                    color: "#fff",
                    fontSize: "10px",
                    padding: "3px 4px",
                    cursor: "pointer",
                    outline: "none",
                    maxWidth: "300px",
                  }}
                >
                  {turnEntries.map((entry, idx) => (
                    <option key={idx} value={idx}>
                      {entry.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}
      </div>
    </OverlayPortal>
  );
}

const controlBtnStyle = {
  background: "rgba(255,255,255,0.1)",
  border: "1px solid rgba(255,255,255,0.25)",
  borderRadius: "4px",
  color: "#fff",
  fontSize: "14px",
  width: "28px",
  height: "28px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  padding: 0,
  lineHeight: 1,
};
