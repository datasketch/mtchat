# mtchat

A local-first question-and-answer chatbot. Curate Q&A pairs in an editable table, then let users ask
questions in a chat that finds the closest matching answer from your curated set.

- **Local-first**: data lives in memory by default, on disk if you want it to. No external services
  required.
- **Deterministic by default**: retrieval uses token-overlap scoring against your curated questions,
  so answers are predictable and don't drift. Optional LLM rephrasing layer can be slotted in later.
- **Editable**: an admin page powered by
  [`@datasketch/monkeytab`](https://www.npmjs.com/package/@datasketch/monkeytab) lets you add, edit,
  and delete Q&A pairs in a familiar spreadsheet UI.
- **Built on**: [Deno](https://deno.com) + [Hono](https://hono.dev) on the server,
  [React 19](https://react.dev) +
  [`@assistant-ui/react`](https://www.npmjs.com/package/@assistant-ui/react) in the browser.

## Quick start

```bash
git clone https://github.com/datasketch/mtchat.git
cd mtchat
deno task dev
```

Then open:

- **Chat**: <http://localhost:8519/chat>
- **Admin**: <http://localhost:8519/admin>

The server seeds 10 demo Q&A entries on first boot so the chat works immediately. Edit them on the
admin page or replace them entirely.

## Status

mtchat is **early — Phases 0–2 are shipped**. The API, deterministic retrieval, admin table, and
interactive chat UI all work end-to-end. See [ROADMAP.md](./ROADMAP.md) for the full plan.

| Phase | What                                              | Status     |
| ----- | ------------------------------------------------- | ---------- |
| 0     | Bootstrap: server, store, API, page shells        | ✅ shipped |
| 1     | Admin page with `@datasketch/monkeytab`           | ✅ shipped |
| 2     | Chat page with `@assistant-ui/react`              | ✅ shipped |
| 3     | Optional LLM rephrasing layer                     | upcoming   |
| 4     | JSON file / SQLite persistence                    | upcoming   |
| 5     | Polish: tags filter, conversation history, themes | upcoming   |
| 6     | Better retrieval (FTS5, embeddings)               | upcoming   |

## Project layout

```
mtchat/
├── deno.json                  # tasks, imports, jsx config
├── main.tsx                   # Hono entry — API + page shells
├── lib/
│   ├── store.ts               # QAStore interface + InMemoryQAStore
│   ├── retrieval.ts           # token-overlap match() with threshold
│   └── seed.ts                # demo entries shipped on first boot
├── routes/
│   └── api/
│       ├── qa.ts              # CRUD: GET/POST/PATCH/DELETE /api/qa
│       └── chat.ts            # POST /api/chat — query the Q&A system
├── views/                     # Hono JSX (server-rendered shells)
│   ├── Layout.tsx             # html, head, top nav
│   ├── AdminShell.tsx         # /admin shell
│   └── ChatShell.tsx          # /chat shell
├── client/                    # React, bundled for browser by `deno bundle`
│   ├── admin.tsx              # MonkeyTable admin client
│   └── chat.tsx               # assistant-ui chat client
├── static/                    # built bundles (gitignored)
├── tests/                     # retrieval + store tests
├── deno.json                  # server config + tasks
├── deno-client.json           # client-only config (React JSX runtime)
├── README.md                  # this file
├── ROADMAP.md                 # the full phased plan
├── DENO_HOW_TO.md             # Deno + Hono + React patterns reference
└── CONTRIBUTING.md            # how to develop, test, and submit changes
```

## API

| Method   | Path          | Description                                                   |
| -------- | ------------- | ------------------------------------------------------------- |
| `GET`    | `/`           | Redirects to `/chat`                                          |
| `GET`    | `/chat`       | Chat page                                                     |
| `GET`    | `/admin`      | Admin page                                                    |
| `GET`    | `/api/qa`     | List all Q&A entries                                          |
| `GET`    | `/api/qa/:id` | Get one entry                                                 |
| `POST`   | `/api/qa`     | Create one — body: `{ question, answer, tags? }`              |
| `PATCH`  | `/api/qa/:id` | Update one — body: any subset of `{ question, answer, tags }` |
| `DELETE` | `/api/qa/:id` | Delete one                                                    |
| `POST`   | `/api/chat`   | Query the Q&A system — body: `{ query, history? }`            |

### Try it

```bash
# List the seeded entries
curl http://localhost:8519/api/qa

# Ask a question
curl -X POST http://localhost:8519/api/chat \
  -H "content-type: application/json" \
  -d '{"query":"how do I add a question?"}'
```

## Configuration

| Env var | Default | Description       |
| ------- | ------- | ----------------- |
| `PORT`  | `8519`  | HTTP port to bind |

More config arrives in later phases (`MTCHAT_STORE`, `MTCHAT_LLM`, etc.). See
[ROADMAP.md](./ROADMAP.md).

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development setup, code conventions, library guidance,
and how to pick up the next phase from the roadmap.

## License

MIT — see [LICENSE](./LICENSE).
