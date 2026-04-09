# Tony

A local AI agent with a web UI. Runs a local LLM with web search capabilities, persists conversations, and exposes a chat interface.

## Stack

- **Agent** — Node.js + Express REST API, SQLite for persistence
- **LLM** — any OpenAI-compatible endpoint (e.g. llama.cpp server)
- **Web search** — SearXNG (self-hosted)
- **UI** — React + TypeScript (Vite), served by the agent in production

## Running

### Development

Start the agent and UI dev server in detached screen sessions:

```bash
./dev.sh start    # start both
./dev.sh stop     # stop both
./dev.sh status   # check sessions
```

- Agent API: `http://localhost:3000`
- UI dev server: `http://localhost:5173`

Attach to a session with `screen -r tony-agent` or `screen -r tony-ui`. Detach with `Ctrl+A D`.

### Docker

```bash
docker compose up --build
```

Open `http://localhost:3000`. The agent serves the built UI as static files.

## Configuration

| Variable | Default | Description |
|---|---|---|
| `LLAMA_BASE_URL` | `http://localhost:8080` | OpenAI-compatible LLM endpoint |
| `LLAMA_MODEL` | `local` | Model name to pass in requests |
| `SEARXNG_URL` | `http://searxng:8080` | SearXNG instance URL |
| `DB_PATH` | `/data/agent.db` | SQLite database path |
| `MAX_ITERATIONS` | `10` | Max tool call rounds per message |
| `PORT` | `3000` | Agent API port |

## API

| Method | Path | Description |
|---|---|---|
| `GET` | `/conversations` | List all conversations |
| `POST` | `/conversations` | Create a new conversation |
| `GET` | `/conversations/:id` | Get full message history |
| `POST` | `/conversations/:id/message` | Send a message, get agent response |
| `DELETE` | `/conversations/:id` | Delete a conversation |
