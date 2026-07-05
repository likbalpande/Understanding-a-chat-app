import { z } from 'zod';

// Body for POST /chats — start (or reopen) a personal chat with another user.
export const createChatDto = z.object({
  withUsername: z.string().trim().min(1, 'withUsername is required').max(30),
});
