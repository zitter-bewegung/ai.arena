import { useCallback, useEffect, useState } from "react";
import {
  getRawActions,
  inferTeamFromUnitName,
  normalizeActionTypeKey,
  normalizeUnitName,
} from "../lib/normalize";

// Infers the player's team from the first non-"appears" action and drives the label fade-in.
export function usePlayerTeam(gameStarted, teamResponse) {
  const [team, setTeam] = useState(null);
  const [labelVisible, setLabelVisible] = useState(false);
  const [labelOpaque, setLabelOpaque] = useState(false);

  useEffect(() => {
    if (!gameStarted) return;
    if (!teamResponse) return;

    const rawActions = getRawActions(teamResponse);
    if (!Array.isArray(rawActions) || rawActions.length === 0) return;

    const findFirstByActionType = (wantedKey) => {
      for (const a of rawActions) {
        if (!a || typeof a !== "object") continue;
        const k = normalizeActionTypeKey(a.actionType);
        if (k === wantedKey) return a;
      }
      return null;
    };

    const firstMove = findFirstByActionType("moves");
    const firstNonAppears =
      firstMove ??
      rawActions.find(
        (a) => a && typeof a === "object" && normalizeActionTypeKey(a.actionType) !== "appears",
      ) ??
      null;

    const unitName = normalizeUnitName(firstNonAppears);
    const team = inferTeamFromUnitName(unitName);
    if (!team) return;

    setTeam(team);
    setLabelVisible(true);
    setLabelOpaque(false);

    const fadeInId = window.setTimeout(() => setLabelOpaque(true), 0);

    return () => {
      window.clearTimeout(fadeInId);
    };
  }, [gameStarted, teamResponse]);

  const reset = useCallback(() => {
    setTeam(null);
    setLabelVisible(false);
    setLabelOpaque(false);
  }, []);

  return { team, labelVisible, labelOpaque, reset };
}
