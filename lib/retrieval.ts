/**
 * retrieval.ts — match a free-form query against a Q&A corpus.
 *
 * Phase 0 ships a minimal token-overlap implementation so the chat
 * endpoint works end-to-end from day one. Phase 2 of the roadmap
 * tunes the scoring (Jaccard, threshold tuning, stop-word handling)
 * and adds proper "below threshold → suggestions" routing.
 */

import type { QAEntry } from './store.ts';

export interface MatchResult {
  /** Best matching entry, or null if nothing scored above the threshold. */
  matched: QAEntry | null;
  /** Match score for `matched`, in [0, 1]. */
  score: number;
  /** Top N candidates by score, regardless of threshold. */
  candidates: { entry: QAEntry; score: number }[];
}

const DEFAULT_THRESHOLD = 0.3;

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1),
  );
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of a) if (b.has(token)) intersection++;
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function match(
  query: string,
  entries: QAEntry[],
  options: { threshold?: number; topN?: number } = {},
): MatchResult {
  const threshold = options.threshold ?? DEFAULT_THRESHOLD;
  const topN = options.topN ?? 3;

  const queryTokens = tokenize(query);
  if (queryTokens.size === 0 || entries.length === 0) {
    return { matched: null, score: 0, candidates: [] };
  }

  const scored = entries
    .map((entry) => ({ entry, score: jaccard(queryTokens, tokenize(entry.question)) }))
    .sort((a, b) => b.score - a.score);

  const top = scored[0];
  const matched = top && top.score >= threshold ? top.entry : null;

  return {
    matched,
    score: top?.score ?? 0,
    candidates: scored.slice(0, topN).filter((c) => c.score > 0),
  };
}
