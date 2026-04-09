import { useState } from 'react';

interface Props {
  onSet: (name: string) => void;
}

export default function ParticipantPrompt({ onSet }: Props) {
  const [name, setName] = useState('');

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    localStorage.setItem('tony_participant', trimmed);
    onSet(trimmed);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,0.4)',
      zIndex: 100,
    }}>
      <div style={{ background: '#fff', padding: '2rem', borderRadius: 8, minWidth: 300 }}>
        <h2 style={{ margin: '0 0 1rem' }}>What's your name?</h2>
        <input
          autoFocus
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()}
          placeholder="Your name"
          style={{ width: '100%', padding: '0.5rem', fontSize: '1rem', boxSizing: 'border-box' }}
        />
        <button
          onClick={submit}
          disabled={!name.trim()}
          style={{ marginTop: '1rem', padding: '0.5rem 1.5rem', fontSize: '1rem', cursor: 'pointer' }}
        >
          Start chatting
        </button>
      </div>
    </div>
  );
}
