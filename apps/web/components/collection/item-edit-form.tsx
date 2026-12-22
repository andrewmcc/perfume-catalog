'use client';

import { useState, type FormEvent } from 'react';
import type { StorageUnit } from '@perfume/core';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import type { ItemDetail } from '@/lib/collection/perfume';
import { label } from './labels';

export type ItemPatch = Pick<ItemDetail, 'format' | 'size_ml' | 'purchase_price' | 'purchased_on' | 'purchase_source' | 'batch_code' | 'notes'> & { storage_unit_id: string | null; storage_slot: number | null };
const num = (s: string) => {
  const n = Number(s);
  return s.trim() && Number.isFinite(n) && n >= 0 ? n : null;
};

export function ItemEditForm({ item, units, busy, onSave, onCancel }: { item: ItemDetail; units: StorageUnit[]; busy: boolean; onSave: (p: ItemPatch) => void; onCancel: () => void }) {
  const [f, setF] = useState({
    format: item.format,
    size: item.size_ml?.toString() ?? '',
    price: item.purchase_price?.toString() ?? '',
    on: item.purchased_on ?? '',
    source: item.purchase_source ?? '',
    batch: item.batch_code ?? '',
    notes: item.notes ?? '',
    unit: item.place?.id ?? '',
    slot: item.place?.slot?.toString() ?? '',
  });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));
  // Only folios have numbered slots.
  const folio = units.find((u) => u.id === f.unit && u.kind === 'folio');
  function submit(e: FormEvent) {
    e.preventDefault();
    onSave({
      format: f.format,
      size_ml: num(f.size),
      purchase_price: num(f.price),
      purchased_on: f.on || null,
      purchase_source: f.source.trim() || null,
      batch_code: f.batch.trim() || null,
      notes: f.notes.trim() || null,
      storage_unit_id: f.unit || null,
      storage_slot: folio ? num(f.slot) : null,
    });
  }
  return (
    <form onSubmit={submit} className="mt-3 flex flex-col gap-3">
      <label className="flex flex-col gap-1.5 text-sm text-muted">
        Format
        <select value={f.format} onChange={set('format')} className="min-h-11 rounded-[3px] border border-line bg-card px-3 text-[16px] text-ink focus:border-oxblood focus:outline-none">
          {['full', 'travel', 'decant', 'sample'].map((v) => (
            <option key={v} value={v}>
              {label(v)}
            </option>
          ))}
        </select>
      </label>
      {item.status === 'owned' && units.length > 0 && (
        <label className="flex flex-col gap-1.5 text-sm text-muted">
          Kept in
          <select
            value={f.unit}
            onChange={(e) => setF((x) => ({ ...x, unit: e.target.value, slot: '' }))}
            className="min-h-11 rounded-[3px] border border-line bg-card px-3 text-[16px] text-ink focus:border-oxblood focus:outline-none"
          >
            <option value="">Nowhere yet</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {folio && <Field label="Slot (optional)" type="number" inputMode="numeric" min={1} max={folio.capacity ?? 1000} step={1} value={f.slot} onChange={set('slot')} />}
      <Field label="Size (ml)" inputMode="decimal" value={f.size} onChange={set('size')} />
      <Field label="Price paid (£)" inputMode="decimal" value={f.price} onChange={set('price')} />
      <Field label="Bought on" type="date" value={f.on} onChange={set('on')} />
      <Field label="Bought from" value={f.source} onChange={set('source')} />
      <Field label="Batch code" value={f.batch} onChange={set('batch')} />
      <Field label="Notes" value={f.notes} onChange={set('notes')} />
      <div className="flex gap-3">
        <Button type="submit" disabled={busy} className="flex-1">
          Save
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
