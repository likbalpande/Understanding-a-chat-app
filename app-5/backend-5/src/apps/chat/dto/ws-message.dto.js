import { z } from 'zod';

// Payload the client sends over the (authenticated) WebSocket. Only the message
// now — the username comes from the verified JWT on the connection.
export const wsMessageDto = z.object({
  message: z.string().trim().min(1, 'message is required').max(2000),
});
