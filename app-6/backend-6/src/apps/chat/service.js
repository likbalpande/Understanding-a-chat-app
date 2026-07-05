import { db, nextMessageId } from '../../database/index.js';

export function findUserByName(username) {
  return db.users.find((u) => u.username === username);
}

// Deterministic id for a DM between two users (sorted, so A->B === B->A).
function personalChatId(a, b) {
  return 'dm:' + [a, b].sort().join('~');
}

// Is this user allowed in this chat? The public group is open to everyone.
export function isMember(chat, username) {
  if (!chat) return false;
  if (chat.type === 'group') return true;
  return chat.members.includes(username);
}

export function getChat(chatId) {
  return db.chats.find((c) => c.id === chatId);
}

// Chats visible to a user: the public group + personal chats they're part of.
export function listChatsFor(username) {
  return db.chats.filter((c) => isMember(c, username));
}

export function findOrCreatePersonalChat(a, b) {
  const id = personalChatId(a, b);
  let chat = db.chats.find((c) => c.id === id);
  if (!chat) {
    chat = { id, type: 'personal', name: null, members: [a, b] };
    db.chats.push(chat);
  }
  return chat;
}

// Shape a chat for a given viewer. A personal chat is named after the OTHER
// person (WhatsApp style), so the name depends on who's looking.
export function viewChat(chat, viewer) {
  const name =
    chat.type === 'group'
      ? chat.name
      : chat.members.find((m) => m !== viewer) || viewer;
  return { id: chat.id, type: chat.type, name, members: chat.members };
}

export function addMessage(chatId, username, message) {
  const entry = {
    id: nextMessageId(),
    chatId,
    username,
    message,
    datetime: new Date().toISOString(),
  };
  db.messages.push(entry);
  return entry;
}

// Last 100 messages of one chat, oldest first.
export function getLast100(chatId) {
  return db.messages.filter((m) => m.chatId === chatId).slice(-100);
}
