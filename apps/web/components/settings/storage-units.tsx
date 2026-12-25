'use client';

import Link from 'next/link';
import { useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@perfume/supabase';
import { MAX_COLUMNS, MAX_ROWS, STORAGE_KINDS, cellName, type StorageUnit } from '@perfume/core';
import { ConfirmButton } from '@/components/collection/confirm-button';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { collectionHref } from '@/lib/collection/url-filters';

export type UnitWithCount = StorageUnit & { used: number };
type Draft = { name: string; kind: string; capacity: string; grid: boolean; columns: string; rows: string };

const KIND_LABEL: Record<string, string> = { folio: 'Folio (numbered slots)', box: 'Box (dividers)', other: 'Somewhere else' };
const link = 'min-h-11 px-1 text-sm text-oxblood underline underline-offset-4';

/** Only a box has a grid; its capacity is then the number of cells. */
const hasGrid = (d: Draft) => d.kind === 'box' && d.grid;

function UnitForm({ unit, busy, onSave, onCancel }: { unit?: UnitWithCount; busy: boolean; onSave: (d: Draft) => void; onCancel: () => void }) {
  const [d, setD] = useState<Draft>({ name: unit?.name ?? '', kind: unit?.kind ?? 'folio', capacity: unit?.capacity?.toString() ?? '', grid: !!unit?.columns, columns: unit?.columns?.toString() ?? '', rows: unit?.rows?.toString() ?? '' });
  const cells = Number(d.columns) * Number(d.rows);
  const tooMany = cells > 1000;
  // Positions are stored by grid width, so resizing a grid in use would move everything in it.
  const gridLocked = !!unit?.used && !!unit.columns;
  function submit(e: FormEvent) {
    e.preventDefault();
    onSave(d);
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-3 py-3">
      <Field label="Name" value={d.name} maxLength={40} required onChange={(e) => setD({ ...d, name: e.target.value })} placeholder="Folio 1" />
      <label className="flex flex-col gap-1.5 text-sm text-muted">
        Kind
        <select
          value={d.kind}
          disabled={!!unit?.used}
          onChange={(e) => setD({ ...d, kind: e.target.value })}
          className="min-h-11 rounded-[3px] border border-line bg-card px-3 text-[16px] text-ink focus:border-oxblood focus:outline-none disabled:opacity-60"
        >
          {STORAGE_KINDS.map((k) => (
            <option key={k} value={k}>
              {KIND_LABEL[k]}
            </option>
          ))}
        </select>
        {!!unit?.used && <span className="text-[13px]">Empty it first to change this.</span>}
      </label>
      {d.kind === 'box' && (
        <>
          <label className="flex min-h-11 items-center gap-2 text-[15px] text-ink">
            <input type="checkbox" checked={d.grid} disabled={gridLocked} onChange={(e) => setD({ ...d, grid: e.target.checked })} className="size-5 accent-oxblood" />
            Grid positions, like C7
          </label>
          {d.grid && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Columns (letters)" type="number" inputMode="numeric" required min={1} max={MAX_COLUMNS} step={1} disabled={gridLocked} value={d.columns} onChange={(e) => setD({ ...d, columns: e.target.value })} />
              <Field label="Rows (numbers)" type="number" inputMode="numeric" required min={1} max={MAX_ROWS} step={1} disabled={gridLocked} value={d.rows} onChange={(e) => setD({ ...d, rows: e.target.value })} />
              <p className={`col-span-2 text-[13px] ${tooMany ? 'text-danger' : 'text-muted'}`}>
                {gridLocked ? 'Empty it first to change the grid.' : tooMany ? 'A box can have up to 1000 positions.' : cells > 0 ? `${cells} positions, A1 to ${cellName(cells, Number(d.columns))}.` : 'A1 is the first column, first row.'}
              </p>
            </div>
          )}
        </>
      )}
      {!hasGrid(d) && <Field label="Holds (optional)" type="number" inputMode="numeric" min={1} max={1000} step={1} value={d.capacity} onChange={(e) => setD({ ...d, capacity: e.target.value })} />}
      <div className="flex gap-3">
        <Button type="submit" disabled={busy || !d.name.trim() || (hasGrid(d) && tooMany)} className="flex-1">
          Save
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

/** The folios and boxes samples are kept in: how full each is, and add, edit or remove one. */
export function StorageUnits({ units, collectionId }: { units: UnitWithCount[]; collectionId: string }) {
  const router = useRouter();
  const supabase = useMemo(() => createBrowserClient(), []);
  /** A unit's id, 'new', or nothing open. */
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(f: () => PromiseLike<{ error: { code: string; message: string } | null }>) {
    setBusy(true);
    setError(null);
    try {
      const { error: e } = await f();
      if (e) return setError(e.code === '23505' ? 'You already have one with that name.' : e.message);
      setEditing(null);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }
  const fields = (d: Draft) => ({
    name: d.name.trim(),
    kind: d.kind,
    ...(hasGrid(d)
      ? { grid_columns: Number(d.columns), grid_rows: Number(d.rows), capacity: Number(d.columns) * Number(d.rows) }
      : { grid_columns: null, grid_rows: null, capacity: d.capacity ? Number(d.capacity) : null }),
  });

  return (
    <div>
      {units.length === 0 && <p className="text-[15px] text-ink">Add your folios and boxes, then set where each sample is kept from its page.</p>}
      <ul>
        {units.map((u) => (
          <li key={u.id} className="border-b border-line-soft last:border-0">
            {editing === u.id ? (
              <UnitForm unit={u} busy={busy} onCancel={() => setEditing(null)} onSave={(d) => void run(() => supabase.from('storage_units').update(fields(d)).eq('id', u.id))} />
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-x-4 py-1">
                <p className="text-[15px] text-ink">
                  {u.name}{' '}
                  <span className={`text-[13px] ${u.capacity != null && u.used > u.capacity ? 'text-danger' : 'text-muted'}`}>
                    {u.capacity != null ? `${u.used} of ${u.capacity}` : u.used}
                  </span>
                </p>
                <div className="flex items-center gap-x-3">
                  {u.used > 0 && (
                    <Link href={collectionHref({ place: [u.id] })} className={`${link} inline-flex items-center`}>
                      See
                    </Link>
                  )}
                  <button type="button" onClick={() => setEditing(u.id)} disabled={busy} className={link} aria-label={`Edit ${u.name}`}>
                    Edit
                  </button>
                  <ConfirmButton
                    label="Remove"
                    confirm={u.used > 0 ? `Remove it? ${u.used} will have no place.` : 'Remove it?'}
                    disabled={busy}
                    onConfirm={() => void run(() => supabase.from('storage_units').delete().eq('id', u.id))}
                  />
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
      {editing === 'new' ? (
        <UnitForm busy={busy} onCancel={() => setEditing(null)} onSave={(d) => void run(() => supabase.from('storage_units').insert({ ...fields(d), collection_id: collectionId }))} />
      ) : (
        <Button type="button" variant="secondary" onClick={() => setEditing('new')} disabled={busy} className="mt-3">
          Add a folio or box
        </Button>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
