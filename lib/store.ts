/**
 * QAStore — the storage interface for question/answer pairs.
 *
 * Phase 0 ships only InMemoryQAStore. Later phases add JsonFileQAStore
 * and SqliteQAStore behind the same interface — the API and UI never
 * need to change when the storage swaps.
 */

import { ulid } from '@std/ulid';

export interface QAEntry {
  id: string;
  question: string;
  answer: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

/** Fields a caller can supply when creating an entry. */
export type QAEntryInput = Pick<QAEntry, 'question' | 'answer'> & Partial<Pick<QAEntry, 'tags'>>;

/** Fields a caller can update on an existing entry. */
export type QAEntryPatch = Partial<Pick<QAEntry, 'question' | 'answer' | 'tags'>>;

export interface QAStore {
  list(): Promise<QAEntry[]>;
  get(id: string): Promise<QAEntry | null>;
  create(input: QAEntryInput): Promise<QAEntry>;
  update(id: string, patch: QAEntryPatch): Promise<QAEntry | null>;
  delete(id: string): Promise<boolean>;
  /**
   * Replace the entire collection in one shot, **preserving caller-supplied IDs**.
   *
   * Used at boot for seed loading and (in Phase 4) for restoring from a backup
   * file or migrating between store implementations. It bypasses the normal ID
   * generation in `create()`, so it MUST NOT be exposed through the HTTP API
   * — letting clients pick their own IDs would let them overwrite arbitrary
   * entries. Keep its only callers internal: `main.tsx` boot, persistence
   * adapters, and tests.
   */
  replaceAll(entries: QAEntry[]): Promise<void>;
}

export class InMemoryQAStore implements QAStore {
  #entries = new Map<string, QAEntry>();

  list(): Promise<QAEntry[]> {
    // Returns entries in insertion order. Display ordering is a
    // presentation concern handled by the table UI, not the store.
    return Promise.resolve(Array.from(this.#entries.values()));
  }

  get(id: string): Promise<QAEntry | null> {
    return Promise.resolve(this.#entries.get(id) ?? null);
  }

  create(input: QAEntryInput): Promise<QAEntry> {
    const now = new Date().toISOString();
    const entry: QAEntry = {
      id: ulid(),
      question: input.question,
      answer: input.answer,
      tags: input.tags ?? [],
      createdAt: now,
      updatedAt: now,
    };
    this.#entries.set(entry.id, entry);
    return Promise.resolve(entry);
  }

  update(id: string, patch: QAEntryPatch): Promise<QAEntry | null> {
    const existing = this.#entries.get(id);
    if (!existing) return Promise.resolve(null);
    const updated: QAEntry = {
      ...existing,
      ...patch,
      tags: patch.tags ?? existing.tags,
      updatedAt: new Date().toISOString(),
    };
    this.#entries.set(id, updated);
    return Promise.resolve(updated);
  }

  delete(id: string): Promise<boolean> {
    return Promise.resolve(this.#entries.delete(id));
  }

  replaceAll(entries: QAEntry[]): Promise<void> {
    this.#entries.clear();
    for (const entry of entries) this.#entries.set(entry.id, entry);
    return Promise.resolve();
  }
}
