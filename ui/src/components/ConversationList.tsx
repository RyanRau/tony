import type { ConversationSummary } from '../types';

interface Props {
  conversations: ConversationSummary[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  participant: string;
  onChangeName: () => void;
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function ConversationList({ conversations, activeId, onSelect, onCreate, onDelete, participant, onChangeName }: Props) {
  return (
    <aside style={{
      width: 240, flexShrink: 0,
      borderRight: '1px solid #ddd',
      display: 'flex', flexDirection: 'column',
      background: '#f7f7f7',
    }}>
      <div style={{ padding: '0.75rem' }}>
        <button onClick={onCreate} style={{ width: '100%', padding: '0.5rem', cursor: 'pointer' }}>
          + New conversation
        </button>
      </div>

      <ul style={{ flex: 1, overflowY: 'auto', margin: 0, padding: 0, listStyle: 'none' }}>
        {conversations.map(c => (
          <li
            key={c.id}
            style={{
              display: 'flex', alignItems: 'center',
              padding: '0.5rem 0.75rem',
              background: c.id === activeId ? '#e0e0e0' : 'transparent',
              cursor: 'pointer',
            }}
          >
            <span
              onClick={() => onSelect(c.id)}
              style={{ flex: 1, fontSize: '0.8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
              title={c.id}
            >
              {formatDate(c.created_at)}
            </span>
            <button
              onClick={e => { e.stopPropagation(); onDelete(c.id); }}
              style={{ marginLeft: '0.5rem', cursor: 'pointer', border: 'none', background: 'none', color: '#999' }}
              title="Delete"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <div style={{ padding: '0.75rem', borderTop: '1px solid #ddd', fontSize: '0.8rem', color: '#555' }}>
        <span>{participant}</span>
        {' · '}
        <button
          onClick={onChangeName}
          style={{ border: 'none', background: 'none', color: '#555', cursor: 'pointer', padding: 0, fontSize: '0.8rem', textDecoration: 'underline' }}
        >
          Change name
        </button>
      </div>
    </aside>
  );
}
