import { getLast100 } from './service.js';
import { getUserList } from './presence.js';

// GET /messages (auth) — last 100 messages (initial history).
// Sending is handled over the WebSocket, so there is no POST here.
export function getMessages(req, res) {
  return res.json({ messages: getLast100() });
}

// GET /users (auth) — the active-users list for the INITIAL render.
// Live changes afterwards arrive over the WebSocket as presence events.
export function getUsers(req, res) {
  return res.json({ users: getUserList() });
}
