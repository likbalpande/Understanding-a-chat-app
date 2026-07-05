import { postMessageDto } from './dto/post-messages.dto.js';
import { addMessage, getLast100 } from './service.js';

// POST /messages (auth required)
export function postMessage(req, res) {
  const parsed = postMessageDto.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const entry = addMessage(req.user.username, parsed.data.message);
  return res.status(201).json(entry);
}

// GET /messages (auth required) — last 100 messages.
export function getMessages(req, res) {
  return res.json({ messages: getLast100() });
}
