import { getLast100 } from './service.js';

// GET /messages (auth required) — last 100 messages (initial history).
// Sending is handled over the WebSocket now, so there is no POST here.
export function getMessages(req, res) {
  return res.json({ messages: getLast100() });
}
