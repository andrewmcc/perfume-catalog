-- Where a sample lives: storage units (folios, boxes, …) per collection, and an item's place in one.
create table public.storage_units (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  collection_id uuid not null references public.collections (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 40),
  -- folio: numbered slots; box: dividers, no slot numbers; other: a set box, a handbag, a drawer.
  kind text not null check (kind in ('folio', 'box', 'other')),
  capacity smallint check (capacity between 1 and 1000),
  constraint storage_units_collection_id_id_key unique (collection_id, id)
);
create unique index storage_units_name_key on public.storage_units (collection_id, lower(trim(name)));

alter table public.storage_units enable row level security;
create policy "storage_units member all" on public.storage_units for all to authenticated
  using (private.is_member(collection_id)) with check (private.is_member(collection_id));
revoke all on public.storage_units from anon;
grant select, insert, update, delete on public.storage_units to authenticated, service_role;

alter table public.items
  add column storage_unit_id uuid,
  add column storage_slot smallint check (storage_slot between 1 and 1000),
  add constraint items_slot_needs_unit check (storage_slot is null or storage_unit_id is not null),
  -- Same-collection unit; deleting a unit only empties it (the trigger below clears the slot).
  add constraint items_storage_unit_same_collection_fkey foreign key (collection_id, storage_unit_id)
    references public.storage_units (collection_id, id) on delete set null (storage_unit_id);
create index items_storage_unit_idx on public.items (storage_unit_id);
-- One sample per numbered slot.
create unique index items_storage_slot_key on public.items (storage_unit_id, storage_slot) where storage_slot is not null;

-- Something no longer owned gives up its place; no unit means no slot.
create function private.clear_item_storage() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status <> 'owned' then
    new.storage_unit_id := null;
  end if;
  if new.storage_unit_id is null then
    new.storage_slot := null;
  end if;
  return new;
end;
$$;
revoke all on function private.clear_item_storage() from public;
create trigger items_clear_storage before insert or update of status, storage_unit_id, storage_slot on public.items
  for each row execute function private.clear_item_storage();
