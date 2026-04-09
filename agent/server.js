import 'dotenv/config';
import express from 'express';
import path from 'path';
import { PORT } from './config.js';
import { Conversation } from './conversation.js';
import { runAgentLoop } from './agent.js';
import { listConversations, deleteMessage, updateMessageContent } from './db.js';

const app = express();
app.use(express.json());

// GET /conversations — list all conversations
app.get('/conversations', (req, res) => {
  res.json(listConversations());
});

// POST /conversations — create a new conversation
app.post('/conversations', (req, res) => {
  const { system_prompt } = req.body ?? {};
  const conv = Conversation.create(system_prompt);
  res.status(201).json({ id: conv.id });
});

// GET /conversations/:id — full message history
app.get('/conversations/:id', (req, res) => {
  const conv = Conversation.load(req.params.id);
  if (!conv) return res.status(404).json({ error: 'Conversation not found' });
  res.json({ id: conv.id, messages: conv.rows() });
});

// POST /conversations/:id/message — send a message and run agent loop
app.post('/conversations/:id/message', async (req, res) => {
  const conv = Conversation.load(req.params.id);
  if (!conv) return res.status(404).json({ error: 'Conversation not found' });

  const { participant, content } = req.body ?? {};
  if (!participant || typeof participant !== 'string') {
    return res.status(400).json({ error: 'participant is required' });
  }
  if (!content || typeof content !== 'string') {
    return res.status(400).json({ error: 'content is required' });
  }

  conv.addUserMessage(participant, content);

  try {
    const response = await runAgentLoop(conv);
    res.json({ response });
  } catch (err) {
    console.error('Agent loop error:', err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /conversations/:id — delete conversation and messages
app.delete('/conversations/:id', (req, res) => {
  const conv = Conversation.load(req.params.id);
  if (!conv) return res.status(404).json({ error: 'Conversation not found' });
  Conversation.delete(req.params.id);
  res.status(204).end();
});

// DELETE /conversations/:convId/messages/:msgId — delete a single message
app.delete('/conversations/:convId/messages/:msgId', (req, res) => {
  deleteMessage(parseInt(req.params.msgId, 10));
  res.status(204).end();
});

// PATCH /conversations/:convId/messages/:msgId — update message content
app.patch('/conversations/:convId/messages/:msgId', (req, res) => {
  const { content } = req.body ?? {};
  if (!content || typeof content !== 'string')
    return res.status(400).json({ error: 'content is required' });
  updateMessageContent(parseInt(req.params.msgId, 10), content);
  res.status(204).end();
});

const __dirname = path.dirname(new URL(import.meta.url).pathname);
app.use(express.static(path.join(__dirname, '../ui/dist')));

app.listen(PORT, () => {
  console.log(`Agent API listening on port ${PORT}`);
});
