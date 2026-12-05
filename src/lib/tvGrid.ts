import type { TvItem } from "@/data/tv";

export const TV_ROWS = 2;

const SPAN: Record<TvItem["span"], { c: number; r: number }> = {
  "1x1": { c: 1, r: 1 },
  "2x1": { c: 2, r: 1 },
};

export interface Placement {
  col: number;
  row: number;
  c: number;
  r: number;
}

export interface PackedGrid {
  placements: Map<string, Placement>;
  columns: number;
}

export function packTvGrid(items: TvItem[]): PackedGrid {
  const occ: boolean[][] = []; // occ[col][row]
  const placements = new Map<string, Placement>();

  const ensureCol = (n: number) => {
    while (occ.length < n) occ.push(new Array(TV_ROWS).fill(false));
  };

  const isFree = (col: number, row: number, c: number, r: number) => {
    if (row + r > TV_ROWS) return false;
    ensureCol(col + c);
    for (let i = col; i < col + c; i += 1) {
      for (let j = row; j < row + r; j += 1) {
        if (occ[i][j]) return false;
      }
    }
    return true;
  };

  const take = (col: number, row: number, c: number, r: number) => {
    ensureCol(col + c);
    for (let i = col; i < col + c; i += 1) {
      for (let j = row; j < row + r; j += 1) occ[i][j] = true;
    }
  };

  // Place items in order, filling gaps
  for (const item of items) {
    const { c, r } = SPAN[item.span];
    let placed = false;

    // Scan left-to-right, top-to-bottom
    for (let col = 0; !placed; col += 1) {
      for (let row = 0; row + r <= TV_ROWS; row += 1) {
        if (isFree(col, row, c, r)) {
          take(col, row, c, r);
          placements.set(item.id, { col, row, c, r });
          placed = true;
          break;
        }
      }
    }
  }

  return { placements, columns: occ.length };
}