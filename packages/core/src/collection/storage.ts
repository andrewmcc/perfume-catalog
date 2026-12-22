export const STORAGE_KINDS = ['folio', 'box', 'other'] as const;
export type StorageKind = (typeof STORAGE_KINDS)[number];

export type StorageUnit = { id: string; name: string; kind: string; capacity: number | null };
/** Where an item is kept: a unit, and a slot number when the unit is a folio. */
export type StoragePlace = { id: string; name: string; slot: number | null };

/** The location filter's value for loose samples that have no place yet. */
export const NO_PLACE = 'none';

/** "Folio 1 · slot 12", or just "Ammo box 1". */
export const placeText = (p: StoragePlace): string => (p.slot == null ? p.name : `${p.name} · slot ${p.slot}`);

/** Folio 2 before Folio 10. */
export const byUnitName = (a: { name: string }, b: { name: string }): number => a.name.localeCompare(b.name, undefined, { numeric: true });

/** An owned loose sample with no place: the ones still to put away. Samples in a set stay with their set. */
export const needsPlace = (i: { format: string; status: string; setId: string | null; place?: StoragePlace | null }): boolean =>
  i.format === 'sample' && i.status === 'owned' && !i.setId && !i.place;
