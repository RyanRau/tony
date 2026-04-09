import { useState } from 'react';
import type { Message } from '../types';

interface Props {
  message: Message;
  debugMode: boolean;
  onDelete: (id: number) => void;
  onUpdate: (id: number, content: string) => void;
}

export default function MessageBubble({ message, debugMode, onDelete, onUpdate }: Props) {
  const isUser = message.role === 'user';
  const isOptimistic = message.id === -1;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message.content ?? '');

  const handleSave = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== message.content) {
      onUpdate(message.id, trimmed);
    }
    setEditing(false);
  };

  return (
    <div style={{ marginBottom: '0.5rem' }}>
      <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', alignItems: 'flex-start', gap: '0.4rem' }}>
        {/* Edit/delete controls — left side for assistant, right side for user (reversed) */}
        {!isOptimistic && !isUser && (
          <Controls editing={editing} onEdit={() => setEditing(true)} onDelete={() => onDelete(message.id)} onCancel={() => setEditing(false)} onSave={handleSave} />
        )}

        <div style={{ maxWidth: '70%' }}>
          <div style={{
            padding: '0.5rem 0.75rem',
            borderRadius: 8,
            background: isUser ? '#0066cc' : '#e8e8e8',
            color: isUser ? '#fff' : '#000',
            opacity: isOptimistic ? 0.6 : 1,
          }}>
            {isUser && (
              <div style={{ fontSize: '0.7rem', opacity: 0.7, marginBottom: '0.25rem' }}>
                {message.participant}
              </div>
            )}
            {editing ? (
              <textarea
                autoFocus
                value={draft}
                onChange={e => setDraft(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSave(); } if (e.key === 'Escape') setEditing(false); }}
                rows={3}
                style={{ width: '100%', fontSize: '0.95rem', fontFamily: 'inherit', resize: 'vertical', background: 'transparent', color: 'inherit', border: '1px solid rgba(255,255,255,0.4)', borderRadius: 4, padding: '0.25rem' }}
              />
            ) : (
              <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{message.content}</div>
            )}
          </div>
        </div>

        {!isOptimistic && isUser && (
          <Controls editing={editing} onEdit={() => setEditing(true)} onDelete={() => onDelete(message.id)} onCancel={() => setEditing(false)} onSave={handleSave} />
        )}
      </div>

      {debugMode && (
        <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', marginTop: '0.2rem' }}>
          <details style={{ maxWidth: '70%', fontSize: '0.72rem' }}>
            <summary style={{ cursor: 'pointer', color: '#888' }}>raw</summary>
            <pre style={{ background: '#f4f4f4', padding: '0.5rem', borderRadius: 4, overflowX: 'auto', margin: '0.25rem 0 0' }}>
              {JSON.stringify(message, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
}

function Controls({ editing, onEdit, onDelete, onCancel, onSave }: {
  editing: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  const btn: React.CSSProperties = { border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.75rem', color: '#999', padding: '0.1rem 0.2rem' };
  if (editing) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', paddingTop: '0.4rem' }}>
        <button style={{ ...btn, color: '#0066cc' }} onClick={onSave}>save</button>
        <button style={btn} onClick={onCancel}>cancel</button>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', paddingTop: '0.4rem' }}>
      <button style={btn} onClick={onEdit} title="Edit">✎</button>
      <button style={{ ...btn, color: '#cc0000' }} onClick={onDelete} title="Delete">✕</button>
    </div>
  );
}
