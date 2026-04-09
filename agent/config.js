export const LLAMA_BASE_URL = process.env.LLAMA_BASE_URL ?? 'http://localhost:8080';
export const LLAMA_MODEL = process.env.LLAMA_MODEL ?? 'local';
export const SEARXNG_URL = process.env.SEARXNG_URL ?? 'http://searxng:8080';
export const DB_PATH = process.env.DB_PATH ?? '/data/agent.db';
export const MAX_ITERATIONS = parseInt(process.env.MAX_ITERATIONS ?? '10', 10);
export const PORT = parseInt(process.env.PORT ?? '3000', 10);

export const SYSTEM_PROMPT =
  'You are a helpful assistant. You can search the web using the search tool when you need up-to-date information.';
