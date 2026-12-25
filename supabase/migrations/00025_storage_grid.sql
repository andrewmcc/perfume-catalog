-- A box can have a grid of cells, named by column letter and row number (A1, C7).
-- An item's cell is still items.storage_slot, counted along each row: (row - 1) * grid_columns + column.
-- So one item per cell is already enforced by items_storage_slot_key.
alter table public.storage_units
  add column grid_columns smallint check (grid_columns between 1 and 26),
  add column grid_rows smallint check (grid_rows between 1 and 99),
  -- Both or neither, only on a box, and then the capacity is the number of cells.
  add constraint storage_units_grid_check check (
    (grid_columns is null and grid_rows is null)
    or (grid_columns is not null and grid_rows is not null and kind = 'box'
        and capacity is not null and capacity = grid_columns * grid_rows)
  );

-- "Vial storage box 1": 15 columns along the length, 11 rows across.
update public.storage_units set grid_columns = 15, grid_rows = 11
  where id = '93b32c25-d307-487e-b912-0f1dc470d958' and kind = 'box' and capacity = 165;
