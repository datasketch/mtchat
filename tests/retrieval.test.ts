/**
 * Tests for lib/retrieval.ts — Jaccard token-overlap matching.
 *
 * Round-trip style: real QAEntry shapes, no mocks. The matcher is small
 * enough that one test per behaviour covers it.
 */

import { assertEquals, assertExists } from '@std/assert';
import { match } from '../lib/retrieval.ts';
import type { QAEntry } from '../lib/store.ts';

function entry(id: string, question: string): QAEntry {
  const now = new Date().toISOString();
  return {
    id,
    question,
    answer: `answer-for-${id}`,
    tags: [],
    createdAt: now,
    updatedAt: now,
  };
}

const corpus: QAEntry[] = [
  entry('a', 'How do I add a question and answer?'),
  entry('b', 'Where is my data stored?'),
  entry('c', 'Does mtchat use AI to answer questions?'),
  entry('d', 'How do I run mtchat locally?'),
];

Deno.test('match: empty query returns no match', () => {
  const result = match('', corpus);
  assertEquals(result.matched, null);
  assertEquals(result.score, 0);
  assertEquals(result.candidates, []);
});

Deno.test('match: empty corpus returns no match', () => {
  const result = match('how do I add a question', []);
  assertEquals(result.matched, null);
  assertEquals(result.score, 0);
  assertEquals(result.candidates, []);
});

Deno.test('match: exact question matches with high score', () => {
  const result = match('How do I add a question and answer?', corpus);
  assertExists(result.matched);
  assertEquals(result.matched?.id, 'a');
  // Exact tokenized match → Jaccard = 1.0
  assertEquals(result.score, 1);
});

Deno.test('match: partial overlap above threshold returns the best match', () => {
  const result = match('how do I add a Q and A', corpus);
  assertExists(result.matched);
  assertEquals(result.matched?.id, 'a');
});

Deno.test('match: query below threshold returns suggestions, not a match', () => {
  // "weather" shares no tokens with anything in the corpus
  const result = match('weather', corpus);
  assertEquals(result.matched, null);
  assertEquals(result.score, 0);
});

Deno.test('match: low-overlap query returns top candidates as suggestions', () => {
  // "questions" overlaps with both 'a' and 'c' but probably below 0.3 alone
  const result = match('questions', corpus, { threshold: 0.9 });
  assertEquals(result.matched, null);
  // Candidates are still surfaced for the chat to show as suggestions
  assertEquals(result.candidates.length > 0, true);
});

Deno.test('match: custom threshold can promote a partial match', () => {
  const result = match('mtchat locally', corpus, { threshold: 0.1 });
  assertExists(result.matched);
  assertEquals(result.matched?.id, 'd');
});

Deno.test('match: punctuation and case do not affect tokenization', () => {
  const result = match('WHERE IS MY DATA STORED!?!', corpus);
  assertExists(result.matched);
  assertEquals(result.matched?.id, 'b');
});

Deno.test('match: topN caps the candidate list', () => {
  const result = match('how do I question answer mtchat', corpus, { topN: 2 });
  assertEquals(result.candidates.length <= 2, true);
});
