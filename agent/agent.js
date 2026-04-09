import fetch from 'node-fetch';
import { LLAMA_BASE_URL, LLAMA_MODEL, SEARXNG_URL, MAX_ITERATIONS } from './config.js';

const TOOLS = [
  {
    type: 'function',
    function: {
      name: 'search',
      description: 'Search the web for up-to-date information.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'The search query.',
          },
        },
        required: ['query'],
      },
    },
  },
];

export async function callLLM(messages) {
  const res = await fetch(`${LLAMA_BASE_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: LLAMA_MODEL,
      messages,
      tools: TOOLS,
      tool_choice: 'auto',
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`LLM request failed ${res.status}: ${text}`);
  }

  const data = await res.json();
  return data.choices[0].message;
}

export async function search(query) {
  const url = new URL('/search', SEARXNG_URL);
  url.searchParams.set('q', query);
  url.searchParams.set('format', 'json');

  const res = await fetch(url.toString(), {
    headers: { 'Accept': 'application/json' },
  });

  if (!res.ok) {
    throw new Error(`SearXNG request failed ${res.status}`);
  }

  const data = await res.json();
  // Return a compact summary of top results
  const results = (data.results ?? []).slice(0, 5).map((r) => ({
    title: r.title,
    url: r.url,
    snippet: r.content,
  }));
  return JSON.stringify(results);
}

// Runs the agentic loop and returns the final text response
export async function runAgentLoop(conversation) {
  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const message = await callLLM(conversation.toAPIMessages());

    const toolCalls = message.tool_calls ?? null;
    conversation.saveAssistantMessage(message.content, toolCalls);

    if (!toolCalls || toolCalls.length === 0) {
      return message.content;
    }

    for (const toolCall of toolCalls) {
      if (toolCall.function.name !== 'search') {
        throw new Error(`Unknown tool: ${toolCall.function.name}`);
      }
      let args;
      try {
        args = JSON.parse(toolCall.function.arguments);
      } catch {
        throw new Error(`Invalid tool arguments: ${toolCall.function.arguments}`);
      }
      const result = await search(args.query);
      conversation.saveToolResult(toolCall.id, result);
    }
  }

  throw new Error(`Agent exceeded MAX_ITERATIONS (${MAX_ITERATIONS})`);
}
