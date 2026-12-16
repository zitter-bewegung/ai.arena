import { units as unitDefs } from "../../../units";
import { createCellToCoord, getFootprintCells, getPlayableBounds } from "./grid";
import { SPRITE_SHEETS } from "../constants";

// Random initial layout shown before the backend response arrives.
export const generatePlacements = ({ cols, rows, unitsPerTeam }) => {
  if (cols === 0 || rows === 0) return [];

  const bounds = getPlayableBounds(cols, rows);
  const {
    minX: playableMinX,
    minY: playableMinY,
    maxX: playableMaxX,
    maxY: playableMaxY,
    cols: playableCols,
  } = bounds;
  const cellToCoord = createCellToCoord(bounds);

  const centerCol = playableMinX + Math.floor(playableCols / 2);

  const isOutOfBounds = (x, y) =>
    x < playableMinX || x >= playableMaxX || y < playableMinY || y >= playableMaxY;

  const inTeamAZone = (x) => x < centerCol;
  const inTeamBZone = (x) => x >= centerCol;

  const desiredPerTeam = Math.max(1, unitsPerTeam);

  let idCounter = 0;

  const occupied = new Set();
  const keyOf = (x, y) => `${x},${y}`;

  const spriteAt = (spriteIndex) => SPRITE_SHEETS[spriteIndex] ?? SPRITE_SHEETS[0];
  const randomInt = (minInclusive, maxInclusive) =>
    Math.floor(Math.random() * (maxInclusive - minInclusive + 1)) + minInclusive;
  const randomSpriteIndex = () => Math.floor(Math.random() * SPRITE_SHEETS.length);

  const shuffleInPlace = (arr) => {
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const buildSpritePlan = () => {
    const plan = [];
    for (let i = 0; i < desiredPerTeam; i += 1) {
      plan.push(i < SPRITE_SHEETS.length ? i : randomSpriteIndex());
    }
    return shuffleInPlace(plan);
  };

  const canPlace = (team, x, y, sprite) => {
    const wTiles = Math.max(1, Math.floor(sprite.footprintW || 1));
    const hTiles = Math.max(1, Math.floor(sprite.footprintH || 1));

    if (team === "A" && !inTeamAZone(x)) return false;
    if (team === "B" && !inTeamBZone(x)) return false;

    for (let dy = 0; dy < hTiles; dy += 1) {
      for (let dx = 0; dx < wTiles; dx += 1) {
        const cx = x + dx;
        const cy = y + dy;

        if (isOutOfBounds(cx, cy)) return false;
        if (team === "A" && !inTeamAZone(cx)) return false;
        if (team === "B" && !inTeamBZone(cx)) return false;
        if (occupied.has(keyOf(cx, cy))) return false;
      }
    }

    return true;
  };

  const commitPlacement = (team, x, y, spriteIndex) => {
    const sprite = spriteAt(spriteIndex);
    const wTiles = Math.max(1, Math.floor(sprite.footprintW || 1));
    const hTiles = Math.max(1, Math.floor(sprite.footprintH || 1));

    for (const cell of getFootprintCells(x, y, sprite)) {
      occupied.add(keyOf(cell.x, cell.y));
    }

    return {
      id: `u${idCounter++}`,
      team,
      x,
      y,
      spriteIndex,
      footprintW: wTiles,
      footprintH: hTiles,
      coord: cellToCoord(x, y),
      direction: team === "A" ? "right" : "left",
    };
  };

  const tryPlaceOne = (team, spriteIndex, maxAttempts = 1500) => {
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const sprite = spriteAt(spriteIndex);
      const wTiles = Math.max(1, Math.floor(sprite.footprintW || 1));
      const hTiles = Math.max(1, Math.floor(sprite.footprintH || 1));

      const minX = playableMinX;
      const maxX = playableMaxX - wTiles;
      const minY = playableMinY;
      const maxY = playableMaxY - hTiles;

      if (maxX < minX || maxY < minY) return null;

      let x = randomInt(minX, maxX);
      if (team === "A") x = randomInt(minX, Math.min(maxX, centerCol - 1));
      if (team === "B") x = randomInt(Math.max(minX, centerCol), maxX);

      const y = randomInt(minY, maxY);

      if (!canPlace(team, x, y, sprite)) continue;
      return commitPlacement(team, x, y, spriteIndex);
    }

    return null;
  };

  const results = [];

  const planA = buildSpritePlan();
  const planB = buildSpritePlan();

  for (let i = 0; i < desiredPerTeam; i += 1) {
    const placed = tryPlaceOne("A", planA[i]);
    if (!placed) break;
    results.push(placed);
  }
  for (let i = 0; i < desiredPerTeam; i += 1) {
    const placed = tryPlaceOne("B", planB[i]);
    if (!placed) break;
    results.push(placed);
  }

  return results;
};

// Turns placements into full unit objects (HP, action fields, ...).
export const createInitialUnits = (placements) => {
  return placements.map((p) => {
    const def = unitDefs.find((u) => u.unitType === p.spriteIndex);
    return {
      ...p,
      unitType: p.spriteIndex,
      unitName: def?.unitName ?? `Unit ${p.spriteIndex}`,
      actionType: null,
      target: "",
      amount: 0,
      destination: "",
      hp: 10,
      maxHp: 10,
      moveMs: 0,
      opacity: 1,
      fadeMs: 0,
      isDying: false,
    };
  });
};
