import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { getMessages } from './controllers.js';

const router = Router();

// Mounted at /messages. History only — new messages arrive via the WebSocket.
router.get('/', requireAuth, getMessages);

export default router;
