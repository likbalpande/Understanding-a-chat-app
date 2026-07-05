import { postMessageDto } from './dto/post-messages.dto.js';
import { addMessage, getLast100 } from './service.js';
import { addClient, removeClient, broadcast } from './sse.js';

// POST /messages (auth required)
export function postMessage(req, res) {
  const parsed = postMessageDto.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const entry = addMessage(req.user.username, parsed.data.message);
  broadcast(entry); // push the new message to every connected SSE client
  return res.status(201).json(entry);
}

// GET /messages (auth required) — last 100 messages (initial history).
export function getMessages(req, res) {
  return res.json({ messages: getLast100() });
}

// GET /events (auth required) — Server-Sent Events stream. Token comes from
// ?token= because EventSource can't send an Authorization header.
export function streamEvents(req, res) {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.flushHeaders?.();
  res.write(': connected\n\n'); // initial comment to open the stream

  addClient(res);
  req.on('close', () => removeClient(res));
}
