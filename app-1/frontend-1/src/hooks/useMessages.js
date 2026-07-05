import { useEffect, useState } from 'react';
import { api } from '../api.js';

const POLL_MS = 20000; // poll every 20 seconds

// Loads the messages, polls every 10s, and sends new ones.
export function useMessages() {
  const [messages, setMessages] = useState([]);

  async function load() {
    try {
      const data = await api.getMessages();
      setMessages(data.messages);
    } catch {
      // ignore transient poll errors
    }
  }

  useEffect(() => {
    load();
    const id = setInterval(load, POLL_MS);
    return () => clearInterval(id);
  }, []);

  async function send(message) {
    await api.sendMessage(message);
    load();
  }

  return { messages, send };
}
