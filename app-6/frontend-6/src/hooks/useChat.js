import { useEffect, useRef, useState } from 'react';
import { api, getToken, BASE_URL } from '../api.js';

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

// Owns the single WebSocket connection and all live chat state:
//   - chats: the user's chat list (public group + DMs)
//   - activeChatId / selectChat: which chat is open
//   - messages: messages of the active chat (loaded per-chat via GET, on demand)
//   - unread: chatId -> true, for chats with unseen messages
//   - users: presence list (initial via GET, deltas via WS)
//   - send / startChat: post a message / open a DM
export function useChat() {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messagesByChat, setMessagesByChat] = useState({});
  const [unread, setUnread] = useState({});
  const [users, setUsers] = useState([]);

  const wsRef = useRef(null);
  const activeRef = useRef(null); // read the active chat inside the WS handler
  const loadedRef = useRef(new Set()); // chats whose history we've fetched

  useEffect(() => {
    activeRef.current = activeChatId;
  }, [activeChatId]);

  useEffect(() => {
    // initial data via GET
    api
      .getChats()
      .then((data) => {
        setChats(data.chats);
        if (data.chats.length > 0) selectChat(data.chats[0].id); // default: public group
      })
      .catch(() => {});
    api
      .getUsers()
      .then((data) => setUsers(data.users))
      .catch(() => {});

    // live updates via the WebSocket
    const ws = new WebSocket(wsUrl());
    wsRef.current = ws;
    ws.onmessage = (e) => {
      const event = JSON.parse(e.data);

      if (event.type === 'message') {
        const msg = event.message;
        setMessagesByChat((prev) => {
          const list = prev[msg.chatId] || [];
          if (list.some((x) => x.id === msg.id)) return prev;
          return { ...prev, [msg.chatId]: [...list, msg] };
        });
        // mark unread if the message is for a chat we're not looking at
        if (msg.chatId !== activeRef.current) {
          setUnread((prev) => ({ ...prev, [msg.chatId]: true }));
        }
      } else if (event.type === 'presence') {
        setUsers((prev) => {
          const exists = prev.some((u) => u.username === event.username);
          const next = exists
            ? prev.map((u) =>
                u.username === event.username ? { ...u, online: event.online } : u,
              )
            : [...prev, { username: event.username, online: event.online }];
          return sortUsers(next);
        });
      } else if (event.type === 'chat') {
        setChats((prev) =>
          prev.some((c) => c.id === event.chat.id) ? prev : [...prev, event.chat],
        );
      }
    };

    return () => ws.close();
  }, []);

  async function selectChat(chatId) {
    setActiveChatId(chatId);
    activeRef.current = chatId;
    setUnread((prev) => {
      const next = { ...prev };
      delete next[chatId];
      return next;
    });
    // lazy-load the chat's history once
    if (!loadedRef.current.has(chatId)) {
      loadedRef.current.add(chatId);
      try {
        const data = await api.getMessages(chatId);
        setMessagesByChat((prev) => ({ ...prev, [chatId]: data.messages }));
      } catch {
        loadedRef.current.delete(chatId); // allow a retry next time
      }
    }
  }

  function send(message) {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN && activeChatId) {
      // No optimistic add — the server broadcasts it back to us too.
      ws.send(JSON.stringify({ chatId: activeChatId, message }));
    }
  }

  async function startChat(withUsername) {
    const data = await api.createChat(withUsername);
    setChats((prev) =>
      prev.some((c) => c.id === data.chat.id) ? prev : [...prev, data.chat],
    );
    selectChat(data.chat.id);
    return data.chat;
  }

  return {
    chats,
    activeChatId,
    selectChat,
    messages: messagesByChat[activeChatId] || [],
    unread,
    users,
    send,
    startChat,
  };
}
