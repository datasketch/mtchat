/**
 * /api/qa — CRUD endpoints for question/answer entries.
 *
 * GET    /api/qa         → list all
 * GET    /api/qa/:id     → get one
 * POST   /api/qa         → create one (body: { question, answer, tags? })
 * PATCH  /api/qa/:id     → update one (body: { question?, answer?, tags? })
 * DELETE /api/qa/:id     → delete one
 */

import { Hono } from 'hono';
import type { QAStore } from '../../lib/store.ts';

export function createQARoutes(store: QAStore): Hono {
  const app = new Hono();

  app.get('/', async (c) => {
    const entries = await store.list();
    return c.json({ entries });
  });

  app.get('/:id', async (c) => {
    const entry = await store.get(c.req.param('id'));
    if (!entry) return c.json({ error: 'not_found' }, 404);
    return c.json({ entry });
  });

  app.post('/', async (c) => {
    const body = await c.req.json().catch(() => null);
    if (!body || typeof body.question !== 'string' || typeof body.answer !== 'string') {
      return c.json({ error: 'invalid_body', detail: 'question and answer required' }, 400);
    }
    const entry = await store.create({
      question: body.question,
      answer: body.answer,
      tags: Array.isArray(body.tags) ? body.tags : undefined,
    });
    return c.json({ entry }, 201);
  });

  app.patch('/:id', async (c) => {
    const body = await c.req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return c.json({ error: 'invalid_body' }, 400);
    }
    const updated = await store.update(c.req.param('id'), {
      question: typeof body.question === 'string' ? body.question : undefined,
      answer: typeof body.answer === 'string' ? body.answer : undefined,
      tags: Array.isArray(body.tags) ? body.tags : undefined,
    });
    if (!updated) return c.json({ error: 'not_found' }, 404);
    return c.json({ entry: updated });
  });

  app.delete('/:id', async (c) => {
    const ok = await store.delete(c.req.param('id'));
    if (!ok) return c.json({ error: 'not_found' }, 404);
    return c.json({ ok: true });
  });

  return app;
}
