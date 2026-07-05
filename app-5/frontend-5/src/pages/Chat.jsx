import { useEffect, useRef, useState } from 'react';
import { useMessages } from '../hooks/useMessages.js';

const GROUP_NAME = 'Builders forum 👨🏻‍💻';

export default function Chat({ username, onLogout }) {
  const { messages, users, send } = useMessages();
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  // Keep the view pinned to the newest message.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend(e) {
    e.preventDefault();
    const msg = text.trim();
    if (!msg) return;
    setText('');
    try {
      await send(msg);
    } catch {
      // keep it simple for app-5
    }
  }

  return (
    <div className="flex h-dvh bg-gray-100">
      {/* Left column: the single (fixed) chat group — hidden on phones */}
      <aside className="hidden w-72 flex-col border-r border-gray-200 bg-white sm:flex">
        <div className="border-b border-gray-200 p-4 font-semibold text-gray-700">
          Chats
        </div>
        <div className="flex items-center gap-3 bg-emerald-50 p-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xl">
            👨🏻‍💻
          </div>
          <div className="min-w-0">
            <div className="truncate font-medium text-gray-800">{GROUP_NAME}</div>
            <div className="text-xs text-gray-500">The one and only group</div>
          </div>
        </div>
      </aside>

      {/* Center column: the message thread */}
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-gray-200 bg-white p-3 sm:p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-lg sm:hidden">
            👨🏻‍💻
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold text-gray-800">{GROUP_NAME}</div>
            <div className="truncate text-xs text-gray-500">You: {username}</div>
          </div>
          <button
            onClick={onLogout}
            className="shrink-0 rounded-lg px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100"
          >
            Log out
          </button>
        </header>

        {/* Mobile/tablet: a quick active-users strip (online first, max 8),
            right under the group title. Hidden on lg+, where the full
            "Active users" column is shown instead. */}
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
                <span
                  className={`text-xs ${u.online ? 'text-gray-700' : 'text-gray-400'}`}
                >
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
            className="min-w-0 flex-1 rounded-full border border-gray-300 px-4 py-2 text-base focus:border-emerald-500 focus:outline-none"
            placeholder="Type a message"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-emerald-600 px-5 font-medium text-white hover:bg-emerald-700 sm:px-6"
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
            <li
              key={u.username}
              className="flex items-center gap-2 rounded-lg px-3 py-2"
            >
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  u.online ? 'bg-green-500' : 'bg-gray-300'
                }`}
              />
              <span
                className={`truncate ${u.online ? 'text-gray-800' : 'text-gray-400'}`}
              >
                {u.username}
              </span>
              {u.username === username && (
                <span className="ml-auto text-xs text-gray-400">you</span>
              )}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
