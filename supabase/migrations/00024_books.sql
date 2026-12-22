-- Book catalogue (~/code/book-catalog): a second app on the same logins and collections.
-- Where books live: a bookcase (numbered shelves, 1 at the top), a room, a box.
create table public.book_locations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  collection_id uuid not null references public.collections (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 40),
  kind text not null check (kind in ('bookcase', 'room', 'box', 'other')),
  shelves smallint check (shelves between 1 and 30),
  constraint book_locations_shelves_bookcase_only check (shelves is null or kind = 'bookcase'),
  constraint book_locations_collection_id_id_key unique (collection_id, id)
);
create unique index book_locations_name_key on public.book_locations (collection_id, lower(trim(name)));

create table public.books (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Restrict, not cascade: deleting a collection (perfume's Delete account does) must never take the books with it.
  collection_id uuid not null references public.collections (id) on delete restrict,
  isbn13 text check (isbn13 ~ '^97[89][0-9]{10}$'),
  -- Null while a scanned ISBN is still waiting for its details.
  title text check (char_length(trim(title)) between 1 and 500),
  subtitle text,
  authors text[] not null default '{}',
  publisher text,
  published_year smallint check (published_year between 1000 and 2200),
  page_count integer check (page_count between 1 and 20000),
  language text,
  cover_url text check (cover_url ~ '^https://'),
  -- As returned by the lookup; the genre rules read these.
  subjects text[] not null default '{}',
  genre text check (char_length(trim(genre)) between 1 and 40),
  -- Who set the genre, so a re-sort never overwrites a person's choice.
  genre_source text check (genre_source in ('rule', 'claude', 'person')),
  copies smallint not null default 1 check (copies between 1 and 99),
  location_id uuid,
  shelf smallint check (shelf between 1 and 30),
  lookup_source text check (lookup_source in ('openlibrary', 'google', 'person')),
  lookup_at timestamptz,
  constraint books_title_or_isbn check (title is not null or isbn13 is not null),
  constraint books_genre_has_source check ((genre is null) = (genre_source is null)),
  constraint books_shelf_needs_location check (shelf is null or location_id is not null),
  -- One row per ISBN, so two phones scanning at once can't add it twice; a second copy raises `copies`.
  constraint books_isbn_key unique (collection_id, isbn13),
  -- Same-collection location; deleting a location only empties it (the trigger below clears the shelf).
  constraint books_location_same_collection_fkey foreign key (collection_id, location_id)
    references public.book_locations (collection_id, id) on delete set null (location_id)
);
create index books_location_idx on public.books (collection_id, location_id);
create trigger books_set_updated_at before update on public.books
  for each row execute function public.set_updated_at();

create function private.clear_book_shelf() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.location_id is null then
    new.shelf := null;
  end if;
  return new;
end;
$$;
revoke all on function private.clear_book_shelf() from public;
create trigger books_clear_shelf before update of location_id on public.books
  for each row execute function private.clear_book_shelf();

alter table public.book_locations enable row level security;
alter table public.books enable row level security;
create policy "book_locations member all" on public.book_locations for all to authenticated
  using (private.is_member(collection_id)) with check (private.is_member(collection_id));
create policy "books member all" on public.books for all to authenticated
  using (private.is_member(collection_id)) with check (private.is_member(collection_id));
revoke all on public.book_locations, public.books from public, anon, authenticated;
grant select, insert, update, delete on public.book_locations, public.books to authenticated, service_role;
