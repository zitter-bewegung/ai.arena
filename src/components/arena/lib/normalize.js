export const stableHash = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

export const normalizeActionTypeKey = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

export const normalizeUnitName = (action) => {
  const name = action?.unitName;
  if (typeof name !== "string") return null;
  const trimmed = name.trim();
  return trimmed ? trimmed : null;
};

export const normalizeHealthLossKey = (key) => {
  const k = normalizeActionTypeKey(key);
  if (k === "looseshealth" || k === "loseshealth" || k === "losehealth" || k === "loseslife")
    return "looseshealth";
  return k;
};

export const normalizeSpriteKey = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

export const inferTeamFromUnitName = (name) => {
  if (typeof name !== "string") return null;
  const lower = name.trim().toLowerCase();
  if (!lower) return null;
  if (lower.startsWith("teama") || lower.startsWith("team_a")) return "A";
  if (lower.startsWith("teamb") || lower.startsWith("team_b")) return "B";
  return null;
};

// The backend may nest the action list in a few different places.
export const getRawActions = (teamResponse) =>
  teamResponse?.actions || teamResponse?.battle?.actions || teamResponse?.result?.actions || [];
