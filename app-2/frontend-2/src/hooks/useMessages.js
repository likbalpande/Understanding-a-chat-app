import { useEffect, useState } from 'react';
import { api, getToken, BASE_URL } from '../api.js';

// Loads history once, then receives new messages live over Server-Sent Events.
// No polling — the server pushes each new message as it arrives.
export function useMessages() {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    // 1) initial history
    api
      .getMessages()
      .then((data) => setMessages(data.messages))
      .catch(() => {});

    // 2) live updates via SSE. EventSource can't send headers, so the token
    //    goes in the query string.
    const token = getToken();
    const es = new EventSource(`${BASE_URL}/events?token=${token}`);
    es.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      // de-dupe by id in case a message arrives both in history and via SSE
      setMessages((prev) =>
        prev.some((x) => x.id === msg.id) ? prev : [...prev, msg],
      );
    };

    return () => es.close();
  }, []);

  async function send(message) {
    // No optimistic add — the server broadcasts it back over SSE to everyone,
    // including us.
    await api.sendMessage(message);
  }

  return { messages, send };
}
