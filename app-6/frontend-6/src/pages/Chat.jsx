import { useEffect, useRef, useState } from 'react';
import { useChat } from '../hooks/useChat.js';

export default function Chat({ username, onLogout }) {
  const { chats, activeChatId, selectChat, messages, unread, users, send, startChat } =
    useChat();
  const [text, setText] = useState('');
  const [showList, setShowList] = useState(true); // mobile: list vs thread
  const [pickerOpen, setPickerOpen] = useState(false);
  const bottomRef = useRef(null);

  const activeChat = chats.find((c) => c.id === activeChatId);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function openChat(id) {
    selectChat(id);
    setShowList(false); // on mobile, reveal the thread
  }

  async function handleSend(e) {
    e.preventDefault();
    const msg = text.trim();
    if (!msg) return;
    setText('');
    try {
      await send(msg);
    } catch {
      // keep it simple for app-6
    }
  }

  // Users you can start a DM with: everyone except yourself and existing DMs.
  const dmPartners = new Set(
    chats.filter((c) => c.type === 'personal').map((c) => c.name),
  );
  const candidates = users.filter(
    (u) => u.username !== username && !dmPartners.has(u.username),
  );

  async function handleStart(u) {
    setPickerOpen(false);
    setShowList(false);
    await startChat(u);
  }

  return (
    <div className="flex h-dvh bg-gray-100">
      {/* Left column: chat list */}
      <aside
        className={`${showList ? 'flex' : 'hidden'} w-full flex-col border-r border-gray-200 bg-white lg:flex lg:w-72`}
      >
        <div className="flex items-center justify-between border-b border-gray-200 p-4">
          <span className="font-semibold text-gray-700">Chats</span>
          <button
            onClick={() => setPickerOpen(true)}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
          >
            + New chat
          </button>
        </div>
        <ul className="flex-1 overflow-y-auto">
          {chats.map((c) => {
            const active = c.id === activeChatId;
            return (
              <li key={c.id}>
                <button
                  onClick={() => openChat(c.id)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 ${
                    active ? 'bg-emerald-50' : ''
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-lg">
                    {c.type === 'group' ? '👨🏻‍💻' : c.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="min-w-0 flex-1 truncate font-medium text-gray-800">
                    {c.name}
                  </span>
                  {unread[c.id] && (
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Center column: the active chat's thread */}
      <main
        className={`${showList ? 'hidden' : 'flex'} min-w-0 flex-1 flex-col lg:flex`}
      >
        <header className="flex items-center gap-3 border-b border-gray-200 bg-white p-3 sm:p-4">
          <button
            onClick={() => setShowList(true)}
            className="shrink-0 rounded-lg px-2 py-1 text-gray-500 hover:bg-gray-100 lg:hidden"
            aria-label="Back to chats"
          >
            ‹
          </button>
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold text-gray-800">
              {activeChat ? activeChat.name : 'Select a chat'}
            </div>
            <div className="truncate text-xs text-gray-500">You: {username}</div>
          </div>
          <button
            onClick={onLogout}
            className="shrink-0 rounded-lg px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100"
          >
            Log out
          </button>
        </header>

        {/* Mobile/tablet: active-users strip (online first, max 8) */}
        {users.length > 0 && (
          <div className="flex gap-2 overflow-x-auto border-b border-gray-200 bg-white px-3 py-2 lg:hidden">
            {users.slice(0, 8).map((u) => (
              <div
                key={u.username}
                className="flex shrink-0 items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1"
              >
                <span
                  className={`h-2 w-2 rounded-full ${u.online ? 'bg-green-500' : 'bg-gray-300'}`}
                />
                <span className={`text-xs ${u.online ? 'text-gray-700' : 'text-gray-400'}`}>
                  {u.username}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="flex-1 space-y-2 overflow-y-auto p-3 sm:p-4">
          {messages.length === 0 && (
            <p className="mt-8 text-center text-sm text-gray-400">
              No messages yet. Say hi 👋
            </p>
          )}
          {messages.map((m) => {
            const mine = m.username === username;
            return (
              <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2 shadow-sm sm:max-w-md ${
                    mine ? 'bg-emerald-600 text-white' : 'bg-white text-gray-800'
                  }`}
                >
                  {!mine && (
                    <div className="text-xs font-semibold text-emerald-700">
                      {m.username}
                    </div>
                  )}
                  <div className="whitespace-pre-wrap break-words">{m.message}</div>
                  <div
                    className={`mt-1 text-right text-[10px] ${
                      mine ? 'text-emerald-100' : 'text-gray-400'
                    }`}
                  >
                    {new Date(m.datetime).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSend}
          className="flex gap-2 border-t border-gray-200 bg-white p-3 sm:p-4"
        >
          <input
            className="min-w-0 flex-1 rounded-full border border-gray-300 px-4 py-2 text-base focus:border-emerald-500 focus:outline-none disabled:bg-gray-100"
            placeholder={activeChat ? 'Type a message' : 'Pick a chat first'}
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={!activeChat}
          />
          <button
            type="submit"
            disabled={!activeChat}
            className="shrink-0 rounded-full bg-emerald-600 px-5 font-medium text-white hover:bg-emerald-700 disabled:opacity-50 sm:px-6"
          >
            Send
          </button>
        </form>
      </main>

      {/* Right column: active users — hidden below lg */}
      <aside className="hidden w-64 flex-col border-l border-gray-200 bg-white lg:flex">
        <div className="border-b border-gray-200 p-4 font-semibold text-gray-700">
          Active users
        </div>
        <ul className="flex-1 space-y-1 overflow-y-auto p-2">
          {users.map((u) => (
            <li key={u.username} className="flex items-center gap-2 rounded-lg px-3 py-2">
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  u.online ? 'bg-green-500' : 'bg-gray-300'
                }`}
              />
              <span className={`truncate ${u.online ? 'text-gray-800' : 'text-gray-400'}`}>
                {u.username}
              </span>
              {u.username === username && (
                <span className="ml-auto text-xs text-gray-400">you</span>
              )}
            </li>
          ))}
        </ul>
      </aside>

      {/* New chat picker */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="flex max-h-[70vh] w-full max-w-sm flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 p-4">
              <span className="font-semibold text-gray-800">Start a chat</span>
              <button
                onClick={() => setPickerOpen(false)}
                className="rounded-lg px-2 text-gray-400 hover:bg-gray-100"
              >
                ✕
              </button>
            </div>
            <ul className="flex-1 overflow-y-auto p-2">
              {candidates.length === 0 && (
                <li className="p-4 text-center text-sm text-gray-400">
                  No one else to chat with yet.
                </li>
              )}
              {candidates.map((u) => (
                <li key={u.username}>
                  <button
                    onClick={() => handleStart(u.username)}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-gray-50"
                  >
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        u.online ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    />
                    <span className="truncate text-gray-800">{u.username}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
