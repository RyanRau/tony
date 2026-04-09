import {
  createConversation,
  getConversation,
  getMessages,
  insertMessage,
  deleteConversation,
} from './db.js';
import { SYSTEM_PROMPT } from './config.js';
import { randomUUID } from 'crypto';

export class Conversation {
  constructor(record, messages) {
    this.id = record.id;
    this.systemPrompt = record.system_prompt ?? SYSTEM_PROMPT;
    this._messages = messages;
  }

  static create(systemPrompt) {
    const id = randomUUID();
    createConversation(id, systemPrompt ?? null);
    return new Conversation(
      { id, system_prompt: systemPrompt ?? null },
      []
    );
  }

  static load(id) {
    const record = getConversation(id);
    if (!record) return null;
    const messages = getMessages(id);
    return new Conversation(record, messages);
  }

  static delete(id) {
    deleteConversation(id);
  }

  // Returns all rows for API response
  rows() {
    return this._messages;
  }

  // Adds a user message and persists it
  addUserMessage(participant, content) {
    insertMessage({
      conversationId: this.id,
      participant,
      role: 'user',
      content,
    });
    this._messages = getMessages(this.id);
  }

  // Persists an assistant message (possibly with tool_calls)
  saveAssistantMessage(content, toolCalls) {
    insertMessage({
      conversationId: this.id,
      participant: 'agent',
      role: 'assistant',
      content: content ?? '',
      toolCalls: toolCalls ?? null,
    });
    this._messages = getMessages(this.id);
  }

  // Persists a tool result
  saveToolResult(toolCallId, result) {
    insertMessage({
      conversationId: this.id,
      participant: 'agent',
      role: 'tool',
      content: typeof result === 'string' ? result : JSON.stringify(result),
      toolCallId,
    });
    this._messages = getMessages(this.id);
  }

  // Builds the message array to send to the LLM
  toAPIMessages() {
    const apiMessages = [
      { role: 'system', content: this.systemPrompt ?? SYSTEM_PROMPT },
    ];

    for (const row of this._messages) {
      if (row.role === 'user') {
        apiMessages.push({
          role: 'user',
          content: `[${row.participant}]: ${row.content}`,
        });
      } else if (row.role === 'assistant') {
        const msg = { role: 'assistant', content: row.content || null };
        if (row.tool_calls) {
          msg.tool_calls = JSON.parse(row.tool_calls);
        }
        apiMessages.push(msg);
      } else if (row.role === 'tool') {
        apiMessages.push({
          role: 'tool',
          tool_call_id: row.tool_call_id,
          content: row.content,
        });
      }
    }

    return apiMessages;
  }
}
