/**
 * Demo Q&A entries shipped so a fresh `deno task dev` boots with
 * something useful to ask. Replace freely from the /admin page —
 * these only exist to give first-run users a working chat.
 */

import { ulid } from '@std/ulid';
import type { QAEntry } from './store.ts';

function entry(question: string, answer: string, tags: string[] = []): QAEntry {
  const now = new Date().toISOString();
  return {
    id: ulid(),
    question,
    answer,
    tags,
    createdAt: now,
    updatedAt: now,
  };
}

export const seedEntries: QAEntry[] = [
  entry(
    'What is mtchat?',
    'mtchat is a local-first question-and-answer chatbot. You curate Q&A pairs in the **admin** page, and the chat finds the closest matching answer when users ask a question. No external services required.',
    ['intro'],
  ),
  entry(
    'How do I add a question and answer?',
    'Open `/admin`, click the **Add row** button at the bottom of the table, then fill in the *question* and *answer* columns. Edits save automatically.',
    ['admin', 'how-to'],
  ),
  entry(
    'Where is my data stored?',
    'By default, in memory — restart the server and your edits are gone. Set `MTCHAT_STORE=json` to persist to a JSON file, or `MTCHAT_STORE=sqlite` to persist to a SQLite database.',
    ['storage'],
  ),
  entry(
    'Does mtchat use AI to answer questions?',
    'Not by default. The default retrieval is **deterministic token matching** — it scores each Q&A entry by how many words it shares with your query and returns the best match. You can plug in an LLM provider via the `MTCHAT_LLM` environment variable to rephrase the matched answer in natural language, but the underlying answer always comes from your curated entries.',
    ['retrieval', 'ai'],
  ),
  entry(
    'Can I write answers in Markdown?',
    'Yes. Answers support full Markdown — code blocks, lists, links, headers, bold, italics. The chat renders them correctly when shown to users.',
    ['admin', 'formatting'],
  ),
  entry(
    'What happens if no answer matches my question?',
    'You\'ll see a friendly fallback message and a list of suggested questions to try instead, ranked by closeness to what you asked. The threshold for "good enough" is configurable.',
    ['retrieval'],
  ),
  entry(
    'How do I run mtchat locally?',
    'Install [Deno](https://deno.com/), clone the repo, and run `deno task dev`. The server starts on `http://localhost:8519` — `/admin` for the editor, `/chat` for the chatbot.',
    ['how-to', 'getting-started'],
  ),
  entry(
    'Can I use mtchat as a public FAQ chat?',
    "Yes. Because retrieval is deterministic by default, the answers are predictable and don't drift between requests. That makes mtchat a good fit for public FAQs where you want users to see exactly the answer you wrote.",
    ['use-cases'],
  ),
  entry(
    'Is mtchat open source?',
    'Yes — MIT licensed. Contributions welcome.',
    ['meta'],
  ),
  entry(
    'How does mtchat decide which answer to return?',
    'It tokenizes your query (lowercases and splits on whitespace and punctuation), scores each Q&A entry by token overlap with the question field, and returns the best match if its score is above a threshold. If nothing scores high enough, it returns the top candidates as suggestions.',
    ['retrieval'],
  ),
];
