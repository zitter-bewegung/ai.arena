export const TILE_SIZE = 32;
export const UNITS_PER_TEAM = 12;

export const WELCOME_FADE_MS = 280;
export const PLAYER_TEAM_FADE_MS = 220;

export const TERRAIN_SRC = "/terrain.png";
export const TITLE_SCREEN_SRC = "/title_screen.png";

export const SPRITE_SHEETS = [
  { src: "/boar.png", frames: 8, footprintW: 2, footprintH: 1 },
  { src: "/chaos.png", frames: 10, footprintW: 1, footprintH: 1 },
  { src: "/dracula.png", frames: 6, footprintW: 1, footprintH: 1 },
  { src: "/slime.png", frames: 6, footprintW: 1, footprintH: 1 },
  { src: "/fire_mage.png", frames: 8, footprintW: 1, footprintH: 1 },
  { src: "/goblin.png", frames: 6, footprintW: 1, footprintH: 1 },
  { src: "/reaper.png", frames: 7, footprintW: 1, footprintH: 2 },
  { src: "/robed_spirit.png", frames: 8, footprintW: 1, footprintH: 2 },
  { src: "/skeleton.png", frames: 7, footprintW: 1, footprintH: 1 },
];

export const SPRITE_INDEX_BY_NAME = {
  boar: 0,
  chaos: 1,
  dracula: 2,
  slime: 3,
  firemage: 4,
  goblin: 5,
  reaper: 6,
  robedspirit: 7,
  skeleton: 8,
};

export const SPRITE_INDICES_BY_UNIT_TYPE = {
  heavy: [SPRITE_INDEX_BY_NAME.boar, SPRITE_INDEX_BY_NAME.reaper],
  light: [SPRITE_INDEX_BY_NAME.skeleton, SPRITE_INDEX_BY_NAME.chaos],
  fast: [SPRITE_INDEX_BY_NAME.dracula],
  shortrange: [SPRITE_INDEX_BY_NAME.slime, SPRITE_INDEX_BY_NAME.goblin],
  longrange: [SPRITE_INDEX_BY_NAME.firemage, SPRITE_INDEX_BY_NAME.robedspirit],
};

const UNIT_TYPE_LABELS = {
  heavy: "Heavy",
  light: "Light",
  fast: "Fast",
  shortrange: "Short Range",
  longrange: "Long Range",
};

// spriteIndex -> "Heavy" | "Light" | ...
export const TYPE_LABEL_BY_SPRITE_INDEX = Object.fromEntries(
  Object.entries(SPRITE_INDICES_BY_UNIT_TYPE).flatMap(([type, indices]) =>
    indices.map((idx) => [idx, UNIT_TYPE_LABELS[type] || type]),
  ),
);

// Entries for the "Unit Types" legend, in display order.
export const LEGEND_ENTRIES = ["heavy", "light", "fast", "shortrange", "longrange"].flatMap(
  (type) =>
    (SPRITE_INDICES_BY_UNIT_TYPE[type] || [])
      .filter((idx) => SPRITE_SHEETS[idx])
      .map((idx) => ({
        src: SPRITE_SHEETS[idx].src,
        frames: SPRITE_SHEETS[idx].frames,
        label: UNIT_TYPE_LABELS[type],
      })),
);

// Unit stats keyed by backend UnitType string (JsonStringEnumConverter).
// Used only for the battle log text.
export const UNIT_STATS_BY_TYPE = {
  light: { movement: 13, range: 1 },
  heavy: { movement: 5, range: 1 },
  fast: { movement: 15, range: 1 },
  shortrange: { movement: 6, range: 3 },
  longrange: { movement: 3, range: 6 },
};
