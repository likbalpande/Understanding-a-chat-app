import { db, nextMessageId } from '../../database/index.js';

export function addMessage(username, message) {
  const entry = {
    id: nextMessageId(),
    username,
    message,
    datetime: new Date().toISOString(),
  };
  db.messages.push(entry);
  return entry;
}

// Last 100 messages, oldest first (ready to render top -> bottom).
export function getLast100() {
  return db.messages.slice(-100);
}
