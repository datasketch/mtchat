/**
 * /api/chat — query the Q&A system.
 *
 * POST /api/chat
 *   body:  { query: string, history?: { role, content }[] }
 *   reply: { answer, confidence, source, matched?, suggestions?, _debug }
 *
 * Phase 0 wires the deterministic retrieval end-to-end so the API
 * works from day one. The LLM rephrasing layer is a separate phase.
 */

import { Hono } from 'hono';
import type { QAStore } from '../../lib/store.ts';
import { match } from '../../lib/retrieval.ts';

const FALLBACK_ANSWER =
  "I couldn't find a confident match for that. Try rephrasing, or pick one of the suggested questions below.";
const NO_ENTRIES_ANSWER =
  'There are no questions in the knowledge base yet. Add some on the /admin page first.';

interface ChatRequestBody {
  query?: unknown;
  history?: unknown;
}

export function createChatRoutes(store: QAStore): Hono {
  const app = new Hono();

  app.post('/', async (c) => {
    const start = Date.now();
    const body = (await c.req.json().catch(() => null)) as ChatRequestBody | null;

    if (!body || typeof body.query !== 'string' || body.query.trim() === '') {
      return c.json({ error: 'invalid_body', detail: 'query is required' }, 400);
    }

    const entries = await store.list();
    if (entries.length === 0) {
      return c.json({
        answer: NO_ENTRIES_ANSWER,
        confidence: 0,
        source: 'none',
        _debug: { duration_ms: Date.now() - start, candidates: 0 },
      });
    }

    const result = match(body.query, entries);

    if (result.matched) {
      return c.json({
        answer: result.matched.answer,
        confidence: result.score,
        source: 'qa',
        matched: { id: result.matched.id, question: result.matched.question, score: result.score },
        _debug: { duration_ms: Date.now() - start, candidates: result.candidates.length },
      });
    }

    return c.json({
      answer: FALLBACK_ANSWER,
      confidence: result.score,
      source: result.candidates.length > 0 ? 'suggestions' : 'none',
      suggestions: result.candidates.map((cand) => ({
        id: cand.entry.id,
        text: cand.entry.question,
        score: cand.score,
      })),
      _debug: { duration_ms: Date.now() - start, candidates: result.candidates.length },
    });
  });

  return app;
}
