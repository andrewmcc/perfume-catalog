import { describe, expect, it } from 'vitest';
import { applyFilters, byUnitName, filterOptions, needsPlace, placeText, type CollectionItem, type CollectionRow } from '../src/index.js';

const item = (over: Partial<CollectionItem> = {}): CollectionItem => ({ id: 'i', format: 'sample', size_ml: 1, status: 'owned', setId: null, setName: null, place: null, ...over });
const row = (perfumeId: string, items: CollectionItem[]) => ({ perfumeId, house: 'H', name: 'N', family: null, seasons: [], times: [], occasions: [], items, wear: { count: 0, avgRating: null, lastWorn: null } }) as unknown as CollectionRow;
const at = (id: string, name: string, slot: number | null = null) => item({ place: { id, name, slot } });
const ids = (r: CollectionRow[]) => r.map((x) => x.perfumeId);

describe('storage', () => {
  it('names a place with its slot only when it has one', () => {
    expect(placeText({ id: 'f', name: 'Folio 1', slot: 12 })).toBe('Folio 1 · slot 12');
    expect(placeText({ id: 'b', name: 'Ammo box 1', slot: null })).toBe('Ammo box 1');
  });
  it('sorts units by number', () => {
    expect([{ name: 'Folio 10' }, { name: 'Folio 2' }].sort(byUnitName).map((u) => u.name)).toEqual(['Folio 2', 'Folio 10']);
  });
  it('only an owned loose sample needs a place', () => {
    expect(needsPlace(item())).toBe(true);
    for (const i of [item({ setId: 's' }), item({ format: 'full' }), item({ status: 'gone' }), at('f', 'Folio 1')]) expect(needsPlace(i)).toBe(false);
  });
  it('filters by unit and by not put away', () => {
    const rows = [row('a', [at('f1', 'Folio 1', 3)]), row('b', [item()]), row('c', [item({ setId: 's' })]), row('d', [at('b1', 'Box 1')])];
    expect(ids(applyFilters(rows, { place: ['f1'] }, '2026-12-22'))).toEqual(['a']);
    expect(ids(applyFilters(rows, { place: ['none'] }, '2026-12-22'))).toEqual(['b']);
    expect(filterOptions(rows).place.map((o) => o.name)).toEqual(['Box 1', 'Folio 1', 'Not put away']);
  });
  it('offers no location filter until something has a place', () => {
    expect(filterOptions([row('b', [item()])]).place).toEqual([]);
  });
});
