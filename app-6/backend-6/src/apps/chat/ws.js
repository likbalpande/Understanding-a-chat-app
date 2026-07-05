import { WebSocketServer } from 'ws';
import { verifyToken } from '../../utils/jwt.js';
import { markOnline, markOffline } from './presence.js';
import { addMessage, getChat, isMember, viewChat } from './service.js';
import { wsMessageDto } from './dto/ws-message.dto.js';

// All authenticated sockets (each has ws.username). Connection auth via ?token=.
const clients = new Set();

function send(ws, event) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(event));
  }
}

// Presence deltas go to everyone.
function broadcastAll(event) {
  for (const ws of clients) {
    send(ws, event);
  }
}

// Chat/message events go only to sockets whose user is a member of that chat.
// makeEvent(viewer) lets us shape the event per recipient (personal chat names
// differ by viewer).
function broadcastToChat(chat, makeEvent) {
  for (const ws of clients) {
    if (isMember(chat, ws.username)) {
      send(ws, makeEvent(ws.username));
    }
  }
}

// Called by the REST controller when a personal chat is created, so both
// members see it appear in their chat list live.
export function notifyChatCreated(chat) {
  broadcastToChat(chat, (viewer) => ({ type: 'chat', chat: viewChat(chat, viewer) }));
}

export function attachWebSocket(server) {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    // Authenticate the connection using the ?token= query param.
    let username;
    try {
      const url = new URL(req.url, 'http://localhost');
      username = verifyToken(url.searchParams.get('token')).username;
    } catch {
      ws.close(1008, 'Unauthorized');
      return;
    }

    ws.username = username;
    clients.add(ws);
    if (markOnline(username)) {
      broadcastAll({ type: 'presence', username, online: true });
    }

    ws.on('message', (raw) => {
      let data;
      try {
        data = JSON.parse(raw.toString());
      } catch {
        return; // ignore malformed frames
      }

      const parsed = wsMessageDto.safeParse(data);
      if (!parsed.success) return;

      // The sender must be a member of the chat they're posting to.
      const chat = getChat(parsed.data.chatId);
      if (!isMember(chat, ws.username)) return;

      const entry = addMessage(chat.id, ws.username, parsed.data.message);
      // Deliver only to that chat's members (everyone, for the public group).
      setTimeout(
        () => broadcastToChat(chat, () => ({ type: 'message', message: entry })),
        2000, // 2s artificial delay (kept from app-4)
      );
    });

    ws.on('close', () => {
      clients.delete(ws);
      if (markOffline(username)) {
        broadcastAll({ type: 'presence', username, online: false });
      }
    });
  });
}
