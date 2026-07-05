import { z } from 'zod';

// Body for POST /get-in
export const getInDto = z.object({
  username: z.string().trim().min(1, 'username is required').max(30),
  password: z.string().min(1, 'password is required').max(100),
});
