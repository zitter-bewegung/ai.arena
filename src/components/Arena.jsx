import { useMemo, useState } from "react";
import ActionOverlay from "./arena/ActionOverlay";
import BattleLog from "./arena/BattleLog";
import Legend from "./arena/Legend";
import PlaybackControls from "./arena/PlaybackControls";
import PlayerTeamBadge from "./arena/PlayerTeamBadge";
import TeamNameLabels from "./arena/TeamNameLabels";
import UnitsLayer from "./arena/UnitsLayer";
import WelcomeScreen from "./arena/WelcomeScreen";
import WinnerBanner from "./arena/WinnerBanner";
import {
  PLAYER_TEAM_FADE_MS,
  TERRAIN_SRC,
  TILE_SIZE,
  TITLE_SCREEN_SRC,
  UNITS_PER_TEAM,
  WELCOME_FADE_MS,
} from "./arena/constants";
import { useBattleData } from "./arena/hooks/useBattleData";
import { usePlayback } from "./arena/hooks/usePlayback";
import { usePlayerTeam } from "./arena/hooks/usePlayerTeam";
import { buildSnapshots } from "./arena/lib/buildSnapshots";
import { getRawActions } from "./arena/lib/normalize";
import { createInitialUnits, generatePlacements } from "./arena/lib/placements";

const Arena = () => {
  const [terrainLoaded, setTerrainLoaded] = useState(false);
  const [terrainSize, setTerrainSize] = useState({ w: 0, h: 0 });

  const [gameStarted, setGameStarted] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [welcomeFading, setWelcomeFading] = useState(false);

  const { teamResponse, teamError, setTeamResponse, setTeamError } = useBattleData(gameStarted);
  const playerTeam = usePlayerTeam(gameStarted, teamResponse);

  const { cols, rows } = useMemo(
    () => ({
      cols: terrainSize.w ? Math.floor(terrainSize.w / TILE_SIZE) : 0,
      rows: terrainSize.h ? Math.floor(terrainSize.h / TILE_SIZE) : 0,
    }),
    [terrainSize.h, terrainSize.w],
  );

  // Random layout shown until the backend response is turned into snapshots.
  const placements = useMemo(
    () => (terrainLoaded ? generatePlacements({ cols, rows, unitsPerTeam: UNITS_PER_TEAM }) : []),
    [cols, rows, terrainLoaded],
  );
  const seedUnits = useMemo(
    () => (gameStarted && terrainLoaded ? createInitialUnits(placements) : []),
    [gameStarted, placements, terrainLoaded],
  );

  // Pre-compute every action as a snapshot.
  const { snapshots, winner } = useMemo(() => {
    if (!gameStarted || !teamResponse || !terrainLoaded || cols === 0 || rows === 0 || teamError) {
      return { snapshots: [], winner: null };
    }
    return buildSnapshots({ rawActions: getRawActions(teamResponse), cols, rows });
  }, [cols, gameStarted, rows, teamError, teamResponse, terrainLoaded]);

  const playback = usePlayback({ snapshots, winner, seedUnits });
  const { units, battleLog, battleWinner, currentAction, highlightMap } = playback;

  // replayData === null -> ask the backend for a new battle.
  const startGame = (replayData) => {
    setTeamError(null);
    setTeamResponse(replayData);
    playback.reset();
    playerTeam.reset();
    setGameStarted(true);
    setWelcomeFading(true);
    window.setTimeout(() => setShowWelcome(false), WELCOME_FADE_MS);
  };

  const metadata = teamResponse?.metadata;
  const uiVisible = gameStarted && !showWelcome;

  return (
    <>
      <div className="fixed inset-0 z-0 overflow-hidden flex items-center justify-center">
        <div
          className="absolute inset-0 bg-center bg-cover bg-no-repeat blur-md scale-105"
          style={{ backgroundImage: `url(${TERRAIN_SRC})` }}
        />

        <div className="relative z-10" style={{ imageRendering: "pixelated" }}>
          {showWelcome && (
            <WelcomeScreen
              fading={welcomeFading}
              fadeMs={WELCOME_FADE_MS}
              titleScreenSrc={TITLE_SCREEN_SRC}
              onPlay={() => startGame(null)}
              onReplayLoaded={startGame}
              onReplayError={setTeamError}
            />
          )}

          {playerTeam.labelVisible && playerTeam.team && (
            <PlayerTeamBadge
              team={playerTeam.team}
              opaque={playerTeam.labelOpaque}
              fadeMs={PLAYER_TEAM_FADE_MS}
            />
          )}

          <WinnerBanner winner={battleWinner} />

          <img
            src={TERRAIN_SRC}
            alt=""
            className="block max-w-none"
            width={terrainSize.w || undefined}
            height={terrainSize.h || undefined}
            onLoad={(e) => {
              setTerrainLoaded(true);
              setTerrainSize({
                w: e.currentTarget.naturalWidth,
                h: e.currentTarget.naturalHeight,
              });
            }}
          />

          <div className="absolute inset-0 pointer-events-none">
            {terrainLoaded && (
              <ActionOverlay action={currentAction} units={units} terrainSize={terrainSize} />
            )}
            <UnitsLayer units={units} highlightMap={highlightMap} />
          </div>

          <TeamNameLabels metadata={metadata} />

          {uiVisible && <Legend />}
        </div>
      </div>

      {uiVisible && snapshots.length > 0 && (
        <PlaybackControls playback={playback} total={snapshots.length} />
      )}

      <BattleLog entries={battleLog} metadata={metadata} />
    </>
  );
};

export default Arena;
