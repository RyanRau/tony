import { DatabaseSync } from 'node:sqlite';
import { DB_PATH } from './config.js';

let _db;

export function getDb() {
  if (!_db) {
    _db = new DatabaseSync(DB_PATH);
    _db.exec('PRAGMA journal_mode = WAL');
    migrate(_db);
  }
  return _db;
}

function migrate(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS conversations (
      id          TEXT PRIMARY KEY,
      system_prompt TEXT,
      created_at  INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS messages (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      conversation_id TEXT    NOT NULL,
      participant     TEXT    NOT NULL,
      role            TEXT    NOT NULL,
      content         TEXT    NOT NULL,
      tool_call_id    TEXT,
      tool_calls      TEXT,
      created_at      INTEGER NOT NULL,
      FOREIGN KEY (conversation_id) REFERENCES conversations(id)
    );
  `);
}

// --- conversations ---

export function createConversation(id, systemPrompt) {
  const db = getDb();
  db.prepare(
    'INSERT INTO conversations (id, system_prompt, created_at) VALUES (?, ?, ?)'
  ).run(id, systemPrompt ?? null, Date.now());
}

export function listConversations() {
  return getDb()
    .prepare('SELECT id, created_at FROM conversations ORDER BY created_at DESC')
    .all();
}

export function getConversation(id) {
  return getDb().prepare('SELECT * FROM conversations WHERE id = ?').get(id);
}

export function deleteConversation(id) {
  const db = getDb();
  db.prepare('DELETE FROM messages WHERE conversation_id = ?').run(id);
  db.prepare('DELETE FROM conversations WHERE id = ?').run(id);
}

export function deleteMessage(id) {
  getDb().prepare('DELETE FROM messages WHERE id = ?').run(id);
}

export function updateMessageContent(id, content) {
  getDb().prepare('UPDATE messages SET content = ? WHERE id = ?').run(content, id);
}

// --- messages ---

export function insertMessage({ conversationId, participant, role, content, toolCallId, toolCalls }) {
  return getDb().prepare(`
    INSERT INTO messages (conversation_id, participant, role, content, tool_call_id, tool_calls, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    conversationId,
    participant,
    role,
    content,
    toolCallId ?? null,
    toolCalls ? JSON.stringify(toolCalls) : null,
    Date.now()
  );
}

export function getMessages(conversationId) {
  return getDb()
    .prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY id ASC')
    .all(conversationId);
}
