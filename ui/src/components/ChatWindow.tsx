import { useEffect, useRef, useMemo, useState } from 'react';
import type { Message } from '../types';
import MessageBubble from './MessageBubble';
import ToolCallGroup from './ToolCallGroup';
import MessageInput from './MessageInput';

interface Props {
  messages: Message[];
  isLoading: boolean;
  onSend: (content: string) => void;
  onDeleteMessage: (msgId: number) => void;
  onUpdateMessage: (msgId: number, content: string) => void;
}

type DisplayItem =
  | { type: 'bubble'; message: Message }
  | { type: 'tool'; toolMessage: Message; assistantMessage: Message | null };

function buildDisplayItems(messages: Message[]): DisplayItem[] {
  const items: DisplayItem[] = [];
  const toolCallToAssistant = new Map<string, Message>();
  for (const msg of messages) {
    if (msg.role === 'assistant' && msg.tool_calls) {
      try {
        const calls = JSON.parse(msg.tool_calls);
        for (const call of calls) {
          if (call.id) toolCallToAssistant.set(call.id, msg);
        }
      } catch { /* ignore */ }
    }
  }

  for (const msg of messages) {
    if (msg.role === 'assistant' && msg.tool_calls) continue;
    if (msg.role === 'tool') {
      const assistantMsg = msg.tool_call_id ? (toolCallToAssistant.get(msg.tool_call_id) ?? null) : null;
      items.push({ type: 'tool', toolMessage: msg, assistantMessage: assistantMsg });
      continue;
    }
    items.push({ type: 'bubble', message: msg });
  }
  return items;
}

export default function ChatWindow({ messages, isLoading, onSend, onDeleteMessage, onUpdateMessage }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [debugMode, setDebugMode] = useState(false);
  const displayItems = useMemo(() => buildDisplayItems(messages), [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [displayItems, isLoading]);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{
        display: 'flex', justifyContent: 'flex-end',
        padding: '0.4rem 0.75rem',
        borderBottom: '1px solid #ddd',
        background: '#fafafa',
      }}>
        <button
          onClick={() => setDebugMode(d => !d)}
          title="Toggle raw JSON view"
          style={{
            fontSize: '0.75rem', padding: '0.2rem 0.5rem', cursor: 'pointer',
            background: debugMode ? '#333' : 'transparent',
            color: debugMode ? '#fff' : '#666',
            border: '1px solid #ccc', borderRadius: 4,
          }}
        >
          {'{ }'}
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
        {displayItems.length === 0 && !isLoading && (
          <p style={{ color: '#999', textAlign: 'center', marginTop: '2rem' }}>
            No messages yet. Say something!
          </p>
        )}
        {displayItems.map((item, i) =>
          item.type === 'tool' ? (
            <ToolCallGroup
              key={i}
              toolMessage={item.toolMessage}
              assistantMessage={item.assistantMessage}
              debugMode={debugMode}
              onDelete={onDeleteMessage}
            />
          ) : (
            <MessageBubble
              key={i}
              message={item.message}
              debugMode={debugMode}
              onDelete={onDeleteMessage}
              onUpdate={onUpdateMessage}
            />
          )
        )}
        {isLoading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '0.5rem' }}>
            <div style={{
              padding: '0.5rem 0.75rem',
              borderRadius: 8,
              background: '#e8e8e8',
              color: '#555',
              fontStyle: 'italic',
            }}>
              Thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <MessageInput onSend={onSend} disabled={isLoading} />
    </div>
  );
}
