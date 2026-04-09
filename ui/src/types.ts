export interface ConversationSummary {
  id: string;
  created_at: number;
}

export interface Message {
  id: number;
  conversation_id: string;
  participant: string;
  role: 'user' | 'assistant' | 'tool';
  content: string | null;
  tool_call_id: string | null;
  tool_calls: string | null; // JSON-encoded array when present
  created_at: number;
}

export interface ConversationDetail {
  id: string;
  messages: Message[];
}
