import { describe, expect, it } from 'vitest';
import { applyFilters, byUnitName, cellName, filterOptions, needsPlace, parseCell, placeText, type CollectionItem, type CollectionRow } from '../src/index.js';

const item = (over: Partial<CollectionItem> = {}): CollectionItem => ({ id: 'i', format: 'sample', size_ml: 1, status: 'owned', setId: null, setName: null, place: null, ...over });
const row = (perfumeId: string, items: CollectionItem[]) => ({ perfumeId, house: 'H', name: 'N', family: null, seasons: [], times: [], occasions: [], items, wear: { count: 0, avgRating: null, lastWorn: null } }) as unknown as CollectionRow;
const at = (id: string, name: string, slot: number | null = null) => item({ place: { id, name, slot } });
const ids = (r: CollectionRow[]) => r.map((x) => x.perfumeId);

describe('storage', () => {
  it('names a place with its slot only when it has one', () => {
    expect(placeText({ id: 'f', name: 'Folio 1', slot: 12 })).toBe('Folio 1 · slot 12');
    expect(placeText({ id: 'b', name: 'Ammo box 1', slot: null })).toBe('Ammo box 1');
  });
  it('names a grid cell by column letter and row number', () => {
    expect(placeText({ id: 'v', name: 'Vial box 1', slot: 93, columns: 15 })).toBe('Vial box 1 · C7');
    expect(placeText({ id: 'v', name: 'Vial box 1', slot: null, columns: 15 })).toBe('Vial box 1');
    expect([1, 15, 16, 165].map((s) => cellName(s, 15))).toEqual(['A1', 'O1', 'A2', 'O11']);
  });
  it('reads a typed cell, and every cell back to its own slot', () => {
    const grid = { columns: 15, rows: 11 };
    expect(parseCell(' c 7', grid)).toBe(93);
    for (const bad of ['', 'C', '7', 'P1', 'A12', 'A0', 'A01', '7C', 'AA1']) expect(parseCell(bad, grid)).toBeNull();
    for (let s = 1; s <= 165; s++) expect(parseCell(cellName(s, 15), grid)).toBe(s);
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
