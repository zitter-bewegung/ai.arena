import { SPRITE_SHEETS, TYPE_LABEL_BY_SPRITE_INDEX, UNIT_STATS_BY_TYPE } from "../constants";
import { createCellToCoord, getFootprintCells, getPlayableBounds } from "./grid";
import { normalizeHealthLossKey, normalizeUnitName } from "./normalize";
import { pickSpriteIndexFromBackend } from "./sprites";

const getUnitStats = (unit) => {
  const t = unit?.unitType;
  if (t == null) return null;
  const key = String(t)
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  return UNIT_STATS_BY_TYPE[key] || null;
};

/**
 * Pre-computes the whole battle: one snapshot per backend action.
 * Each snapshot = { units, log, stepMs, action }, so the player can jump to any step.
 */
export const buildSnapshots = ({ rawActions, cols, rows }) => {
  if (!Array.isArray(rawActions) || rawActions.length === 0) {
    return { snapshots: [], winner: null };
  }

  const bounds = getPlayableBounds(cols, rows);
  const {
    minX: playableMinX,
    minY: playableMinY,
    maxX: playableMaxX,
    maxY: playableMaxY,
    cols: playableCols,
    rows: playableRows,
  } = bounds;
  const cellToCoord = createCellToCoord(bounds);

  const parseDestination = (destination) => {
    if (!destination) return null;

    if (typeof destination === "object") {
      const xVal = destination.x ?? destination.col ?? destination.column;
      const yVal = destination.y ?? destination.row;
      if (Number.isFinite(xVal) && Number.isFinite(yVal)) {
        const xNum = Math.trunc(xVal);
        const yNum = Math.trunc(yVal);
        const x = xNum >= 0 && xNum < playableCols ? playableMinX + xNum : xNum;
        const y = yNum >= 0 && yNum < playableRows ? playableMinY + yNum : yNum;
        return { x, y };
      }
      return null;
    }

    if (typeof destination !== "string") return null;
    const trimmed = destination.trim();
    if (!trimmed) return null;

    const mPair = trimmed.match(/^(-?\d+)\s*[, :]\s*(-?\d+)$/);
    if (mPair) {
      const xNum = Number(mPair[1]);
      const yNum = Number(mPair[2]);
      if (!Number.isFinite(xNum) || !Number.isFinite(yNum)) return null;
      const x0 = Math.trunc(xNum);
      const y0 = Math.trunc(yNum);
      const x = x0 >= 0 && x0 < playableCols ? playableMinX + x0 : x0;
      const y = y0 >= 0 && y0 < playableRows ? playableMinY + y0 : y0;
      return { x, y };
    }

    const mCoord = trimmed.match(/^([A-Za-z])\s*(\d+)$/);
    if (mCoord) {
      const letter = mCoord[1].toUpperCase();
      const number = Number(mCoord[2]);
      if (!Number.isFinite(number)) return null;
      const x = playableMinX + (letter.charCodeAt(0) - 65);
      const y = playableMaxY - 1 - (number - 1);
      return { x, y };
    }

    return null;
  };

  const playableColsMid = playableMinX + Math.floor(playableCols / 2);

  const canOccupyAt = (unitsMap, uName, x, y, unitLike) => {
    const occupied = new Set();
    const keyOf = (xx, yy) => `${xx},${yy}`;
    for (const [otherName, other] of unitsMap.entries()) {
      if (otherName === uName) continue;
      for (const c of getFootprintCells(other.x, other.y, other)) {
        occupied.add(keyOf(c.x, c.y));
      }
    }
    for (const c of getFootprintCells(x, y, unitLike)) {
      if (c.x < playableMinX || c.x >= playableMaxX || c.y < playableMinY || c.y >= playableMaxY)
        return false;
      if (occupied.has(keyOf(c.x, c.y))) return false;
    }
    return true;
  };

  const actionStepMs = (action, actionKey) => {
    const ms = action?.durationMs ?? action?.stepMs ?? action?.ms;
    if (Number.isFinite(ms)) return Math.max(0, Math.trunc(ms));
    if (actionKey === "moves") return 450;
    return 250;
  };

  const syncFields = (u, a) => ({
    ...u,
    unitType: a.unitType ?? u.unitType,
    actionType: a.actionType ?? u.actionType,
    target: typeof a.target === "string" ? a.target : u.target,
    amount: Number.isFinite(a.amount) ? a.amount : u.amount,
    destination: typeof a.destination === "string" ? a.destination : u.destination,
  });

  const cloneMap = (m) => {
    const arr = [];
    for (const v of m.values()) arr.push({ ...v });
    return arr;
  };

  // Build snapshots
  const result = [];
  const unitsByName = new Map();
  let lastAttack = null; // { attacker, target } — used to detect counterattacks

  for (const a of rawActions) {
    if (!a || typeof a !== "object") continue;
    const unitName = normalizeUnitName(a);
    if (!unitName) continue;

    const actionKey = normalizeHealthLossKey(a.actionType);
    const stepMs = actionStepMs(a, actionKey);

    const existing = unitsByName.get(unitName);
    if (existing?.isDying && actionKey !== "dies") continue;

    const baseSpriteIndex = existing ? existing.spriteIndex : pickSpriteIndexFromBackend(a);
    const baseSprite = SPRITE_SHEETS[baseSpriteIndex] ?? SPRITE_SHEETS[0];
    const baseFootprintW = Math.max(
      1,
      Math.floor(baseSprite.footprintW || (existing?.footprintW ?? 1)),
    );
    const baseFootprintH = Math.max(
      1,
      Math.floor(baseSprite.footprintH || (existing?.footprintH ?? 1)),
    );

    if (actionKey === "appears") {
      const cell = parseDestination(
        a.destination ?? a.to ?? a.dest ?? a.position ?? a.cell ?? null,
      );
      if (!cell) continue;
      if (
        cell.x < playableMinX ||
        cell.x >= playableMaxX ||
        cell.y < playableMinY ||
        cell.y >= playableMaxY
      )
        continue;

      const lower = unitName.toLowerCase();
      const teamFromName =
        lower.startsWith("teama") || lower.startsWith("team_a")
          ? "A"
          : lower.startsWith("teamb") || lower.startsWith("team_b")
            ? "B"
            : null;
      const team = teamFromName ?? (cell.x < playableColsMid ? "A" : "B");
      const direction = team === "A" ? "right" : "left";

      const candidate = syncFields(
        {
          id: unitName,
          team,
          x: cell.x,
          y: cell.y,
          spriteIndex: baseSpriteIndex,
          footprintW: baseFootprintW,
          footprintH: baseFootprintH,
          coord: cellToCoord(cell.x, cell.y),
          direction,
          unitType: a.unitType,
          unitName,
          actionType: a.actionType ?? null,
          target: typeof a.target === "string" ? a.target : "",
          amount: Number.isFinite(a.amount) ? a.amount : 0,
          destination: typeof a.destination === "string" ? a.destination : "",
          hp: existing?.hp ?? 10,
          maxHp: existing?.maxHp ?? 10,
          moveMs: 0,
          opacity: existing?.opacity ?? 1,
          fadeMs: 0,
          isDying: false,
        },
        a,
      );

      if (!canOccupyAt(unitsByName, unitName, candidate.x, candidate.y, candidate)) continue;

      unitsByName.set(unitName, candidate);
      result.push({
        units: cloneMap(unitsByName),
        log: {
          text: `[SPAWN] ${unitName} appears at ${candidate.coord || "?"}`,
          color: candidate.team === "A" ? "#93c5fd" : "#fca5a5",
        },
        stepMs,
        action: { type: "appears", unitName },
      });
      continue;
    }

    if (!existing) continue;

    if (actionKey === "moves") {
      const cell = parseDestination(
        a.destination ?? a.to ?? a.dest ?? a.position ?? a.cell ?? null,
      );
      if (!cell) continue;
      if (
        cell.x < playableMinX ||
        cell.x >= playableMaxX ||
        cell.y < playableMinY ||
        cell.y >= playableMaxY
      )
        continue;

      const prevX = existing.x;
      const prevY = existing.y;

      const candidate = syncFields(
        {
          ...existing,
          spriteIndex: baseSpriteIndex,
          footprintW: baseFootprintW,
          footprintH: baseFootprintH,
          x: cell.x,
          y: cell.y,
          coord: cellToCoord(cell.x, cell.y) ?? existing.coord,
          moveMs: stepMs,
        },
        a,
      );

      if (!canOccupyAt(unitsByName, unitName, candidate.x, candidate.y, candidate)) continue;

      const dx = candidate.x - existing.x;
      const dy = candidate.y - existing.y;
      const moveDist = Math.round(Math.sqrt(dx * dx + dy * dy) * 10) / 10;
      const nextDirection = dx < 0 ? "left" : dx > 0 ? "right" : existing.direction;
      const fromCoord = cellToCoord(existing.x, existing.y) || "?";
      const moveTypeLabel = TYPE_LABEL_BY_SPRITE_INDEX[existing.spriteIndex] || "";
      const moveStats = getUnitStats(existing);
      const maxMove = moveStats ? moveStats.movement : "?";
      unitsByName.set(unitName, { ...candidate, direction: nextDirection });
      result.push({
        units: cloneMap(unitsByName),
        log: {
          text: `[MOVE]  ${unitName}${moveTypeLabel ? ` (${moveTypeLabel})` : ""} ${fromCoord} -> ${candidate.coord || "?"} (${moveDist}/${maxMove})`,
          color: existing.team === "A" ? "#93c5fd" : "#fca5a5",
        },
        stepMs,
        action: {
          type: "moves",
          unitName,
          prevX,
          prevY,
          toX: cell.x,
          toY: cell.y,
          team: existing.team,
        },
      });
      continue;
    }

    if (actionKey === "attacks") {
      unitsByName.set(unitName, { ...syncFields(existing, a), moveMs: 0 });
      const targetName = typeof a.target === "string" ? a.target : null;
      const targetUnit = targetName ? unitsByName.get(targetName) : null;
      const atkDist = targetUnit
        ? Math.round(
            Math.sqrt((existing.x - targetUnit.x) ** 2 + (existing.y - targetUnit.y) ** 2) * 10,
          ) / 10
        : "?";
      const atkTypeLabel = TYPE_LABEL_BY_SPRITE_INDEX[existing.spriteIndex] || "";
      const tgtTypeLabel = targetUnit
        ? TYPE_LABEL_BY_SPRITE_INDEX[targetUnit.spriteIndex] || ""
        : "";
      const atkStats = getUnitStats(existing);
      const maxRange = atkStats ? atkStats.range : "?";
      const isCounter =
        lastAttack && lastAttack.attacker === targetName && lastAttack.target === unitName;
      const tag = isCounter ? "[CTR]" : "[ATK]";
      const label = isCounter
        ? `${tag}   ${unitName}${atkTypeLabel ? ` (${atkTypeLabel})` : ""} << ${targetName || "?"}${tgtTypeLabel ? ` (${tgtTypeLabel})` : ""} (range ${atkDist}/${maxRange}) [half dmg]`
        : `${tag}   ${unitName}${atkTypeLabel ? ` (${atkTypeLabel})` : ""} >> ${targetName || "?"}${tgtTypeLabel ? ` (${tgtTypeLabel})` : ""} (range ${atkDist}/${maxRange})`;
      lastAttack = { attacker: unitName, target: targetName };
      result.push({
        units: cloneMap(unitsByName),
        log: { text: label, color: existing.team === "A" ? "#93c5fd" : "#fca5a5" },
        stepMs,
        action: {
          type: "attacks",
          unitName,
          targetName,
          attackerX: existing.x,
          attackerY: existing.y,
          attackerFootprintW: existing.footprintW,
          attackerFootprintH: existing.footprintH,
          targetX: targetUnit?.x,
          targetY: targetUnit?.y,
          targetFootprintW: targetUnit?.footprintW,
          targetFootprintH: targetUnit?.footprintH,
          team: existing.team,
        },
      });
      continue;
    }

    if (actionKey === "looseshealth") {
      const delta = Number.isFinite(a.amount) ? Math.abs(a.amount) : 0;
      const maxHp = Number.isFinite(existing.maxHp) ? existing.maxHp : 10;
      const hpNow = Number.isFinite(existing.hp) ? existing.hp : maxHp;
      const nextHp = Math.max(0, hpNow - delta);

      unitsByName.set(unitName, {
        ...syncFields(existing, a),
        hp: nextHp,
        maxHp,
        moveMs: 0,
        opacity: 1,
        fadeMs: 0,
        isDying: false,
      });
      result.push({
        units: cloneMap(unitsByName),
        log: {
          text: `[DMG]   ${unitName} -${delta} HP (${nextHp}/${maxHp})`,
          color: existing.team === "A" ? "#93c5fd" : "#fca5a5",
        },
        stepMs,
        action: { type: "looseshealth", unitName, delta, team: existing.team },
      });
      continue;
    }

    if (actionKey === "dies") {
      const dyingTeam = existing.team;
      unitsByName.delete(unitName);
      result.push({
        units: cloneMap(unitsByName),
        log: {
          text: `[KILL]  ${unitName} destroyed!`,
          color: dyingTeam === "A" ? "#93c5fd" : "#fca5a5",
        },
        stepMs,
        action: { type: "dies", unitName, team: dyingTeam },
      });
      continue;
    }

    // Unknown action type
    unitsByName.set(unitName, { ...syncFields(existing, a), moveMs: 0 });
    result.push({
      units: cloneMap(unitsByName),
      log: null,
      stepMs,
      action: null,
    });
  }

  // Determine winner
  const remaining = [...unitsByName.values()];
  const remainingA = remaining.filter((u) => u.team === "A").length;
  const remainingB = remaining.filter((u) => u.team === "B").length;
  let winner = null;
  if (remainingA > 0 && remainingB === 0) winner = "A";
  else if (remainingB > 0 && remainingA === 0) winner = "B";
  else if (remainingA === 0 && remainingB === 0) winner = "Draw";

  return { snapshots: result, winner };
};
