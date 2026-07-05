import { useEffect, useRef, useState } from 'react';
import { api, getToken, BASE_URL } from '../api.js';

// http://host:7004  ->  ws://host:7004/ws?token=<jwt>  (wss:// under https).
// The token authenticates the connection (see the backend ws.js).
function wsUrl() {
  const base = BASE_URL.replace(/^http/, 'ws');
  return `${base}/ws?token=${getToken()}`;
}

// Loads history once via GET /messages, then sends/receives live messages over
// an authenticated WebSocket. The username is derived server-side from the
// token, so the client only sends { message }.
export function useMessages() {
  const [messages, setMessages] = useState([]);
  const wsRef = useRef(null);

  useEffect(() => {
    // 1) initial history
    api
      .getMessages()
      .then((data) => setMessages(data.messages))
      .catch(() => {});

    // 2) live updates via authenticated WebSocket
    const ws = new WebSocket(wsUrl());
    wsRef.current = ws;
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      setMessages((prev) =>
        prev.some((x) => x.id === msg.id) ? prev : [...prev, msg],
      );
    };

    return () => ws.close();
  }, []);

  function send(message) {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      // No optimistic add — the server broadcasts it back to everyone, us too.
      ws.send(JSON.stringify({ message }));
    }
  }

  return { messages, send };
}
