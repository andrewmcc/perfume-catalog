export const STORAGE_KINDS = ['folio', 'box', 'other'] as const;
export type StorageKind = (typeof STORAGE_KINDS)[number];

export type StorageUnit = { id: string; name: string; kind: string; capacity: number | null; columns: number | null; rows: number | null };
/** Where an item is kept: a unit, and a slot number when the unit is a folio or a box with a grid (`columns` wide). */
export type StoragePlace = { id: string; name: string; slot: number | null; columns?: number | null };

/** The location filter's value for loose samples that have no place yet. */
export const NO_PLACE = 'none';

/** Columns are lettered A to Z. */
export const MAX_COLUMNS = 26;
export const MAX_ROWS = 99;
type Grid = { columns: number; rows: number };

/** A grid cell's name from its slot number, counted along each row: in 15 columns, 1 is A1, 16 is A2. */
export const cellName = (slot: number, columns: number): string => String.fromCharCode(65 + ((slot - 1) % columns)) + (Math.floor((slot - 1) / columns) + 1);

/** The slot number of a cell typed as "C7" (any case, spaces allowed); null when it is not in the grid. */
export function parseCell(text: string, { columns, rows }: Grid): number | null {
  const m = /^([A-Z])([1-9]\d?)$/.exec(text.replace(/\s/g, '').toUpperCase());
  if (!m) return null;
  const column = m[1]!.charCodeAt(0) - 64;
  const row = Number(m[2]);
  return column <= columns && row <= rows ? (row - 1) * columns + column : null;
}

/** "Folio 1 · slot 12", "Vial box 1 · C7", or just "Ammo box 1". */
export const placeText = (p: StoragePlace): string => (p.slot == null ? p.name : `${p.name} · ${p.columns ? cellName(p.slot, p.columns) : `slot ${p.slot}`}`);

/** Folio 2 before Folio 10. */
export const byUnitName = (a: { name: string }, b: { name: string }): number => a.name.localeCompare(b.name, undefined, { numeric: true });

/** An owned loose sample with no place: the ones still to put away. Samples in a set stay with their set. */
export const needsPlace = (i: { format: string; status: string; setId: string | null; place?: StoragePlace | null }): boolean =>
  i.format === 'sample' && i.status === 'owned' && !i.setId && !i.place;
