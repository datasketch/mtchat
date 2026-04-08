/** @jsxImportSource hono/jsx */
import type { FC } from 'hono/jsx';
import { Layout } from './Layout.tsx';

export const ChatShell: FC = () => {
  return (
    <Layout title='mtchat — local-first Q&A chatbot' path='/chat'>
      <div id='chat-root' class='flex min-h-0 flex-1'></div>
      <script type='module' src='/static/chat.js'></script>
    </Layout>
  );
};
