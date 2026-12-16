import { SPRITE_INDEX_BY_NAME, SPRITE_INDICES_BY_UNIT_TYPE, SPRITE_SHEETS } from "../constants";
import { normalizeSpriteKey, normalizeUnitName, stableHash } from "./normalize";

// Maps an action coming from the backend to an index in SPRITE_SHEETS.
export const pickSpriteIndexFromBackend = (action) => {
  const t = action?.unitType;
  if (Number.isFinite(t)) {
    const idx = Math.trunc(t);
    return idx >= 0 && idx < SPRITE_SHEETS.length ? idx : 0;
  }

  const s = typeof t === "string" ? t.trim() : "";
  const unitName = normalizeUnitName(action) ?? "";

  const typeKey = normalizeSpriteKey(s);
  const mappedSet = SPRITE_INDICES_BY_UNIT_TYPE[typeKey];
  if (Array.isArray(mappedSet) && mappedSet.length > 0) {
    const pick = mappedSet[stableHash(unitName || s) % mappedSet.length];
    return Number.isFinite(pick) ? pick : 0;
  }

  const keyFromType = normalizeSpriteKey(s);
  const mappedFromType = SPRITE_INDEX_BY_NAME[keyFromType];
  if (Number.isFinite(mappedFromType)) return mappedFromType;

  const keyFromName = normalizeSpriteKey(unitName);
  const mappedFromName = SPRITE_INDEX_BY_NAME[keyFromName];
  if (Number.isFinite(mappedFromName)) return mappedFromName;

  return stableHash(s || unitName || "unit") % SPRITE_SHEETS.length;
};
