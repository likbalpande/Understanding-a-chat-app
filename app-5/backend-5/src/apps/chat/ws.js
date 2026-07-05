import { WebSocketServer } from 'ws';
import { addMessage } from './service.js';
import { wsMessageDto } from './dto/ws-message.dto.js';
import { verifyToken } from '../../utils/jwt.js';
import { markOnline, markOffline } from './presence.js';

// All authenticated sockets. The connection is authenticated via ?token=.
const clients = new Set();

// Typed events over the socket:
//   { type: 'message',  message: <entry> }
//   { type: 'presence', username, online: true|false }  <- single-user delta
function broadcast(event) {
  const payload = JSON.stringify(event);
  for (const ws of clients) {
    if (ws.readyState === ws.OPEN) {
      ws.send(payload);
    }
  }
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
      ws.close(1008, 'Unauthorized'); // 1008 = policy violation
      return;
    }

    ws.username = username;
    clients.add(ws);
    // Announce only when the user actually comes online (not for extra tabs).
    if (markOnline(username)) {
      broadcast({ type: 'presence', username, online: true });
    }

    ws.on('message', (raw) => {
      let data;
      try {
        data = JSON.parse(raw.toString());
      } catch {
        return; // ignore malformed frames
      }

      // Client sends only { message } — username comes from the token.
      const parsed = wsMessageDto.safeParse(data);
      if (!parsed.success) return;

      const entry = addMessage(ws.username, parsed.data.message);
      setTimeout(() => broadcast({ type: 'message', message: entry }), 2000); // 2s delay (kept)
    });

    ws.on('close', () => {
      clients.delete(ws);
      // Announce only when the user's LAST socket closes.
      if (markOffline(username)) {
        broadcast({ type: 'presence', username, online: false });
      }
    });
  });
}
