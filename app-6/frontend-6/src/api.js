// Talk to the backend on the SAME host that served this page, so the app works
// whether it's opened via localhost or the computer's LAN IP (e.g. from a phone
// on the same Wi-Fi). VITE_API_URL still overrides if set.
const BACKEND_PORT = 7006; // app-6 backend
export const BASE_URL =
  import.meta.env.VITE_API_URL || `http://${window.location.hostname}:${BACKEND_PORT}`;

// The JWT lives in localStorage (not a cookie) and is sent as a Bearer header.
const TOKEN_KEY = 'app6-token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// Note: sending a message goes over the WebSocket (see useChat).
export const api = {
  async getIn(username, password) {
    const data = await request('/get-in', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setToken(data.token); // remember the JWT in localStorage
    return data;
  },
  me: () => request('/me'),
  getChats: () => request('/chats'),
  createChat: (withUsername) =>
    request('/chats', {
      method: 'POST',
      body: JSON.stringify({ withUsername }),
    }),
  getMessages: (chatId) => request(`/messages?chatId=${encodeURIComponent(chatId)}`),
  getUsers: () => request('/users'),
  logout: () => clearToken(),
};
