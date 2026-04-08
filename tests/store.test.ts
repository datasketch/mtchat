/**
 * Tests for lib/store.ts — InMemoryQAStore CRUD invariants.
 *
 * Round-trip style: real store, real entries, no mocks. Phase 4 will add
 * JsonFileQAStore and SqliteQAStore behind the same interface — those
 * implementations should reuse this same test suite (parametrize the
 * factory) so we know the contract holds across all stores.
 */

import { assert, assertEquals, assertNotEquals } from '@std/assert';
import { InMemoryQAStore, type QAEntry } from '../lib/store.ts';

function makeStore(): InMemoryQAStore {
  return new InMemoryQAStore();
}

Deno.test('store: starts empty', async () => {
  const store = makeStore();
  assertEquals(await store.list(), []);
});

Deno.test('store: create assigns an id and timestamps', async () => {
  const store = makeStore();
  const created = await store.create({ question: 'Q1', answer: 'A1' });
  assert(created.id.length > 0);
  assertEquals(created.question, 'Q1');
  assertEquals(created.answer, 'A1');
  assertEquals(created.tags, []);
  assertEquals(created.createdAt, created.updatedAt);
});

Deno.test('store: create with tags preserves them', async () => {
  const store = makeStore();
  const created = await store.create({ question: 'Q', answer: 'A', tags: ['x', 'y'] });
  assertEquals(created.tags, ['x', 'y']);
});

Deno.test('store: get returns the created entry', async () => {
  const store = makeStore();
  const created = await store.create({ question: 'Q', answer: 'A' });
  const fetched = await store.get(created.id);
  assertEquals(fetched, created);
});

Deno.test('store: get returns null for unknown id', async () => {
  const store = makeStore();
  assertEquals(await store.get('does-not-exist'), null);
});

Deno.test('store: update merges patches and bumps updatedAt', async () => {
  const store = makeStore();
  const created = await store.create({ question: 'Q', answer: 'A' });
  // Sleep one ms so updatedAt is strictly different from createdAt.
  await new Promise((r) => setTimeout(r, 2));
  const updated = await store.update(created.id, { answer: 'A2' });
  assert(updated);
  assertEquals(updated.id, created.id);
  assertEquals(updated.question, 'Q');
  assertEquals(updated.answer, 'A2');
  assertEquals(updated.createdAt, created.createdAt);
  assertNotEquals(updated.updatedAt, created.updatedAt);
});

Deno.test('store: update returns null for unknown id', async () => {
  const store = makeStore();
  assertEquals(await store.update('nope', { answer: 'X' }), null);
});

Deno.test('store: delete removes the entry', async () => {
  const store = makeStore();
  const created = await store.create({ question: 'Q', answer: 'A' });
  assertEquals(await store.delete(created.id), true);
  assertEquals(await store.get(created.id), null);
});

Deno.test('store: delete returns false for unknown id', async () => {
  const store = makeStore();
  assertEquals(await store.delete('nope'), false);
});

Deno.test('store: list returns all entries in insertion order', async () => {
  const store = makeStore();
  const a = await store.create({ question: 'Q1', answer: 'A1' });
  const b = await store.create({ question: 'Q2', answer: 'A2' });
  const c = await store.create({ question: 'Q3', answer: 'A3' });
  const all = await store.list();
  assertEquals(all.map((e) => e.id), [a.id, b.id, c.id]);
});

Deno.test('store: replaceAll preserves caller-supplied ids', async () => {
  const store = makeStore();
  const seed: QAEntry[] = [
    {
      id: 'fixed-id-1',
      question: 'Seed Q1',
      answer: 'Seed A1',
      tags: ['seed'],
      createdAt: '2020-01-01T00:00:00.000Z',
      updatedAt: '2020-01-01T00:00:00.000Z',
    },
    {
      id: 'fixed-id-2',
      question: 'Seed Q2',
      answer: 'Seed A2',
      tags: [],
      createdAt: '2020-01-01T00:00:00.000Z',
      updatedAt: '2020-01-01T00:00:00.000Z',
    },
  ];
  await store.replaceAll(seed);
  const all = await store.list();
  assertEquals(all.length, 2);
  assertEquals(all[0].id, 'fixed-id-1');
  assertEquals(all[1].id, 'fixed-id-2');
});

Deno.test('store: replaceAll wipes prior entries', async () => {
  const store = makeStore();
  await store.create({ question: 'old', answer: 'old' });
  await store.replaceAll([]);
  assertEquals(await store.list(), []);
});
