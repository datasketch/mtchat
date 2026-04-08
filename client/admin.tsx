/** @jsxRuntime automatic */
/** @jsxImportSource react */
/**
 * client/admin.tsx — Phase 1 admin page.
 *
 * Mounts a MonkeyTable into <div id="admin-root"> in views/AdminShell.tsx.
 * Fetches /api/qa once on mount, renders the rows, and PATCHes individual
 * cell edits back to the server via onCellChange. The store is in-memory
 * (Phase 0) so refreshes survive only as long as the dev server stays up.
 */

import { createRoot } from 'react-dom/client';
import { useEffect, useMemo, useState } from 'react';
import { MonkeyTable } from '@datasketch/monkeytab';

interface QAEntry {
  id: string;
  question: string;
  answer: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

type FieldId = 'question' | 'answer' | 'tags';

async function patchEntry(id: string, patch: Partial<Pick<QAEntry, FieldId>>): Promise<QAEntry> {
  const res = await fetch(`/api/qa/${id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(`PATCH /api/qa/${id} failed: ${res.status}`);
  const { entry } = await res.json();
  return entry as QAEntry;
}

function App() {
  const [rows, setRows] = useState<QAEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/qa')
      .then((r) => r.json())
      .then((data) => {
        setRows(data.entries ?? []);
        setLoading(false);
      })
      .catch((err) => {
        setError(String(err));
        setLoading(false);
      });
  }, []);

  // The MultiSelect column needs an option list. Derive it from the union
  // of every tag currently in the table — new tags appear automatically as
  // soon as a row uses them, no separate "tags" admin UI needed.
  const tagOptions = useMemo(() => {
    const seen = new Set<string>();
    for (const row of rows) for (const tag of row.tags) seen.add(tag);
    return Array.from(seen).sort().map((t) => ({ value: t, label: t }));
  }, [rows]);

  if (loading) {
    return <div className='p-6 text-sm text-muted-foreground'>Loading…</div>;
  }
  if (error) {
    return <div className='p-6 text-sm text-destructive'>Failed to load: {error}</div>;
  }

  return (
    <div className='h-full w-full'>
      <MonkeyTable
        columns={[
          {
            id: 'question',
            label: 'Question',
            type: 'Text',
            options: { multiline: true },
          },
          {
            id: 'answer',
            label: 'Answer',
            type: 'Text',
            options: { multiline: true },
          },
          {
            id: 'tags',
            label: 'Tags',
            type: 'MultiSelect',
            options: { options: tagOptions },
          },
          {
            id: 'updatedAt',
            label: 'Updated',
            type: 'Date',
            editable: false,
          },
        ]}
        rows={rows}
        onCellChange={async (rowId: string, fieldId: string, newValue: unknown) => {
          // Optimistic local update so the UI stays snappy; server response
          // is then merged in to pick up the new updatedAt timestamp.
          setRows((prev) => prev.map((r) => (r.id === rowId ? { ...r, [fieldId]: newValue } : r)));
          try {
            const updated = await patchEntry(rowId, { [fieldId]: newValue } as Partial<
              Pick<QAEntry, FieldId>
            >);
            setRows((prev) => prev.map((r) => (r.id === rowId ? updated : r)));
          } catch (err) {
            setError(String(err));
          }
        }}
        height='100%'
      />
    </div>
  );
}

const container = document.getElementById('admin-root');
if (container) createRoot(container).render(<App />);
