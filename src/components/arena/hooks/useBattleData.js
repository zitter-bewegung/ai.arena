import { useEffect, useState } from "react";
import { calculateRandomTeam } from "../../../api/battleCalculator";

// Fetches a battle from the backend once the game starts (unless a replay was loaded).
export function useBattleData(gameStarted) {
  const [teamResponse, setTeamResponse] = useState(null);
  const [, setTeamLoading] = useState(false);
  const [teamError, setTeamError] = useState(null);

  useEffect(() => {
    if (!gameStarted) return;
    // Skip API call if teamResponse is already set (e.g. loaded from a replay file)
    if (teamResponse) return;
    let cancelled = false;

    const run = async () => {
      setTeamLoading(true);
      setTeamError(null);

      try {
        const body = {
          battleId: crypto.randomUUID?.() ?? `${Date.now()}`,
          winner: "",
          actions: [],
        };

        const data = await calculateRandomTeam(body);
        if (!cancelled) {
          setTeamResponse(data);
          console.log("Random team response:", data);
        }
      } catch (err) {
        if (!cancelled) {
          setTeamError(err);
          console.error("Random team API error:", err);
        }
      } finally {
        if (!cancelled) setTeamLoading(false);
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [gameStarted]);

  return { teamResponse, teamError, setTeamResponse, setTeamError };
}
