import { z } from 'zod';

// Payload the client sends over the WebSocket. Username is client-provided
// because the socket is unauthenticated in app-3 (app-4 will authenticate it).
export const wsMessageDto = z.object({
  username: z.string().trim().min(1, 'username is required').max(30),
  message: z.string().trim().min(1, 'message is required').max(2000),
});
