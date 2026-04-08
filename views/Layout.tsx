/** @jsxImportSource hono/jsx */
import type { FC } from 'hono/jsx';

interface LayoutProps {
  title: string;
  path: string;
  children: any;
}

export const Layout: FC<LayoutProps> = ({ title, path, children }) => {
  return (
    <html lang='en' class='h-full'>
      <head>
        <meta charset='utf-8' />
        <meta name='viewport' content='width=device-width, initial-scale=1' />
        <title>{title}</title>
        <meta name='description' content='A local-first question-and-answer chatbot.' />
        <link
          rel='icon'
          href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E%F0%9F%92%AC%3C/text%3E%3C/svg%3E"
        />
        <link rel='stylesheet' href='/static/styles.css' />
      </head>
      <body class='flex h-full flex-col bg-background text-foreground antialiased'>
        <header class='sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background/95 px-6 py-3 backdrop-blur'>
          <a href='/' class='flex items-center gap-2 text-base font-semibold tracking-tight'>
            <span class='text-xl'>💬</span>
            <span>mtchat</span>
          </a>
          <nav class='flex gap-1 text-sm font-medium'>
            <a
              href='/chat'
              class={path === '/chat' || path === '/'
                ? 'rounded-md bg-muted px-3 py-1.5 text-foreground'
                : 'rounded-md px-3 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground'}
            >
              Chat
            </a>
            <a
              href='/admin'
              class={path.startsWith('/admin')
                ? 'rounded-md bg-muted px-3 py-1.5 text-foreground'
                : 'rounded-md px-3 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground'}
            >
              Admin
            </a>
          </nav>
        </header>
        <main class='flex min-h-0 flex-1 flex-col'>{children}</main>
      </body>
    </html>
  );
};
