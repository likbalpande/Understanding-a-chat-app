import { useEffect, useRef, useState } from 'react';
import { api, getToken, BASE_URL } from '../api.js';

// http://host:7005  ->  ws://host:7005/ws?token=<jwt>  (wss:// under https).
function wsUrl() {
  const base = BASE_URL.replace(/^http/, 'ws');
  return `${base}/ws?token=${getToken()}`;
}

// Active users first, then alphabetical (matches the backend's initial sort).
function sortUsers(list) {
  return [...list].sort((a, b) => {
    if (a.online !== b.online) return a.online ? -1 : 1;
    return a.username.localeCompare(b.username);
  });
}

// Initial render comes from GET APIs (messages + users). After that the socket
// delivers typed deltas:
//   { type: 'message',  message }              -> append to the thread
//   { type: 'presence', username, online }     -> flip one user's dot
export function useMessages() {
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const wsRef = useRef(null);

  useEffect(() => {
    // 1) initial render via GET
    api
      .getMessages()
      .then((data) => setMessages(data.messages))
      .catch(() => {});
    api
      .getUsers()
      .then((data) => setUsers(data.users))
      .catch(() => {});

    // 2) live updates via the WebSocket
    const ws = new WebSocket(wsUrl());
    wsRef.current = ws;
    ws.onmessage = (e) => {
      const event = JSON.parse(e.data);
      if (event.type === 'message') {
        const msg = event.message;
        setMessages((prev) =>
          prev.some((x) => x.id === msg.id) ? prev : [...prev, msg],
        );
      } else if (event.type === 'presence') {
        // Apply a single connected/disconnected delta, adding the user if we
        // haven't seen them yet (e.g. they registered after our initial load).
        setUsers((prev) => {
          const exists = prev.some((u) => u.username === event.username);
          const next = exists
            ? prev.map((u) =>
                u.username === event.username ? { ...u, online: event.online } : u,
              )
            : [...prev, { username: event.username, online: event.online }];
          return sortUsers(next);
        });
      }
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

  return { messages, users, send };
}
