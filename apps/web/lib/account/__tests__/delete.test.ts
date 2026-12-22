import { describe, expect, it } from 'vitest';
import { deleteAccount, HasBooksError } from '../delete';

type Admin = Parameters<typeof deleteAccount>[0];

/** An in-memory stand-in that records what was removed. The user is the last member of c1. */
function fake({ books = [] as { id: string }[], booksError = null as Error | null, otherMembers = 0 }) {
  const removed: string[] = [];
  const from = (table: string) => {
    if (table === 'books') return { select: () => ({ in: () => ({ limit: async () => ({ data: booksError ? null : books, error: booksError }) }) }) };
    if (table === 'collections') return { delete: () => ({ eq: async (_: string, id: string) => (removed.push(`collection ${id}`), { error: null }) }) };
    return {
      select: (_: string, head?: object) => ({
        eq: () => (head ? { neq: async () => ({ count: otherMembers, error: null }) } : Promise.resolve({ data: [{ collection_id: 'c1' }], error: null })),
      }),
    };
  };
  const storage = {
    from: () => ({
      list: async () => ({ data: [{ id: 'f', name: 'photo.jpg' }], error: null }),
      remove: async (paths: string[]) => (removed.push(...paths), { error: null }),
    }),
  };
  const auth = { admin: { deleteUser: async (id: string) => (removed.push(`user ${id}`), { error: null }) } };
  return { db: { from, storage, auth } as unknown as Admin, removed };
}

describe('deleteAccount with books in the collection', () => {
  it('refuses and removes nothing, not even photos', async () => {
    const { db, removed } = fake({ books: [{ id: 'b1' }] });
    await expect(deleteAccount(db, 'u1')).rejects.toBeInstanceOf(HasBooksError);
    expect(removed).toEqual([]);
  });
  it('removes nothing when the books check itself fails', async () => {
    const { db, removed } = fake({ booksError: new Error('timeout') });
    await expect(deleteAccount(db, 'u1')).rejects.toThrow('timeout');
    expect(removed).toEqual([]);
  });
  it('goes ahead when there are no books', async () => {
    const { db, removed } = fake({});
    expect(await deleteAccount(db, 'u1')).toEqual({ deletedCollections: ['c1'] });
    expect(removed).toEqual(['c1/photo.jpg', 'collection c1', 'user u1']);
  });
  it('lets one of two members leave even with books: the collection stays', async () => {
    const { db, removed } = fake({ books: [{ id: 'b1' }], otherMembers: 1 });
    expect(await deleteAccount(db, 'u1')).toEqual({ deletedCollections: [] });
    expect(removed).toEqual(['user u1']);
  });
});
