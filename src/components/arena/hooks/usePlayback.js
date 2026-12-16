import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/**
 * Playback over pre-computed snapshots: current step, auto-advance, speed,
 * derived units / battle log / winner and the control handlers.
 */
export function usePlayback({ snapshots, winner, seedUnits }) {
  const [units, setUnits] = useState([]);
  const [battleLog, setBattleLog] = useState([]);
  const [battleWinner, setBattleWinner] = useState(null);

  const [currentStep, setCurrentStep] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const isPlayingRef = useRef(false);
  isPlayingRef.current = isPlaying;

  // Show the random seed layout until the first snapshot is applied.
  useEffect(() => {
    if (!seedUnits.length) return;
    setUnits((prev) => (prev.length ? prev : seedUnits));
  }, [seedUnits]);

  // Start playback when snapshots become available
  useEffect(() => {
    if (snapshots.length > 0) {
      setCurrentStep(0);
      setIsPlaying(true);
      setBattleLog([]);
      setBattleWinner(null);
    }
  }, [snapshots]);

  // Auto-advance playback
  useEffect(() => {
    if (!isPlaying || snapshots.length === 0) return;
    if (currentStep >= snapshots.length - 1) {
      setIsPlaying(false);
      if (winner) {
        setBattleWinner(winner);
        const winColor = winner === "A" ? "#3b82f6" : winner === "B" ? "#ef4444" : "#fff";
        const winText = winner === "A" ? "Team A wins!" : winner === "B" ? "Team B wins!" : "Draw!";
        setBattleLog((prev) => [...prev, { id: prev.length, text: winText, color: winColor }]);
      }
      return;
    }

    const ms = (snapshots[currentStep]?.stepMs || 250) / playbackSpeed;
    const timer = setTimeout(() => {
      setCurrentStep((s) => Math.min(s + 1, snapshots.length - 1));
    }, ms);

    return () => clearTimeout(timer);
  }, [isPlaying, currentStep, snapshots, playbackSpeed, winner]);

  // Apply current snapshot to units and log
  useEffect(() => {
    if (currentStep < 0 || !snapshots[currentStep]) return;
    const snap = snapshots[currentStep];
    const playing = isPlayingRef.current;

    // When stepping manually, disable movement transitions
    if (playing) {
      setUnits(snap.units);
    } else {
      setUnits(snap.units.map((u) => ({ ...u, moveMs: 0, fadeMs: 0 })));
    }

    // Build log up to current step
    const logs = [];
    for (let i = 0; i <= currentStep; i++) {
      const s = snapshots[i];
      if (s.log) logs.push({ id: i, text: s.log.text, color: s.log.color });
    }
    setBattleLog(logs);

    // Winner display
    if (currentStep === snapshots.length - 1 && winner) {
      setBattleWinner(winner);
    } else {
      setBattleWinner(null);
    }
  }, [currentStep, snapshots, winner]);

  // Playback control handlers
  const handlePlayPause = useCallback(() => {
    if (!isPlaying && currentStep >= snapshots.length - 1) {
      // Restart from beginning if at end
      setCurrentStep(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  }, [isPlaying, currentStep, snapshots.length]);

  const handleStepForward = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep((s) => Math.min(s + 1, snapshots.length - 1));
  }, [snapshots.length]);

  const handleStepBackward = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep((s) => Math.max(s - 1, 0));
  }, []);

  const handleStepBackward10 = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep((s) => Math.max(s - 10, 0));
  }, []);

  const handleStepForward10 = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep((s) => Math.min(s + 10, snapshots.length - 1));
  }, [snapshots.length]);

  const handleSkipToStart = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep(0);
  }, []);

  const handleSkipToEnd = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep(snapshots.length - 1);
  }, [snapshots.length]);

  // Build turn index: group snapshots into logical turns (one per unit action start)
  const turnEntries = useMemo(() => {
    if (snapshots.length === 0) return [];
    const entries = [];
    let turnNum = 1;
    for (let i = 0; i < snapshots.length; i++) {
      const action = snapshots[i].action;
      if (!action) continue;
      const { type, unitName } = action;
      if (type === "moves" || type === "attacks" || type === "appears") {
        const log = snapshots[i].log;
        const isCounter = log?.text?.startsWith("[CTR]");
        if (!isCounter) {
          entries.push({
            stepIndex: i,
            label: `${turnNum}. ${log?.text || `${unitName} ${type}`}`,
          });
          turnNum++;
        }
      }
    }
    return entries;
  }, [snapshots]);

  // Find which turn entry the current step belongs to
  const currentTurnIndex = useMemo(() => {
    if (turnEntries.length === 0) return 0;
    let best = 0;
    for (let i = 0; i < turnEntries.length; i++) {
      if (turnEntries[i].stepIndex <= currentStep) best = i;
      else break;
    }
    return best;
  }, [turnEntries, currentStep]);

  // Current action metadata for overlays
  const currentAction = useMemo(() => {
    if (currentStep < 0 || !snapshots[currentStep]) return null;
    return snapshots[currentStep].action || null;
  }, [currentStep, snapshots]);

  // Highlight map: unitName -> 'attacking' | 'damaged'
  const highlightMap = useMemo(() => {
    const map = {};
    if (!currentAction) return map;
    if (currentAction.type === "attacks") {
      if (currentAction.unitName) map[currentAction.unitName] = "attacking";
      if (currentAction.targetName) map[currentAction.targetName] = "damaged";
    }
    if (currentAction.type === "looseshealth") {
      if (currentAction.unitName) map[currentAction.unitName] = "damaged";
    }
    return map;
  }, [currentAction]);

  const seekTo = useCallback((step) => {
    setIsPlaying(false);
    setCurrentStep(step);
  }, []);

  const reset = useCallback(() => {
    setUnits([]);
    setBattleLog([]);
    setBattleWinner(null);
    setCurrentStep(-1);
    setIsPlaying(false);
  }, []);

  return {
    units,
    battleLog,
    battleWinner,
    currentStep,
    isPlaying,
    playbackSpeed,
    setPlaybackSpeed,
    turnEntries,
    currentTurnIndex,
    currentAction,
    highlightMap,
    seekTo,
    reset,
    handlePlayPause,
    handleStepForward,
    handleStepBackward,
    handleStepForward10,
    handleStepBackward10,
    handleSkipToStart,
    handleSkipToEnd,
  };
}
