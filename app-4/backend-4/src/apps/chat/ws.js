import { WebSocketServer } from 'ws';
import { addMessage } from './service.js';
import { wsMessageDto } from './dto/ws-message.dto.js';
import { verifyToken } from '../../utils/jwt.js';

// All authenticated sockets. In app-4 the connection IS authenticated: the
// client passes its JWT as ?token= on the handshake, so the server knows who
// each socket belongs to (no more client-supplied username).
const clients = new Set();

function broadcast(entry) {
  const payload = JSON.stringify(entry);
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
      const payload = verifyToken(url.searchParams.get('token'));
      username = payload.username;
    } catch {
      ws.close(1008, 'Unauthorized'); // 1008 = policy violation
      return;
    }

    ws.username = username;
    clients.add(ws);

    ws.on('message', (raw) => {
      let data;
      try {
        data = JSON.parse(raw.toString());
      } catch {
        return; // ignore malformed frames
      }

      // Client sends only { message } now — username comes from the token.
      const parsed = wsMessageDto.safeParse(data);
      if (!parsed.success) return;

      const entry = addMessage(ws.username, parsed.data.message);
      setTimeout(() => broadcast(entry), 2000); // 2s artificial delay (kept)
    });

    ws.on('close', () => clients.delete(ws));
  });
}
