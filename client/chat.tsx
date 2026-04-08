/** @jsxRuntime automatic */
/** @jsxImportSource react */
/**
 * client/chat.tsx — Phase 2 chat page.
 *
 * Mounts an assistant-ui Thread into <div id="chat-root"> in
 * views/ChatShell.tsx. The runtime adapter calls /api/chat with the
 * latest user message and the conversation history, then renders the
 * deterministic answer that comes back. When the backend returns
 * `source: 'suggestions'` (no Q&A scored above threshold), the
 * suggestion list is appended as a markdown bullet list — Phase 5
 * polish replaces this with proper clickable chips.
 *
 * No streaming yet: the deterministic backend returns answers in one
 * shot. Phase 3 (LLM rephrasing) is when streaming becomes useful.
 */

import { createRoot } from 'react-dom/client';
import {
  AssistantRuntimeProvider,
  type ChatModelAdapter,
  useLocalRuntime,
} from '@assistant-ui/react';

import { Thread } from './components/assistant-ui/thread.tsx';
import { TooltipProvider } from './components/ui/tooltip.tsx';

interface ChatApiResponse {
  answer: string;
  confidence: number;
  source: 'qa' | 'suggestions' | 'none' | 'llm';
  matched?: { id: string; question: string; score: number };
  suggestions?: { id: string; text: string; score: number }[];
}

function extractText(content: readonly { type: string; text?: string }[]): string {
  return content
    .filter((p): p is { type: 'text'; text: string } =>
      p.type === 'text' && typeof p.text === 'string'
    )
    .map((p) => p.text)
    .join(' ');
}

function formatAnswer(data: ChatApiResponse): string {
  if (data.source === 'qa' && data.matched) {
    return `${data.answer}\n\n*Matched: "${data.matched.question}"*`;
  }
  if (data.source === 'suggestions' && data.suggestions && data.suggestions.length > 0) {
    const list = data.suggestions.map((s) => `- ${s.text}`).join('\n');
    return `${data.answer}\n\n**Did you mean:**\n${list}`;
  }
  return data.answer;
}

const MtchatModelAdapter: ChatModelAdapter = {
  async run({ messages, abortSignal }) {
    // The latest user turn is what we ask the Q&A backend about; everything
    // before it goes along as `history` so Phase 3's LLM layer has context.
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    const query = lastUser ? extractText(lastUser.content) : '';

    const history = messages
      .slice(0, -1)
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .map((m) => ({ role: m.role, content: extractText(m.content) }));

    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query, history }),
      signal: abortSignal,
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`POST /api/chat failed: ${res.status} ${detail}`);
    }

    const data = (await res.json()) as ChatApiResponse;
    return {
      content: [{ type: 'text', text: formatAnswer(data) }],
    };
  },
};

function App() {
  const runtime = useLocalRuntime(MtchatModelAdapter);
  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <TooltipProvider>
        <div className='mx-auto h-full w-full max-w-3xl'>
          <Thread />
        </div>
      </TooltipProvider>
    </AssistantRuntimeProvider>
  );
}

const container = document.getElementById('chat-root');
if (container) createRoot(container).render(<App />);
