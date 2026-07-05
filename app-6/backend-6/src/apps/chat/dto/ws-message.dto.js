import { z } from 'zod';

// Payload the client sends over the (authenticated) WebSocket. The username
// comes from the token; the chatId says which chat the message belongs to.
export const wsMessageDto = z.object({
  chatId: z.string().min(1, 'chatId is required'),
  message: z.string().trim().min(1, 'message is required').max(2000),
});
