import { TILE_SIZE } from "../constants";

// The playable area leaves out the first column and the last row of the terrain image.
export const getPlayableBounds = (cols, rows) => {
  const minX = 1;
  const minY = 0;
  const maxX = cols;
  const maxY = rows - 1;
  return { minX, minY, maxX, maxY, cols: maxX - minX, rows: maxY - minY };
};

// (x, y) in tiles -> "A1" style coordinate, or null when outside the playable area.
export const createCellToCoord =
  ({ minX, maxY, cols, rows }) =>
  (x, y) => {
    const colIndex = x - minX;
    const rowIndexFromBottom = maxY - 1 - y;
    if (colIndex < 0 || colIndex >= cols) return null;
    if (rowIndexFromBottom < 0 || rowIndexFromBottom >= rows) return null;
    const letter = String.fromCharCode(65 + colIndex);
    const number = rowIndexFromBottom + 1;
    return `${letter}${number}`;
  };

export const getFootprintCells = (x, y, unitLike) => {
  const wTiles = Math.max(1, Math.floor(unitLike.footprintW || 1));
  const hTiles = Math.max(1, Math.floor(unitLike.footprintH || 1));
  const cells = [];
  for (let dy = 0; dy < hTiles; dy += 1) {
    for (let dx = 0; dx < wTiles; dx += 1) {
      cells.push({ x: x + dx, y: y + dy });
    }
  }
  return cells;
};

// Grid position -> pixel center (used by the SVG overlays).
export const gridToPixelCenter = (gx, gy, fw = 1, fh = 1) => ({
  px: (gx + fw / 2) * TILE_SIZE,
  py: (gy + fh / 2) * TILE_SIZE,
});
