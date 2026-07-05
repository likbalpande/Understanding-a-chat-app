import { z } from 'zod';

// GET /messages takes no params in app-1 (always the last 100).
// Kept for structure/consistency with the MVC layout.
export const getMessagesDto = z.object({}).passthrough();
