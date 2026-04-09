import type { Message } from '../types';

interface Props {
  toolMessage: Message;
  assistantMessage: Message | null;
  debugMode: boolean;
  onDelete: (id: number) => void;
}

function parseQuery(assistantMessage: Message | null): string | null {
  if (!assistantMessage?.tool_calls) return null;
  try {
    const calls = JSON.parse(assistantMessage.tool_calls);
    const args = JSON.parse(calls[0]?.function?.arguments ?? '{}');
    return args.query ?? null;
  } catch {
    return null;
  }
}

export default function ToolCallGroup({ toolMessage, assistantMessage, debugMode, onDelete }: Props) {
  const query = parseQuery(assistantMessage);

  return (
    <div style={{ marginBottom: '0.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem' }}>
        <details style={{
          flex: 1,
          background: '#fffbe6',
          border: '1px solid #e6d800',
          borderRadius: 6,
          padding: '0.4rem 0.75rem',
          fontSize: '0.85rem',
        }}>
          <summary style={{ cursor: 'pointer', userSelect: 'none' }}>
            Search{query ? `: "${query}"` : ''}
          </summary>
          <pre style={{
            marginTop: '0.5rem',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            fontFamily: 'monospace',
            fontSize: '0.8rem',
            maxHeight: 200,
            overflowY: 'auto',
          }}>
            {toolMessage.content}
          </pre>

          {debugMode && (
            <div style={{ marginTop: '0.5rem', borderTop: '1px solid #e6d800', paddingTop: '0.5rem' }}>
              {assistantMessage && (
                <>
                  <div style={{ fontSize: '0.7rem', color: '#888', marginBottom: '0.2rem' }}>assistant message (tool call)</div>
                  <pre style={{ background: '#f4f4f4', padding: '0.4rem', borderRadius: 4, fontSize: '0.72rem', overflowX: 'auto' }}>
                    {JSON.stringify(assistantMessage, null, 2)}
                  </pre>
                </>
              )}
              <div style={{ fontSize: '0.7rem', color: '#888', margin: '0.4rem 0 0.2rem' }}>tool message</div>
              <pre style={{ background: '#f4f4f4', padding: '0.4rem', borderRadius: 4, fontSize: '0.72rem', overflowX: 'auto' }}>
                {JSON.stringify(toolMessage, null, 2)}
              </pre>
            </div>
          )}
        </details>

        <button
          onClick={() => onDelete(toolMessage.id)}
          title="Delete"
          style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.75rem', color: '#cc0000', padding: '0.4rem 0.2rem' }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
