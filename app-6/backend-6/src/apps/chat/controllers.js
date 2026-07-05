import {
  listChatsFor,
  findOrCreatePersonalChat,
  findUserByName,
  getChat,
  isMember,
  getLast100,
  viewChat,
} from './service.js';
import { getUserList } from './presence.js';
import { createChatDto } from './dto/create-chat.dto.js';
import { notifyChatCreated } from './ws.js';

// GET /chats (auth) — the chats this user can see (public group + their DMs).
export function listChats(req, res) {
  const me = req.user.username;
  const chats = listChatsFor(me).map((c) => viewChat(c, me));
  return res.json({ chats });
}

// POST /chats (auth) — start (or reopen) a personal chat with another user.
export function createChat(req, res) {
  const parsed = createChatDto.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const me = req.user.username;
  const other = parsed.data.withUsername;

  if (other === me) {
    return res.status(400).json({ error: 'Cannot start a chat with yourself' });
  }
  if (!findUserByName(other)) {
    return res.status(404).json({ error: 'No such user' });
  }

  const chat = findOrCreatePersonalChat(me, other);
  notifyChatCreated(chat); // both members' chat lists update live over WS
  return res.status(201).json({ chat: viewChat(chat, me) });
}

// GET /messages?chatId=… (auth) — last 100 messages of one chat (member only).
export function getMessages(req, res) {
  const chat = getChat(req.query.chatId);
  if (!isMember(chat, req.user.username)) {
    return res.status(404).json({ error: 'Chat not found' });
  }
  return res.json({ messages: getLast100(chat.id) });
}

// GET /users (auth) — active-users list for the INITIAL render (deltas via WS).
export function getUsers(req, res) {
  return res.json({ users: getUserList() });
}
