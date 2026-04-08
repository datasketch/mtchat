/** @jsxImportSource hono/jsx */
import type { FC } from 'hono/jsx';
import { Layout } from './Layout.tsx';

interface AdminShellProps {
  entryCount: number;
}

export const AdminShell: FC<AdminShellProps> = ({ entryCount }) => {
  return (
    <Layout title='Admin — mtchat' path='/admin'>
      <div class='flex min-h-0 flex-1 flex-col gap-4 p-6'>
        <header>
          <h1 class='text-xl font-semibold tracking-tight'>Q&A Admin</h1>
          <p class='text-sm text-muted-foreground'>
            {entryCount} {entryCount === 1 ? 'entry' : 'entries'}{' '}
            in the knowledge base. Edits save automatically.
          </p>
        </header>
        <div
          id='admin-root'
          class='flex min-h-0 flex-1 overflow-hidden rounded-lg border border-border bg-background'
        >
        </div>
      </div>
      <script type='module' src='/static/admin.js'></script>
    </Layout>
  );
};
