import { useState } from 'react';

interface Props {
  onSend: (content: string) => void;
  disabled: boolean;
}

export default function MessageInput({ onSend, disabled }: Props) {
  const [text, setText] = useState('');

  const submit = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    setText('');
    onSend(trimmed);
  };

  return (
    <div style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem', borderTop: '1px solid #ddd' }}>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        disabled={disabled}
        placeholder={disabled ? 'Thinking...' : 'Message (Enter to send, Shift+Enter for newline)'}
        rows={2}
        style={{
          flex: 1,
          resize: 'none',
          padding: '0.5rem',
          fontSize: '0.95rem',
          fontFamily: 'inherit',
          opacity: disabled ? 0.6 : 1,
        }}
      />
      <button
        onClick={submit}
        disabled={disabled || !text.trim()}
        style={{ padding: '0 1rem', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.6 : 1 }}
      >
        {disabled ? '...' : 'Send'}
      </button>
    </div>
  );
}
