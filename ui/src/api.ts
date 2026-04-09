import type { ConversationSummary, ConversationDetail } from './types';

const BASE = '/conversations';

export const listConversations = (): Promise<ConversationSummary[]> =>
  fetch(BASE).then(r => r.json());

export const createConversation = (): Promise<{ id: string }> =>
  fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  }).then(r => r.json());

export const getConversation = (id: string): Promise<ConversationDetail> =>
  fetch(`${BASE}/${id}`).then(r => r.json());

export const sendMessage = (
  id: string,
  participant: string,
  content: string,
): Promise<{ response: string }> =>
  fetch(`${BASE}/${id}/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ participant, content }),
  }).then(r => r.json());

export const deleteConversation = (id: string): Promise<void> =>
  fetch(`${BASE}/${id}`, { method: 'DELETE' }).then(() => undefined);

export const deleteMessage = (convId: string, msgId: number): Promise<void> =>
  fetch(`${BASE}/${convId}/messages/${msgId}`, { method: 'DELETE' }).then(() => undefined);

export const updateMessage = (convId: string, msgId: number, content: string): Promise<void> =>
  fetch(`${BASE}/${convId}/messages/${msgId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  }).then(() => undefined);
