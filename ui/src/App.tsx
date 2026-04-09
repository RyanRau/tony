import { useState, useEffect } from 'react';
import type { ConversationSummary, Message } from './types';
import * as api from './api';
import ParticipantPrompt from './components/ParticipantPrompt';
import ConversationList from './components/ConversationList';
import ChatWindow from './components/ChatWindow';

const STORAGE_PARTICIPANT = 'tony_participant';

export default function App() {
  const [participant, setParticipant] = useState<string | null>(
    localStorage.getItem(STORAGE_PARTICIPANT)
  );
  const [showPrompt, setShowPrompt] = useState(!localStorage.getItem(STORAGE_PARTICIPANT));
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    api.listConversations().then(setConversations).catch(console.error);
  }, []);

  useEffect(() => {
    if (!activeId) { setMessages([]); return; }
    api.getConversation(activeId).then(d => setMessages(d.messages)).catch(console.error);
  }, [activeId]);

  const handleCreate = async () => {
    const { id } = await api.createConversation();
    const newConv: ConversationSummary = { id, created_at: Date.now() };
    setConversations(prev => [newConv, ...prev]);
    setActiveId(id);
  };

  const handleDelete = async (id: string) => {
    await api.deleteConversation(id);
    setConversations(prev => prev.filter(c => c.id !== id));
    if (activeId === id) { setActiveId(null); setMessages([]); }
  };

  const handleSend = async (content: string) => {
    if (!activeId || !participant) return;
    const optimistic: Message = {
      id: -1, conversation_id: activeId, participant,
      role: 'user', content, tool_call_id: null, tool_calls: null, created_at: Date.now(),
    };
    setMessages(prev => [...prev, optimistic]);
    setIsLoading(true);
    try {
      await api.sendMessage(activeId, participant, content);
      const detail = await api.getConversation(activeId);
      setMessages(detail.messages);
    } catch (err) {
      setMessages(prev => prev.filter(m => m.id !== -1));
      console.error('Send failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteMessage = async (msgId: number) => {
    if (!activeId) return;
    await api.deleteMessage(activeId, msgId);
    setMessages(prev => prev.filter(m => m.id !== msgId));
  };

  const handleUpdateMessage = async (msgId: number, content: string) => {
    if (!activeId) return;
    await api.updateMessage(activeId, msgId, content);
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, content } : m));
  };

  const handleSetParticipant = (name: string) => {
    setParticipant(name);
    setShowPrompt(false);
  };

  const handleChangeName = () => {
    localStorage.removeItem(STORAGE_PARTICIPANT);
    setParticipant(null);
    setShowPrompt(true);
  };

  return (
    <div style={{ display: 'flex', height: '100dvh', fontFamily: 'system-ui, sans-serif' }}>
      {showPrompt && <ParticipantPrompt onSet={handleSetParticipant} />}
      <ConversationList
        conversations={conversations}
        activeId={activeId}
        onSelect={setActiveId}
        onCreate={handleCreate}
        onDelete={handleDelete}
        participant={participant ?? ''}
        onChangeName={handleChangeName}
      />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {activeId ? (
          <ChatWindow
            messages={messages}
            isLoading={isLoading}
            onSend={handleSend}
            onDeleteMessage={handleDeleteMessage}
            onUpdateMessage={handleUpdateMessage}
          />
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
            Select a conversation or create a new one
          </div>
        )}
      </main>
    </div>
  );
}
