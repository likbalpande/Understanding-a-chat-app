import { z } from 'zod';

// Body for POST /messages
export const postMessageDto = z.object({
  message: z.string().trim().min(1, 'message is required').max(2000),
});
