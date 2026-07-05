import { useEffect, useRef, useState } from 'react';
import { api, BASE_URL } from '../api.js';

// http://host:7003  ->  ws://host:7003/ws   (wss:// when the page is https)
function wsUrl() {
  return BASE_URL.replace(/^http/, 'ws') + '/ws';
}

// Loads history once via GET /messages, then sends/receives live messages over
// a WebSocket. The socket is NOT authenticated, so the client sends its own
// username in each message.
export function useMessages(username) {
  const [messages, setMessages] = useState([]);
  const wsRef = useRef(null);

  useEffect(() => {
    // 1) initial history
    api
      .getMessages()
      .then((data) => setMessages(data.messages))
      .catch(() => {});

    // 2) live updates via WebSocket
    const ws = new WebSocket(wsUrl());
    wsRef.current = ws;
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      // de-dupe by id in case a message shows up in both history and the socket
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
      ws.send(JSON.stringify({ username, message }));
    }
  }

  return { messages, send };
}
